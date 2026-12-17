import { Download, Printer, ArrowLeft } from "lucide-react"
import { useNavigate } from "react-router-dom"
import PageHeader from "../../components/PageHeader/PageHeader"
import { useData } from "../../context/DataContext"
import { exportPdf, printHtml } from "../../utils/export"
import "./FolhasPreparo.css"
export default function FolhasPreparo() {
  const { data, notify } = useData()
  const navigate = useNavigate()
  const sheets = [
    ...data.recipes.map((r) => ({
      id: r.id,
      title: r.name,
      ingredients: r.ingredients,
      instructions: r.instructions,
      responsible: r.team,
      volume: `${r.portions} porções de ${r.portionWeight}g`,
      yield: `${((r.portions * r.portionWeight) / 1000).toFixed(1)} kg`,
    })),
    ...data.customDiets.map((d) => ({
      id: d.id,
      title: `${d.pet} — Dieta personalizada`,
      ingredients: d.prescription,
      instructions: d.instructions,
      responsible: d.vet,
      volume: `Porção individual de ${d.portionWeight}g`,
      yield: `${d.portionWeight} g`,
    })),
  ]
  const lines = sheets.flatMap((s) => [
    s.title,
    `Ingredientes: ${s.ingredients}`,
    `Instruções: ${s.instructions}`,
    `Responsável: ${s.responsible}`,
    `Volume/Rendimento: ${s.volume} / ${s.yield}`,
    "",
  ])
  const html = sheets
    .map(
      (s) =>
        `<section><h2>${s.title}</h2><p><b>Ingredientes:</b> ${s.ingredients}</p><p><b>Instruções:</b> ${s.instructions}</p><p><b>Responsável:</b> ${s.responsible}</p><p><b>Rendimento:</b> ${s.yield}</p><hr></section>`,
    )
    .join("")
  return (
    <>
      <PageHeader
        title="Folhas de Preparo"
        subtitle="Ingredientes, quantidades, instruções e responsáveis integrados à produção."
      >
        <button className="btn secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Voltar
        </button>
        <button
          className="btn secondary"
          onClick={() => {
            exportPdf(
              "Folhas de Preparo",
              lines,
              "folhas-preparo-naturapet.pdf",
            )
            notify("PDF das folhas gerado.")
          }}
        >
          <Download size={16} />
          Gerar PDF
        </button>
        <button
          className="btn"
          onClick={() => {
            try {
              printHtml("Folhas de Preparo", html)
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
      <div className="page-body sheets">
        {sheets.map((s) => (
          <article className="sheet card" key={s.id}>
            <div className="sheet-head">
              <div>
                <small>{s.id}</small>
                <h2>{s.title}</h2>
              </div>
              <span className="pill">{s.yield}</span>
            </div>
            <dl>
              <dt>Ingredientes e quantidades</dt>
              <dd>{s.ingredients}</dd>
              <dt>Instruções de preparo</dt>
              <dd>{s.instructions}</dd>
              <dt>Responsável</dt>
              <dd>{s.responsible}</dd>
              <dt>Volume planejado</dt>
              <dd>{s.volume}</dd>
            </dl>
            <label className="check-line">
              <input type="checkbox" /> Conferência de preparo realizada
            </label>
          </article>
        ))}
      </div>
    </>
  )
}
