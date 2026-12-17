import { useMemo, useState } from "react"
import { FileText, Plus, Pencil, Trash2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import PageHeader from "../../components/PageHeader/PageHeader"
import Modal from "../../components/Modal/Modal"
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog"
import { useData } from "../../context/DataContext"
import "./DietaComum.css"
const empty = {
  name: "",
  portions: 1,
  portionWeight: 150,
  team: "Cozinha A",
  status: "Aguardando",
  ingredients: "",
  instructions: "",
}
export default function DietaComum() {
  const { data, saveItem, removeItem } = useData()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const total = useMemo(
    () => data.recipes.reduce((n, r) => n + Number(r.portions), 0),
    [data.recipes],
  )
  const kg = useMemo(
    () =>
      data.recipes.reduce(
        (n, r) => n + (r.portions * r.portionWeight) / 1000,
        0,
      ),
    [data.recipes],
  )
  const save = (e) => {
    e.preventDefault()
    saveItem("recipes", {
      ...editing,
      portions: Number(editing.portions),
      portionWeight: Number(editing.portionWeight),
    })
    setEditing(null)
  }
  return (
    <>
      <PageHeader
        title="Resumo da Dieta Comum (Lotes)"
        subtitle="Controle de receitas padrão, porcionamento em massa e geração das folhas de produção."
      >
        <button className="btn" onClick={() => navigate("/folhas-preparo")}>
          <FileText size={16} />
          Gerar Folha de Produção
        </button>
        <button
          className="btn secondary"
          onClick={() =>
            setEditing({
              ...empty,
              id: `DC-${Date.now().toString().slice(-4)}`,
            })
          }
        >
          <Plus size={16} />
          Nova receita
        </button>
      </PageHeader>
      <div className="page-body">
        <div className="stats">
          <div className="stat">
            <span>Total porções hoje</span>
            <strong>{total} porções</strong>
            <small>Produção planejada</small>
          </div>
          <div className="stat">
            <span>Receitas ativas</span>
            <strong>{data.recipes.length} Padrões</strong>
            <small>Cardápio atualizado</small>
          </div>
          <div className="stat">
            <span>Rendimento total</span>
            <strong>{kg.toFixed(1)} kg</strong>
            <small>Peso calculado automaticamente</small>
          </div>
        </div>
        <section className="card">
          <h2>Grade de Produção por Receita</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Receita Padrão</th>
                  <th>Volume</th>
                  <th>Peso unit.</th>
                  <th>Rendimento</th>
                  <th>Equipe</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {data.recipes.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>
                      <strong>{r.name}</strong>
                    </td>
                    <td>{r.portions} unid</td>
                    <td>{r.portionWeight}g</td>
                    <td>
                      {((r.portions * r.portionWeight) / 1000).toFixed(1)}kg
                    </td>
                    <td>{r.team}</td>
                    <td>
                      <span
                        className={`pill ${r.status === "OK" ? "green" : ""}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="icon-btn"
                          onClick={() => setEditing({ ...r })}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-btn"
                          onClick={() => setDeleting(r)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      {editing && (
        <Modal
          title="Receita de dieta comum"
          onClose={() => setEditing(null)}
          wide
        >
          <form onSubmit={save}>
            <div className="form-grid">
              <label className="full">
                Nome *
                <input
                  className="input"
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                />
              </label>
              <label>
                Porções *
                <input
                  className="input"
                  required
                  type="number"
                  min="1"
                  value={editing.portions}
                  onChange={(e) =>
                    setEditing({ ...editing, portions: e.target.value })
                  }
                />
              </label>
              <label>
                Peso por porção (g) *
                <input
                  className="input"
                  required
                  type="number"
                  min="1"
                  value={editing.portionWeight}
                  onChange={(e) =>
                    setEditing({ ...editing, portionWeight: e.target.value })
                  }
                />
              </label>
              <label>
                Equipe
                <input
                  className="input"
                  value={editing.team}
                  onChange={(e) =>
                    setEditing({ ...editing, team: e.target.value })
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
                  <option>OK</option>
                  <option>Produzindo</option>
                  <option>Aguardando insumo</option>
                </select>
              </label>
              <label className="full">
                Ingredientes e percentuais *
                <textarea
                  required
                  rows="3"
                  value={editing.ingredients}
                  onChange={(e) =>
                    setEditing({ ...editing, ingredients: e.target.value })
                  }
                />
              </label>
              <label className="full">
                Instruções *
                <textarea
                  required
                  rows="3"
                  value={editing.instructions}
                  onChange={(e) =>
                    setEditing({ ...editing, instructions: e.target.value })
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
              <button className="btn">Salvar receita</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          message={`Excluir a receita ${deleting.name}?`}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            removeItem("recipes", deleting.id)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}
