import { useMemo, useState } from "react"
import { FileText, Plus, Pencil, Trash2, Search } from "lucide-react"
import { useNavigate } from "react-router-dom"
import PageHeader from "../../components/PageHeader/PageHeader"
import Modal from "../../components/Modal/Modal"
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog"
import { useData } from "../../context/DataContext"
import "./DietaPersonalizada.css"
const empty = {
  pet: "",
  prescription: "",
  vet: "",
  portionWeight: 150,
  tutor: "",
  category: "Renal Crônico",
  status: "Preparo",
  instructions: "",
}
export default function DietaPersonalizada() {
  const { data, saveItem, removeItem } = useData()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("Todas")
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const rows = useMemo(
    () =>
      data.customDiets.filter(
        (d) =>
          (filter === "Todas" || d.category === filter) &&
          `${d.pet} ${d.vet} ${d.prescription}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [data.customDiets, search, filter],
  )
  const save = (e) => {
    e.preventDefault()
    saveItem("customDiets", {
      ...editing,
      portionWeight: Number(editing.portionWeight),
    })
    setEditing(null)
  }
  return (
    <>
      <PageHeader
        title="Produção de Dietas Personalizadas"
        subtitle="Prescrições médicas específicas de restrição, alergias e patologias sob demanda."
      >
        <button className="btn" onClick={() => navigate("/folhas-preparo")}>
          <FileText size={16} />
          Gerar Folhas de Preparo
        </button>
        <button
          className="btn secondary"
          onClick={() =>
            setEditing({
              ...empty,
              id: `DP-${Date.now().toString().slice(-4)}`,
            })
          }
        >
          <Plus size={16} />
          Nova dieta
        </button>
      </PageHeader>
      <div className="page-body">
        <div className="filter-bar">
          <Search size={17} />
          <input
            className="input search-input"
            placeholder="Buscar pet, veterinário ou restrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {["Todas", "Renal Crônico", "Hipoalergênicas"].map((f) => (
            <button
              key={f}
              className={`btn small ${filter === f ? "" : "secondary"}`}
              onClick={() => setFilter(f)}
            >
              {f === "Todas" ? "Todas as Especiais" : f}
            </button>
          ))}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Pet / Paciente</th>
                <th>Prescrição e ingredientes especiais</th>
                <th>Veterinário</th>
                <th>Porção (g)</th>
                <th>Tutor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.pet}</strong>
                  </td>
                  <td>{d.prescription}</td>
                  <td>{d.vet}</td>
                  <td>{d.portionWeight}g</td>
                  <td>{d.tutor}</td>
                  <td>
                    <span
                      className={`pill ${d.status === "Pronto" ? "green" : ""}`}
                    >
                      {d.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="icon-btn"
                        onClick={() => setEditing({ ...d })}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="icon-btn"
                        onClick={() => setDeleting(d)}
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
      </div>
      {editing && (
        <Modal
          title="Dieta personalizada"
          onClose={() => setEditing(null)}
          wide
        >
          <form onSubmit={save}>
            <div className="form-grid">
              <label>
                Pet *
                <input
                  className="input"
                  required
                  value={editing.pet}
                  onChange={(e) =>
                    setEditing({ ...editing, pet: e.target.value })
                  }
                />
              </label>
              <label>
                Tutor *
                <input
                  className="input"
                  required
                  value={editing.tutor}
                  onChange={(e) =>
                    setEditing({ ...editing, tutor: e.target.value })
                  }
                />
              </label>
              <label>
                Veterinário *
                <input
                  className="input"
                  required
                  value={editing.vet}
                  onChange={(e) =>
                    setEditing({ ...editing, vet: e.target.value })
                  }
                />
              </label>
              <label>
                Peso da porção (g) *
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
                Categoria
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                >
                  <option>Renal Crônico</option>
                  <option>Hipoalergênicas</option>
                  <option>Outra restrição</option>
                </select>
              </label>
              <label>
                Status
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value })
                  }
                >
                  <option>Preparo</option>
                  <option>Pronto</option>
                  <option>Aguardando</option>
                </select>
              </label>
              <label className="full">
                Prescrição e ingredientes *
                <textarea
                  required
                  rows="4"
                  value={editing.prescription}
                  onChange={(e) =>
                    setEditing({ ...editing, prescription: e.target.value })
                  }
                />
              </label>
              <label className="full">
                Instruções de preparo *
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
              <button className="btn">Salvar dieta</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          message={`Excluir a dieta de ${deleting.pet}?`}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            removeItem("customDiets", deleting.id)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}
