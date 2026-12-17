import { useState } from "react"
import { Link } from "react-router-dom"
import "./ForgotPassword.css"
export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) setSent(true)
  }
  return (
    <div className="simple-auth">
      <form onSubmit={submit}>
        <h1>Recuperar senha</h1>
        <p>
          {sent
            ? "Instruções enviadas. Verifique sua caixa de entrada."
            : "Informe o e-mail cadastrado para receber as instruções."}
        </p>
        {!sent && (
          <>
            <label>
              E-mail
              <input
                className="input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button className="btn">Enviar instruções</button>
          </>
        )}
        <Link to="/login">Voltar para o login</Link>
      </form>
    </div>
  )
}
