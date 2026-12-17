import { PrismaClient, DietType, IngredientCategory, PersonType, RouteShift, Species } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // A senha inicial vem do ambiente e nunca fica no código.
  const initial = process.env.ADMIN_PASSWORD;
  if (!initial || initial.length < 12) throw new Error('Defina ADMIN_PASSWORD (12+ caracteres)');
  const password = await bcrypt.hash(initial, 12);

  await prisma.user.upsert({
    where: { email: 'xena.w@example.org' },
    update: {},
    create: {
      name: 'Administrador Naturau',
      email: 'xena.w@example.org',
      password,
      role: 'ADMIN'
    }
  });

  await prisma.company.upsert({
    where: { cnpj: '12.345.678/0001-90' },
    update: {},
    create: {
      razaoSocial: 'Naturau Pet Alimentacao Natural Ltda',
      nomeFantasia: 'Naturau Pet',
      cnpj: '12.345.678/0001-90',
      inscricaoEstadual: '10.20.0.4',
      street: 'Rua das Acacias',
      number: '120',
      neighborhood: 'Jardim Botanico',
      city: 'Curitiba',
      state: 'PR',
      zipCode: '80210-000',
      phone: '4133334444',
      email: 'olivia.t@example.org',
      whatsapp: '41999998888',
      storeUrl: 'https://loja.naturaupet.com.br'
    }
  });

  const chicken = await prisma.ingredient.upsert({
    where: { name: 'Frango' },
    update: {},
    create: { name: 'Frango', category: IngredientCategory.PROTEINA, costPerKg: 18.5 }
  });
  const beef = await prisma.ingredient.upsert({
    where: { name: 'Carne bovina' },
    update: {},
    create: { name: 'Carne bovina', category: IngredientCategory.PROTEINA, costPerKg: 32 }
  });
  const rice = await prisma.ingredient.upsert({
    where: { name: 'Arroz integral' },
    update: {},
    create: { name: 'Arroz integral', category: IngredientCategory.CARBOIDRATO, costPerKg: 8.9 }
  });
  const carrot = await prisma.ingredient.upsert({
    where: { name: 'Cenoura' },
    update: {},
    create: { name: 'Cenoura', category: IngredientCategory.LEGUME, costPerKg: 4.2 }
  });
  const liver = await prisma.ingredient.upsert({
    where: { name: 'Figado bovino' },
    update: {},
    create: { name: 'Figado bovino', category: IngredientCategory.VISCERA, costPerKg: 16 }
  });

  let adultDiet = await prisma.diet.findFirst({ where: { name: 'Dieta Adulto Mantencao' } });
  if (!adultDiet) {
    adultDiet = await prisma.diet.create({
      data: {
        name: 'Dieta Adulto Mantencao',
        type: DietType.COMUM,
        description: 'Dieta padrao para caes adultos',
        instructions: 'Descongelar na geladeira. Servir em temperatura ambiente.',
        components: {
          create: [
            { ingredientId: chicken.id, grams: 500 },
            { ingredientId: rice.id, grams: 250 },
            { ingredientId: carrot.id, grams: 150 },
            { ingredientId: liver.id, grams: 100 }
          ]
        }
      }
    });
  }

  let renalDiet = await prisma.diet.findFirst({ where: { name: 'Dieta Renal Personalizada' } });
  if (!renalDiet) {
    renalDiet = await prisma.diet.create({
      data: {
        name: 'Dieta Renal Personalizada',
        type: DietType.PERSONALIZADA,
        description: 'Restricao proteica veterinaria',
        instructions: 'Uso exclusivo sob indicacao veterinaria.',
        components: {
          create: [
            { ingredientId: beef.id, grams: 350 },
            { ingredientId: rice.id, grams: 400 },
            { ingredientId: carrot.id, grams: 200 },
            { ingredientId: liver.id, grams: 50 }
          ]
        }
      }
    });
  }

  const client = await prisma.client.upsert({
    where: { document: '12345678901' },
    update: {},
    create: {
      type: PersonType.PF,
      name: 'Ana Souza',
      document: '12345678901',
      email: 'ana@example.com',
      phone: '41988887777',
      whatsapp: '41988887777',
      addresses: {
        create: [
          {
            type: 'PRINCIPAL',
            street: 'Rua XV de Novembro',
            number: '500',
            neighborhood: 'Centro',
            city: 'Curitiba',
            state: 'PR',
            zipCode: '80020-310'
          },
          {
            type: 'ENTREGA',
            street: 'Alameda Dom Pedro II',
            number: '80',
            neighborhood: 'Batel',
            city: 'Curitiba',
            state: 'PR',
            zipCode: '80420-060',
            reference: 'Portao cinza'
          }
        ]
      }
    }
  });

  let pet = await prisma.pet.findFirst({ where: { name: 'Luna', clientId: client.id } });
  if (!pet) {
    pet = await prisma.pet.create({
      data: {
        clientId: client.id,
        name: 'Luna',
        species: Species.CAO,
        breed: 'Labrador',
        birthDate: new Date('2021-03-12'),
        weightKg: 28.4
      }
    });
  }

  await prisma.petDiet.create({
    data: {
      petId: pet.id,
      dietId: adultDiet.id,
      dailyGrams: 700,
      portionsPerDay: 2,
      startDate: new Date(),
      active: true
    }
  }).catch(() => undefined);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const existingOrder = await prisma.order.findFirst({
    where: { petId: pet.id, productionDate: today }
  });

  if (!existingOrder) {
    await prisma.order.create({
      data: {
        productionDate: today,
        clientId: client.id,
        petId: pet.id,
        dietId: adultDiet.id,
        gramsPerPortion: 350,
        portionsCount: 2,
        routeShift: RouteShift.MANHA,
        manufacturedAt: today,
        expiresAt: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)
      }
    });
  }

  console.log('Seed concluido. Login: xena.w@example.org');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
