import { useMemo, useState } from "react"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import PageHeader from "../../components/PageHeader/PageHeader"
import Modal from "../../components/Modal/Modal"
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog"
import { useData } from "../../context/DataContext"
import "./Cachorros.css"
const empty = {
  name: "",
  breed: "",
  age: "",
  weight: "",
  tutorId: "",
  plan: "",
  payment: "Pago",
}
export default function Cachorros() {
  const { data, saveItem, removeItem } = useData()
  const [search, setSearch] = useState("")
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const rows = useMemo(
    () =>
      data.dogs.filter((d) =>
        `${d.name} ${d.breed} ${data.clients.find((c) => c.id === d.tutorId)?.name}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [data, search],
  )
  const save = (e) => {
    e.preventDefault()
    saveItem("dogs", { ...editing, weight: Number(editing.weight) }).then(
      (ok) => ok && setEditing(null),
    )
  }
  return (
    <>
      <PageHeader
        title="Listagem de Cachorros"
        subtitle="Visualize os cachorros vinculados aos tutores, dietas e histórico de pagamentos."
      >
        <button
          className="btn"
          onClick={() =>
            setEditing({
              ...empty,
              id: `D-${Date.now().toString().slice(-3)}`,
              tutorId: data.clients[0]?.id,
            })
          }
        >
          <Plus size={16} />
          Novo Pet
        </button>
      </PageHeader>
      <div className="page-body">
        <div className="filter-bar">
          <Search size={17} />
          <input
            className="input search-input"
            placeholder="Buscar por cão, raça, ou nome do tutor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome do Pet</th>
                <th>Raça</th>
                <th>Idade / Peso</th>
                <th>Tutor Vinculado</th>
                <th>Plano Ativo</th>
                <th>Último Pagamento</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id}>
                  <td>{d.id.slice(0, 6)}</td>
                  <td>
                    <strong>{d.name}</strong>
                  </td>
                  <td>{d.breed}</td>
                  <td>
                    {d.age} / {d.weight}kg
                  </td>
                  <td>
                    {data.clients.find((c) => c.id === d.tutorId)?.name ||
                      "Sem tutor"}
                  </td>
                  <td>{d.plan}</td>
                  <td>
                    <span
                      className={`pill ${d.payment === "Pago" ? "green" : ""}`}
                    >
                      {d.payment}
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
        <Modal title="Dados do pet" onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <label>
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
                Raça *
                <input
                  className="input"
                  required
                  value={editing.breed}
                  onChange={(e) =>
                    setEditing({ ...editing, breed: e.target.value })
                  }
                />
              </label>
              <label>
                Nascimento
                <input
                  className="input"
                  type="date"
                  value={editing.birthDate ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, birthDate: e.target.value })
                  }
                />
              </label>
              <label>
                Peso (kg) *
                <input
                  className="input"
                  type="number"
                  min=".1"
                  step=".1"
                  required
                  value={editing.weight}
                  onChange={(e) =>
                    setEditing({ ...editing, weight: e.target.value })
                  }
                />
              </label>
              <label className="full">
                Tutor *
                <select
                  required
                  value={editing.tutorId}
                  onChange={(e) =>
                    setEditing({ ...editing, tutorId: e.target.value })
                  }
                >
                  {data.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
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
              <button className="btn">Salvar pet</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          message={`Deseja excluir o cadastro de ${deleting.name}?`}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            removeItem("dogs", deleting.id)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}
