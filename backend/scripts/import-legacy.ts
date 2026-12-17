/**
 * Importa clientes e pets do dump MySQL legado para o PostgreSQL.
 * Uso: tsx scripts/import-legacy.ts <dump.sql> [--apply]
 * Sem --apply apenas simula. Nunca imprime dados pessoais.
 */
import { readFileSync } from 'node:fs';

type Row = Record<string, string>;

/** Extrai as linhas dos INSERTs de uma tabela, respeitando aspas e escapes. */
function readTable(sql: string, table: string): Row[] {
  const header = new RegExp(`INSERT INTO \`${table}\` \\(([^)]*)\\) VALUES`, 'g');
  const rows: Row[] = [];
  for (let match = header.exec(sql); match; match = header.exec(sql)) {
    const columns = match[1].split(',').map((c) => c.replace(/[` ]/g, ''));
    const token = /'((?:\\.|''|[^'\\])*)'|([(),;])|([^\s'(),;]+)/g;
    token.lastIndex = header.lastIndex;
    let values: string[] = [];
    let depth = 0;
    for (let t = token.exec(sql); t; t = token.exec(sql)) {
      const [, quoted, symbol, bare] = t;
      if (symbol === ';') break;
      if (symbol === '(') { depth = 1; values = []; }
      else if (symbol === ')') {
        depth = 0;
        rows.push(Object.fromEntries(columns.map((c, i) => [c, values[i] ?? ''])));
      } else if (depth && quoted !== undefined) values.push(quoted.replace(/\\(.)|'(')/g, '$1$2').trim());
      else if (depth && bare) values.push(bare === 'NULL' ? '' : bare);
    }
  }
  return rows;
}

const digits = (value = '') => value.replace(/\D/g, '');
/** CPF (11) ou CNPJ (14); o legado quase sempre vem vazio. */
const documentOf = (c: Row) => {
  const value = digits(c.CNPJ) || digits(c.CPF);
  return [11, 14].includes(value.length) ? value : null;
};
const nameOf = (c: Row) => c.Empresa || c.Cliente || c.Tutor;

/** Monta um endereço; prefixo "Prin" = principal, sem prefixo = entrega. */
const addressOf = (c: Row, prefix: 'Prin' | '', type: 'PRINCIPAL' | 'ENTREGA') => ({
  type,
  street: c[`${prefix}Endereco`], number: c[`${prefix}Numero`], complement: c[`${prefix}Complemento`],
  neighborhood: c[`${prefix}Bairro`], city: c[`${prefix}Cidade`], state: c[`${prefix}Estado`],
  zipCode: digits(c[`${prefix}CEP`]),
});

async function main() {
  const [file, flag] = process.argv.slice(2);
  if (!file) throw new Error('Informe o caminho do dump .sql');
  const sql = readFileSync(file, 'utf8');
  const clients = readTable(sql, 'clientes');
  const pets = readTable(sql, 'cachorro');
  const valid = clients.filter(nameOf);
  const codes = new Set(valid.map((c) => c.Codigo));
  console.log({
    clientes: clients.length, semNome: clients.length - valid.length,
    semDocumento: valid.filter((c) => !documentOf(c)).length,
    documentosRepetidos: valid.filter(documentOf).length - new Set(valid.map(documentOf).filter(Boolean)).size,
    pets: pets.length, petsSemTutor: pets.filter((p) => !codes.has(p.CodigoCliente)).length,
  });
  if (flag !== '--apply') return;

  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient();
  const ids = new Map<string, string>();

  for (const c of valid) {
    const document = documentOf(c);
    const isCompany = document?.length === 14;
    const client = await prisma.client.upsert({
      where: { legacyCode: Number(c.Codigo) },
      update: {},
      create: {
        document,
        legacyCode: Number(c.Codigo),
        type: isCompany ? 'PJ' : 'PF',
        name: nameOf(c),
        email: c.Email || null,
        phone: c.Celular || c.Telefone || null,
        whatsapp: c.WhatsApp || null,
        addresses: { create: [addressOf(c, 'Prin', 'PRINCIPAL'), addressOf(c, '', 'ENTREGA')].filter((a) => a.street) },
      },
    });
    ids.set(c.Codigo, client.id);
  }

  for (const p of pets) {
    const clientId = ids.get(p.CodigoCliente);
    if (!clientId || (await prisma.pet.findFirst({ where: { clientId, name: p.Nome } }))) continue;
    await prisma.pet.create({
      data: {
        clientId, name: p.Nome, species: 'CAO', breed: p.Raca,
        weightKg: Number(p.Peso) || 0,
        notes: p.Idade ? `Idade no sistema antigo: ${p.Idade}` : null,
      },
    });
  }
  await prisma.$disconnect();
}

main().catch((error) => {
  // Só o nome do erro, para não vazar dados pessoais no log.
  console.error('Falha na importação:', error.name);
  process.exit(1);
});
