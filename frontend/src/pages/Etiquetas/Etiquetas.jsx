import { useMemo, useState } from "react"
import { Download, Pencil, Printer } from "lucide-react"
import PageHeader from "../../components/PageHeader/PageHeader"
import Modal from "../../components/Modal/Modal"
import { useData } from "../../context/DataContext"
import { exportPdf, printHtml } from "../../utils/export"
import "./Etiquetas.css"
export default function Etiquetas() {
  const { data, setData, notify } = useData()
  const [origin, setOrigin] = useState("Comum")
  const [selected, setSelected] = useState(data.lots[0]?.id || "")
  const [editing, setEditing] = useState(null)
  const items = useMemo(
    () => (origin === "Comum" ? data.lots : data.customDiets),
    [origin, data],
  )
  const item = items.find((x) => x.id === selected) || items[0]
  const recipe =
    item && origin === "Comum"
      ? data.recipes.find((r) => r.id === item.recipeId)
      : null
  const defaultLabel = item
    ? {
        title:
          origin === "Comum"
            ? recipe?.name || item.description
            : `${item.pet} — Especial`,
        subtitle:
          origin === "Comum" ? "Dieta Natural Cozida para Cães" : item.category,
        tutor:
          origin === "Comum"
            ? data.clients[0]?.name || "Cliente NaturaPET"
            : item.tutor,
        pet: origin === "Comum" ? data.dogs[0]?.name || "Pet" : item.pet,
        weight:
          origin === "Comum"
            ? recipe?.portionWeight || 150
            : item.portionWeight,
        fab: item.date || new Date().toISOString().slice(0, 10),
        validity: "",
      }
    : null
  const label = { ...defaultLabel, ...(data.labels[item?.id] || {}) }
  const format = (d) =>
    d ? new Date(`${d}T12:00`).toLocaleDateString("pt-BR") : "—"
  const validity =
    label.validity ||
    (() => {
      const d = new Date(`${label.fab}T12:00`)
      d.setMonth(d.getMonth() + 3)
      return d.toISOString().slice(0, 10)
    })()
  const html = label
    ? `<div class="label"><b>NaturauPET</b><div class="line"></div><h2>${label.title}</h2><p>${label.subtitle}</p><p>Tutor: ${label.tutor}<br>Pet: ${label.pet}<br><b>Porção: ${label.weight}g</b></p><div class="line"></div><small>FAB: ${format(label.fab)} &nbsp; VAL: ${format(validity)}</small></div>`
    : ""
  const print = () => {
    if (!label) return notify("Selecione um lote.", "error")
    try {
      printHtml(
        "Etiquetas NaturaPET",
        Array.from({ length: item.quantity || 1 }, () => html).join(""),
      )
      notify("Lote enviado para impressão.")
    } catch (e) {
      notify(e.message, "error")
    }
  }
  const pdf = () => {
    if (!label) return
    exportPdf(
      `Etiqueta ${item.id}`,
      [
        label.title,
        label.subtitle,
        `Tutor: ${label.tutor}`,
        `Pet: ${label.pet}`,
        `Porção: ${label.weight}g`,
        `FAB: ${format(label.fab)} | VAL: ${format(validity)}`,
      ],
      `etiqueta-${item.id}.pdf`,
    )
    notify("PDF da etiqueta gerado.")
  }
  const save = (e) => {
    e.preventDefault()
    setData((d) => ({
      ...d,
      labels: { ...d.labels, [item.id]: { ...editing } },
    }))
    notify("Etiqueta atualizada.")
    setEditing(null)
  }
  return (
    <>
      <PageHeader
        title="Impressão de Etiquetas"
        subtitle="Configure layouts, defina o lote de produção e imprima as etiquetas térmicas."
      >
        <button className="btn secondary" onClick={pdf}>
          <Download size={16} />
          Gerar PDF
        </button>
        <button className="btn" onClick={print}>
          <Printer size={16} />
          Imprimir Lote Selecionado
        </button>
      </PageHeader>
      <div className="page-body labels-grid">
        <div className="labels-setup">
          <section className="card">
            <h2>Seleção de Lote & Modelo</h2>
            <div className="form-grid">
              <label>
                Modelo de Etiqueta
                <select>
                  <option>Térmica Padrão (80mm x 50mm)</option>
                  <option>Térmica Compacta (60mm x 40mm)</option>
                </select>
              </label>
              <label>
                Origem do Lote
                <select
                  value={origin}
                  onChange={(e) => {
                    setOrigin(e.target.value)
                    setSelected("")
                  }}
                >
                  <option value="Comum">Dieta Comum</option>
                  <option value="Personalizada">Dieta Personalizada</option>
                </select>
              </label>
            </div>
          </section>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lote ID</th>
                  <th>Descrição do conteúdo</th>
                  <th>Qtd itens</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((x) => (
                  <tr
                    key={x.id}
                    className={item?.id === x.id ? "selected-row" : ""}
                    onClick={() => setSelected(x.id)}
                  >
                    <td>
                      <strong>#{x.id}</strong>
                    </td>
                    <td>{x.description || `${x.pet} — ${x.category}`}</td>
                    <td>{x.quantity || 1}</td>
                    <td>
                      <button
                        className="icon-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelected(x.id)
                          setEditing({
                            ...defaultLabel,
                            ...(data.labels[x.id] || {}),
                          })
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <aside className="card label-preview">
          <h3>Pré-visualização Térmica</h3>
          {label ? (
            <div className="thermal-label">
              <div className="label-logo">NaturauPET</div>
              <hr />
              <h2>{label.title}</h2>
              <small>{label.subtitle}</small>
              <p>
                Tutor: {label.tutor}
                <br />
                Pet: {label.pet}
                <br />
                <strong>Porção: {label.weight}g</strong>
              </p>
              <hr />
              <footer>
                <span>FAB: {format(label.fab)}</span>
                <b>VAL: {format(validity)}</b>
              </footer>
            </div>
          ) : (
            <div className="empty">
              <p>Nenhum lote selecionado</p>
            </div>
          )}
        </aside>
      </div>
      {editing && (
        <Modal title="Editar etiqueta" onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <label className="full">
                Título *
                <input
                  className="input"
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                />
              </label>
              <label className="full">
                Subtítulo
                <input
                  className="input"
                  value={editing.subtitle}
                  onChange={(e) =>
                    setEditing({ ...editing, subtitle: e.target.value })
                  }
                />
              </label>
              <label>
                Tutor
                <input
                  className="input"
                  value={editing.tutor}
                  onChange={(e) =>
                    setEditing({ ...editing, tutor: e.target.value })
                  }
                />
              </label>
              <label>
                Pet
                <input
                  className="input"
                  value={editing.pet}
                  onChange={(e) =>
                    setEditing({ ...editing, pet: e.target.value })
                  }
                />
              </label>
              <label>
                Porção (g)
                <input
                  className="input"
                  type="number"
                  min="1"
                  value={editing.weight}
                  onChange={(e) =>
                    setEditing({ ...editing, weight: e.target.value })
                  }
                />
              </label>
              <label>
                Validade
                <input
                  className="input"
                  type="date"
                  value={editing.validity}
                  onChange={(e) =>
                    setEditing({ ...editing, validity: e.target.value })
                  }
                />
              </label>
            </div>
            <div className="form-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setEditing(null)}
              >
                Cancelar
              </button>
              <button className="btn">Salvar etiqueta</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
