import { useMemo } from "react"
import { Download, WalletCards } from "lucide-react"
import PageHeader from "../../components/PageHeader/PageHeader"
import { useData } from "../../context/DataContext"
import { exportPdf } from "../../utils/export"
import "./Financeiro.css"
export default function Financeiro() {
  const { data, notify } = useData()
  const totals = useMemo(
    () => ({
      revenue: data.sales.reduce((n, s) => n + Number(s.total), 0),
      receive: data.sales
        .filter((s) => s.status !== "Pago")
        .reduce((n, s) => n + Number(s.total), 0),
    }),
    [data.sales],
  )
  const exportData = () => {
    exportPdf(
      "Extrato Financeiro",
      [
        `Faturamento mensal: R$ ${totals.revenue.toFixed(2)}`,
        `Contas a receber: R$ ${totals.receive.toFixed(2)}`,
        ...data.sales.map(
          (s) =>
            `${s.date} | ${s.client} | R$ ${Number(s.total).toFixed(2)} | ${s.status}`,
        ),
      ],
      "extrato-financeiro.pdf",
    )
    notify("Extrato financeiro exportado.")
  }
  return (
    <>
      <PageHeader
        title="Financeiro"
        subtitle="Área de controle de contas, faturas de tutores e balanço patrimonial operacional."
      >
        <button className="btn secondary" onClick={exportData}>
          <Download size={16} />
          Exportar Extrato
        </button>
      </PageHeader>
      <div className="page-body">
        <div className="stats">
          <div className="stat">
            <span>Faturamento mensal</span>
            <strong>
              R${" "}
              {totals.revenue.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </strong>
          </div>
          <div className="stat">
            <span>Contas a receber</span>
            <strong>
              R${" "}
              {totals.receive.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </strong>
          </div>
          <div className="stat">
            <span>Contas a pagar</span>
            <strong>R$ 0,00</strong>
          </div>
        </div>
        <div className="card">
          {data.sales.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sales.map((s) => (
                    <tr key={s.id}>
                      <td>{s.date}</td>
                      <td>{s.client}</td>
                      <td>R$ {Number(s.total).toFixed(2)}</td>
                      <td>
                        <span
                          className={`pill ${
                            s.status === "Pago" ? "green" : ""
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">
              <div>
                <WalletCards size={42} />
                <strong>Nenhum registro selecionado</strong>
                <p>Cadastre pedidos em Vendas para atualizar este painel.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
