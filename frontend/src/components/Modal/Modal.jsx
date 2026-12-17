import { X } from "lucide-react"
import "./Modal.css"
export default function Modal({ title, children, onClose, wide = false }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className={`modal-card ${wide ? "wide" : ""}`}>
        <div className="modal-title">
          <h2>{title}</h2>
          <button onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
