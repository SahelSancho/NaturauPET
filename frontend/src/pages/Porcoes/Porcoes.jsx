import { useEffect, useMemo, useState } from "react"
import {
  Plus,
  RefreshCw,
  Tags,
  ShoppingBag,
  ArrowRight,
  Pencil,
  Trash2,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import PageHeader from "../../components/PageHeader/PageHeader"
import Modal from "../../components/Modal/Modal"
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog"
import { useData } from "../../context/DataContext"
import "./Porcoes.css"
const empty = {
  recipeId: "",
  description: "",
  quantity: 1,
  date: new Date().toISOString().slice(0, 10),
  responsible: "Cozinha A",
  status: "Aguardando",
}
export default function Porcoes() {
  const { data, saveItem, removeItem, notify } = useData()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const ingredients = useMemo(() => {
    const map = {}
    data.lots.forEach((l) => {
      const r = data.recipes.find((x) => x.id === l.recipeId)
      if (!r) return
      r.ingredients.split(",").forEach((i) => {
        const name = i.trim().replace(/\d+%/, "").trim()
        map[name] =
          (map[name] || 0) +
          (l.quantity * r.portionWeight) /
            1000 /
            Math.max(r.ingredients.split(",").length, 1)
      })
    })
    return Object.entries(map).slice(0, 5)
  }, [data])
  const save = (e) => {
    e.preventDefault()
    const recipe = data.recipes.find((r) => r.id === editing.recipeId)
    saveItem("lots", {
      ...editing,
      quantity: Number(editing.quantity),
      description: editing.description || recipe?.name || "",
    })
    setEditing(null)
  }
  useEffect(() => {
    const fn = (e) => {
      if (e.key === "F1") {
        e.preventDefault()
        setEditing({
          ...empty,
          id: `LT-${Date.now().toString().slice(-4)}`,
          recipeId: data.recipes[0]?.id,
        })
      }
      if (e.key === "F2") {
        e.preventDefault()
        notify("Painel atualizado.")
      }
      if (e.key === "F8") {
        e.preventDefault()
        navigate("/etiquetas")
      }
      if (e.key === "F10") {
        e.preventDefault()
        notify("Previsão de insumos recalculada.")
      }
      if (e.key === "F12") {
        e.preventDefault()
        notify("Lotes lançados para produção diária.")
      }
    }
    window.addEventListener("keydown", fn)
    return () => window.removeEventListener("keydown", fn)
  }, [data.recipes, navigate, notify])
  return (
    <>
      <PageHeader
        title="Painel de Produção & Porções"
        subtitle="Calendário operacional, rotas de entrega, porcionamento e atalhos rápidos."
      >
        <button
          className="btn"
          onClick={() =>
            setEditing({
              ...empty,
              id: `LT-${Date.now().toString().slice(-4)}`,
              recipeId: data.recipes[0]?.id,
            })
          }
        >
          <Plus size={16} />
          Inserir <kbd>F1</kbd>
        </button>
        <button
          className="btn secondary"
          onClick={() => notify("Painel atualizado.")}
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
        <button
          className="btn secondary"
          onClick={() => navigate("/etiquetas")}
        >
          <Tags size={16} />
          Etiquetas
        </button>
        <button
          className="btn secondary"
          onClick={() => notify("Previsão de compras recalculada.")}
        >
          <ShoppingBag size={16} />
          Insumos
        </button>
        <button
          className="btn secondary"
          onClick={() => notify("Produção diária atualizada.")}
        >
          <ArrowRight size={16} />
          Lançar
        </button>
      </PageHeader>
      <div className="page-body production-grid">
        <div className="production-main">
          <section className="card">
            <div className="section-title">
              <h2>Janeiro / Fevereiro 2026</h2>
              <strong>Semana Operacional</strong>
            </div>
            <div className="calendar-strip">
              {[
                ["Seg", 26, 32],
                ["Ter", 27, 28],
                ["Qua", 28, 45],
                ["Qui", 29, 12],
                ["Sex", 30, 50],
                ["Sáb", 31, 8],
              ].map((d, i) => (
                <button
                  key={d[0]}
                  className={i === 0 ? "selected" : ""}
                  onClick={() =>
                    notify(`${d[2]} pedidos selecionados para ${d[0]}.`)
                  }
                >
                  <span>{d[0]}</span>
                  <b>{d[1]}</b>
                  <small>{d[2]} pedidos</small>
                </button>
              ))}
            </div>
          </section>
          <section className="card">
            <h2>Lotes & Logística de Produção</h2>
            <div className="route-list">
              {data.lots.map((l) => (
                <article key={l.id}>
                  <div>
                    <strong>{l.description}</strong>
                    <small>
                      {l.responsible} ·{" "}
                      {new Date(`${l.date}T12:00`).toLocaleDateString("pt-BR")}
                    </small>
                  </div>
                  <b>{l.quantity} Porções</b>
                  <span
                    className={`pill ${l.status === "Estocado" ? "green" : ""}`}
                  >
                    {l.status}
                  </span>
                  <button
                    className="icon-btn"
                    onClick={() => setEditing({ ...l })}
                  >
                    <Pencil size={14} />
                  </button>
                  <button className="icon-btn" onClick={() => setDeleting(l)}>
                    <Trash2 size={14} />
                  </button>
                </article>
              ))}
            </div>
          </section>
        </div>
        <aside className="production-side">
          <section className="shortcuts card">
            <h3>Teclas de Atalho de Produção</h3>
            {[
              ["Inserir Novo Lote", "F1"],
              ["Atualizar Dieta/Porcionamento", "F2"],
              ["Imprimir Etiquetas do Lote", "F8"],
              ["Cálculo de Insumos da Feira", "F10"],
              ["Lançar para Produção Diária", "F12"],
            ].map((x) => (
              <p key={x[1]}>
                <span>{x[0]}</span>
                <kbd>{x[1]}</kbd>
              </p>
            ))}
          </section>
          <section className="card">
            <h3>Previsão de Compras (Feira)</h3>
            <p className="muted">Insumos calculados a partir dos lotes:</p>
            {ingredients.map(([name, kg]) => (
              <div className="ingredient-line" key={name}>
                <span>{name}</span>
                <b>{kg.toFixed(1)} kg</b>
              </div>
            ))}
          </section>
        </aside>
      </div>
      {editing && (
        <Modal title="Lote de produção" onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <label className="full">
                Receita *
                <select
                  required
                  value={editing.recipeId}
                  onChange={(e) =>
                    setEditing({ ...editing, recipeId: e.target.value })
                  }
                >
                  {data.recipes.map((r) => (
                    <option value={r.id} key={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="full">
                Descrição
                <input
                  className="input"
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                />
              </label>
              <label>
                Quantidade *
                <input
                  className="input"
                  required
                  min="1"
                  type="number"
                  value={editing.quantity}
                  onChange={(e) =>
                    setEditing({ ...editing, quantity: e.target.value })
                  }
                />
              </label>
              <label>
                Data *
                <input
                  className="input"
                  required
                  type="date"
                  value={editing.date}
                  onChange={(e) =>
                    setEditing({ ...editing, date: e.target.value })
                  }
                />
              </label>
              <label>
                Responsável *
                <input
                  className="input"
                  required
                  value={editing.responsible}
                  onChange={(e) =>
                    setEditing({ ...editing, responsible: e.target.value })
                  }
                />
              </label>
              <label>
                Status
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value })
                  }
                >
                  <option>Aguardando</option>
                  <option>Em Produção</option>
                  <option>Pronto para Retirada</option>
                  <option>Estocado</option>
                </select>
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
              <button className="btn">Salvar lote</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          message={`Excluir o lote ${deleting.id}?`}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            removeItem("lots", deleting.id)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}
