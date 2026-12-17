import { api, TOKEN } from "../../utils/api"
import { useState } from "react"
import { Link } from "react-router-dom"
import { PawPrint } from "lucide-react"
import "./Login.css"
export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const submit = async (e) => {
    e.preventDefault()
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ||
      form.password.length < 6
    ) {
      setError(
        "Informe um e-mail válido e uma senha com pelo menos 6 caracteres.",
      )
      return
    }
    try {
      const { token } = await api("/auth/login", "POST", form)
      sessionStorage.setItem(TOKEN, token)
      window.location.assign("/empresa") // recarrega para buscar os dados
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span>
            <PawPrint />
          </span>
          <h1>NaturauPET</h1>
          <p>Nutrição de Verdade</p>
        </div>
        <form onSubmit={submit}>
          <h2>Bem-vindo de volta</h2>
          <p className="auth-subtitle">Acesse o sistema de gestão.</p>
          <label>
            E-mail
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Senha
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>
          {error && <p className="error-text">{error}</p>}
          <button className="btn" type="submit">
            Entrar
          </button>
          <div className="auth-links">
            <Link to="/esqueci-senha">Esqueci minha senha</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
