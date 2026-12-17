import Modal from "../Modal/Modal"
export default function ConfirmDialog({
  title = "Confirmar exclusão",
  message,
  onConfirm,
  onClose,
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="confirm-copy">{message}</p>
      <div className="form-actions">
        <button className="btn secondary" onClick={onClose}>
          Cancelar
        </button>
        <button className="btn danger" onClick={onConfirm}>
          Sim, confirmar
        </button>
      </div>
    </Modal>
  )
}
