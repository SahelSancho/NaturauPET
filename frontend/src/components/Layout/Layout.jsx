import { NavLink, Outlet } from "react-router-dom"
import { LogOut, Menu } from "lucide-react"
import { useState } from "react"
import { useData } from "../../context/DataContext"
import { logout as endSession } from "../../utils/api"
import Toast from "../Toast/Toast"
import "./Layout.css"

const nav = [
  ["/empresa", "Empresa", "/assets/94bbf.svg"],
  ["/clientes", "Clientes", "/assets/bc862.svg"],
  ["/cachorros", "Cachorros", "/assets/0cd76.svg"],
  ["/porcoes", "Porções", "/assets/f4ef0.svg"],
  ["/dieta-comum", "Dieta comum", "/assets/1afb3.svg"],
  ["/dieta-personalizada", "Dieta personalizada", "/assets/32d90.svg"],
  ["/etiquetas", "Etiquetas", "/assets/339b0.svg"],
  ["/financeiro", "Financeiro", "/assets/3b4b2.svg"],
  ["/vendas", "Vendas", "/assets/42f4b.svg"],
  ["/relatorios", "Relatórios", "/assets/e2e25.svg"],
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { data } = useData()
  const profile = {
    name: "Dra. Helena Rios",
    role: "Administrativo",
    ...data.profile,
  }
  const logout = () => {
    endSession()
  }
  return (
    <div className="app-shell">
      <button
        className="mobile-menu"
        onClick={() => setOpen(!open)}
        aria-label="Abrir menu"
      >
        <Menu />
      </button>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-badge">
            <img src="/assets/b028c.svg" alt="" />
          </span>
          <div>
            <strong>NaturauPET</strong>
            <small>Nutrição de Verdade</small>
          </div>
        </div>
        <nav>
          {nav.map(([to, label, icon]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              <img src={icon} alt="" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="profile">
          <NavLink
            className="profile-link"
            to="/perfil"
            onClick={() => setOpen(false)}
            title="Abrir perfil administrativo"
          >
            <img src="/assets/8a268.png" alt={profile.name} />
            <span>
              <strong>{profile.name}</strong>
              <small>{profile.role}</small>
            </span>
          </NavLink>
          <button onClick={logout} title="Sair">
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
      <Toast />
    </div>
  )
}
