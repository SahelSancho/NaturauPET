import { useMemo, useState } from "react"
import { Plus, ShoppingCart, Pencil, Trash2 } from "lucide-react"
import PageHeader from "../../components/PageHeader/PageHeader"
import Modal from "../../components/Modal/Modal"
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog"
import { useData } from "../../context/DataContext"
import "./Vendas.css"
const empty = {
  client: "",
  description: "",
  quantity: 1,
  unitPrice: 0,
  total: 0,
  date: new Date().toISOString().slice(0, 10),
  status: "Pendente",
}
export default function Vendas() {
  const { data, saveItem, removeItem } = useData()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const done = useMemo(
    () => data.sales.filter((s) => s.status === "Pago"),
    [data.sales],
  )
  const ticket = done.length
    ? done.reduce((n, s) => n + Number(s.total), 0) / done.length
    : 0
  const save = (e) => {
    e.preventDefault()
    const quantity = Number(editing.quantity),
      unitPrice = Number(editing.unitPrice)
    saveItem("sales", {
      ...editing,
      quantity,
      unitPrice,
      total: quantity * unitPrice,
    })
    setEditing(null)
  }
  return (
    <>
      <PageHeader
        title="Pedidos e Vendas"
        subtitle="Histórico de transações comerciais, recorrências e planos de assinaturas ativos."
      >
        <button
          className="btn"
          onClick={() =>
            setEditing({
              ...empty,
              id: `PV-${Date.now().toString().slice(-5)}`,
              client: data.clients[0]?.name || "",
            })
          }
        >
          <Plus size={16} />
          Novo Pedido Manual
        </button>
      </PageHeader>
      <div className="page-body">
        <div className="stats sales-stats">
          <div className="stat">
            <span>Pedidos concluídos (mês)</span>
            <strong>{done.length}</strong>
          </div>
          <div className="stat">
            <span>Ticket médio</span>
            <strong>R$ {ticket.toFixed(2)}</strong>
          </div>
        </div>
        <div className="card">
          {data.sales.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Data</th>
                    <th>Cliente</th>
                    <th>Descrição</th>
                    <th>Qtd.</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sales.map((s) => (
                    <tr key={s.id}>
                      <td>{s.id}</td>
                      <td>{s.date}</td>
                      <td>{s.client}</td>
                      <td>{s.description}</td>
                      <td>{s.quantity}</td>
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
                      <td>
                        <div className="actions">
                          <button
                            className="icon-btn"
                            onClick={() => setEditing({ ...s })}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            className="icon-btn"
                            onClick={() => setDeleting(s)}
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
          ) : (
            <div className="empty">
              <div>
                <ShoppingCart size={42} />
                <strong>Nenhum registro selecionado</strong>
                <p>Use “Novo Pedido Manual” para registrar a primeira venda.</p>
              </div>
            </div>
          )}
        </div>
      </div>
      {editing && (
        <Modal title="Pedido manual" onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <label className="full">
                Cliente *
                <select
                  value={editing.client}
                  onChange={(e) =>
                    setEditing({ ...editing, client: e.target.value })
                  }
                >
                  {data.clients.map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className="full">
                Descrição *
                <input
                  className="input"
                  required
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
                  type="number"
                  min="1"
                  required
                  value={editing.quantity}
                  onChange={(e) =>
                    setEditing({ ...editing, quantity: e.target.value })
                  }
                />
              </label>
              <label>
                Valor unitário *
                <input
                  className="input"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={editing.unitPrice}
                  onChange={(e) =>
                    setEditing({ ...editing, unitPrice: e.target.value })
                  }
                />
              </label>
              <label>
                Data *
                <input
                  className="input"
                  type="date"
                  required
                  value={editing.date}
                  onChange={(e) =>
                    setEditing({ ...editing, date: e.target.value })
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
                  <option>Pendente</option>
                  <option>Pago</option>
                  <option>Cancelado</option>
                </select>
              </label>
            </div>
            <p className="order-total">
              Total: R${" "}
              {(Number(editing.quantity) * Number(editing.unitPrice)).toFixed(
                2,
              )}
            </p>
            <div className="form-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setEditing(null)}
              >
                Cancelar
              </button>
              <button className="btn">Salvar pedido</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          message={`Excluir o pedido ${deleting.id}?`}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            removeItem("sales", deleting.id)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}
