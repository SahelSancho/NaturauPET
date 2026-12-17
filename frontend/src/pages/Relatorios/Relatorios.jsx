import { Download, Printer } from "lucide-react"
import PageHeader from "../../components/PageHeader/PageHeader"
import { useData } from "../../context/DataContext"
import { exportPdf, printHtml } from "../../utils/export"
import "./Relatorios.css"
export default function Relatorios() {
  const { data, notify } = useData()
  const totalPortions = data.recipes.reduce((n, r) => n + r.portions, 0)
  const revenue = data.sales.reduce((n, s) => n + Number(s.total), 0)
  const lines = [
    `Clientes cadastrados: ${data.clients.length}`,
    `Cachorros cadastrados: ${data.dogs.length}`,
    `Receitas comuns: ${data.recipes.length}`,
    `Dietas personalizadas: ${data.customDiets.length}`,
    `Lotes de produção: ${data.lots.length}`,
    `Porções planejadas: ${totalPortions}`,
    `Faturamento: R$ ${revenue.toFixed(2)}`,
  ]
  const html = `<h1>Relatório Operacional NaturaPET</h1>${lines.map((x) => `<p>${x}</p>`).join("")}`
  return (
    <>
      <PageHeader
        title="Relatórios"
        subtitle="Visão consolidada dos dados operacionais compartilhados entre as páginas."
      >
        <button
          className="btn secondary"
          onClick={() => {
            exportPdf("Relatório Operacional", lines, "relatorio-naturapet.pdf")
            notify("Relatório em PDF gerado.")
          }}
        >
          <Download size={16} />
          Exportar PDF
        </button>
        <button
          className="btn"
          onClick={() => {
            try {
              printHtml("Relatório NaturaPET", html)
              notify("Impressão aberta.")
            } catch (e) {
              notify(e.message, "error")
            }
          }}
        >
          <Printer size={16} />
          Imprimir
        </button>
      </PageHeader>
      <div className="page-body">
        <div className="report-grid">
          {[
            ["Clientes", data.clients.length],
            ["Cachorros", data.dogs.length],
            ["Receitas comuns", data.recipes.length],
            ["Dietas especiais", data.customDiets.length],
            ["Lotes ativos", data.lots.length],
            ["Porções planejadas", totalPortions],
          ].map((x) => (
            <article className="stat" key={x[0]}>
              <span>{x[0]}</span>
              <strong>{x[1]}</strong>
            </article>
          ))}
        </div>
        <section className="card">
          <h2>Resumo financeiro</h2>
          <div className="report-value">
            R$ {revenue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </div>
          <p>Valor consolidado a partir dos pedidos cadastrados em Vendas.</p>
        </section>
      </div>
    </>
  )
}
