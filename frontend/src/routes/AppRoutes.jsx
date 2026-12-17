import { Navigate, Route, Routes } from "react-router-dom"
import Layout from "../components/Layout/Layout"
import Login from "../pages/Login/Login"
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword"
import Empresa from "../pages/Empresa/Empresa"
import Clientes from "../pages/Clientes/Clientes"
import Cachorros from "../pages/Cachorros/Cachorros"
import Porcoes from "../pages/Porcoes/Porcoes"
import DietaComum from "../pages/DietaComum/DietaComum"
import DietaPersonalizada from "../pages/DietaPersonalizada/DietaPersonalizada"
import FolhasPreparo from "../pages/FolhasPreparo/FolhasPreparo"
import Etiquetas from "../pages/Etiquetas/Etiquetas"
import Financeiro from "../pages/Financeiro/Financeiro"
import Vendas from "../pages/Vendas/Vendas"
import Relatorios from "../pages/Relatorios/Relatorios"
import Perfil from "../pages/Perfil/Perfil"

const Protected = () =>
  sessionStorage.getItem("naturapet-token") ? (
    <Layout />
  ) : (
    <Navigate to="/login" replace />
  )

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/esqueci-senha" element={<ForgotPassword />} />
      <Route element={<Protected />}>
        <Route path="/empresa" element={<Empresa />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/cachorros" element={<Cachorros />} />
        <Route path="/porcoes" element={<Porcoes />} />
        <Route path="/dieta-comum" element={<DietaComum />} />
        <Route path="/dieta-personalizada" element={<DietaPersonalizada />} />
        <Route path="/folhas-preparo" element={<FolhasPreparo />} />
        <Route path="/etiquetas" element={<Etiquetas />} />
        <Route path="/financeiro" element={<Financeiro />} />
        <Route path="/vendas" element={<Vendas />} />
        <Route path="/relatorios" element={<Relatorios />} />
        <Route path="/perfil" element={<Perfil />} />
      </Route>
      <Route
        path="*"
        element={
          <Navigate
            to={
              sessionStorage.getItem("naturapet-token") ? "/empresa" : "/login"
            }
            replace
          />
        }
      />
    </Routes>
  )
}
