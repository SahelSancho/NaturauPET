import { useMemo, useState } from "react"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import PageHeader from "../../components/PageHeader/PageHeader"
import Modal from "../../components/Modal/Modal"
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog"
import { useData } from "../../context/DataContext"
import "./Clientes.css"
const empty = {
  name: "",
  document: "",
  type: "PF",
  city: "",
  state: "SP",
  phone: "",
  email: "",
  active: true,
}
export default function Clientes() {
  const { data, saveItem, removeItem } = useData()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("Todos")
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const rows = useMemo(
    () =>
      data.clients.filter(
        (c) =>
          (filter === "Todos" || c.type === filter) &&
          `${c.name} ${c.document}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [data.clients, search, filter],
  )
  const open = (c = null) =>
    setEditing(c ? { ...c } : { ...empty, id: String(Date.now()).slice(-6) })
  const save = (e) => {
    e.preventDefault()
    saveItem("clients", editing).then((ok) => ok && setEditing(null))
  }
  return (
    <>
      <PageHeader
        title="Gestão de Clientes"
        subtitle="Visualize, filtre e edite o perfil de clientes Pessoa Física e Jurídica."
      >
        <button className="btn" onClick={() => open()}>
          <Plus size={16} />
          Cadastrar Cliente
        </button>
      </PageHeader>
      <div className="page-body">
        <div className="filter-bar">
          <Search size={17} />
          <input
            className="input search-input"
            placeholder="Buscar por nome, CPF/CNPJ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {["Todos", "PF", "PJ"].map((f) => (
            <button
              className={`btn small ${filter === f ? "" : "secondary"}`}
              key={f}
              onClick={() => setFilter(f)}
            >
              {f === "PF"
                ? "Pessoa Física"
                : f === "PJ"
                  ? "Pessoa Jurídica"
                  : "Todos"}
            </button>
          ))}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome / Razão Social</th>
                <th>CPF / CNPJ</th>
                <th>Tipo</th>
                <th>Cidade/UF</th>
                <th>Cachorros</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>#{c.legacyCode ?? c.id.slice(0, 6)}</td>
                  <td>
                    <strong>{c.name}</strong>
                  </td>
                  <td>{c.document}</td>
                  <td>{c.type}</td>
                  <td>
                    {c.city}/{c.state}
                  </td>
                  <td>{data.dogs.filter((d) => d.tutorId === c.id).length}</td>
                  <td>
                    <span className={`pill ${c.active ? "green" : "gray"}`}>
                      {c.active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="icon-btn"
                        title="Editar"
                        onClick={() => open(c)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="icon-btn"
                        title="Excluir"
                        onClick={() => setDeleting(c)}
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
          title={
            data.clients.some((c) => c.id === editing.id)
              ? "Editar cliente"
              : "Cadastrar cliente"
          }
          onClose={() => setEditing(null)}
          wide
        >
          <form onSubmit={save}>
            <div className="form-grid">
              <label>
                Nome / Razão Social *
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
                CPF / CNPJ
                <input
                  className="input"
                  required={!data.clients.some((c) => c.id === editing.id)}
                  value={editing.document}
                  onChange={(e) =>
                    setEditing({ ...editing, document: e.target.value })
                  }
                />
              </label>
              <label>
                Tipo
                <select
                  value={editing.type}
                  onChange={(e) =>
                    setEditing({ ...editing, type: e.target.value })
                  }
                >
                  <option>PF</option>
                  <option>PJ</option>
                </select>
              </label>
              <label>
                Cidade *
                <input
                  className="input"
                  required
                  value={editing.city}
                  onChange={(e) =>
                    setEditing({ ...editing, city: e.target.value })
                  }
                />
              </label>
              <label>
                UF *
                <input
                  className="input"
                  required
                  maxLength="2"
                  value={editing.state}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      state: e.target.value.toUpperCase(),
                    })
                  }
                />
              </label>
              {[["street", "Logradouro"], ["number", "Número"], ["neighborhood", "Bairro"], ["zipCode", "CEP"]].map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    className="input"
                    value={editing[key] ?? ""}
                    onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                  />
                </label>
              ))}
              <label>
                Telefone
                <input
                  className="input"
                  value={editing.phone}
                  onChange={(e) =>
                    setEditing({ ...editing, phone: e.target.value })
                  }
                />
              </label>
              <label>
                E-mail
                <input
                  className="input"
                  type="email"
                  value={editing.email}
                  onChange={(e) =>
                    setEditing({ ...editing, email: e.target.value })
                  }
                />
              </label>
              <label>
                Status
                <select
                  value={String(editing.active)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      active: e.target.value === "true",
                    })
                  }
                >
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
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
              <button className="btn">Salvar cliente</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          message={`Deseja excluir ${deleting.name}? Os pets vinculados serão mantidos para conferência.`}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            removeItem("clients", deleting.id)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}
