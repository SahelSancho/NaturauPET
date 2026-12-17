import { useEffect, useState } from "react"
import { Save } from "lucide-react"
import PageHeader from "../../components/PageHeader/PageHeader"
import { useData } from "../../context/DataContext"
import "./Empresa.css"
export default function Empresa() {
  const { data, updateCompany } = useData()
  const [form, setForm] = useState(data.company)
  useEffect(() => setForm(data.company), [data.company])
  const fields = [
    ["legalName", "Razão Social *"],
    ["tradeName", "Nome Fantasia *"],
    ["cnpj", "CNPJ *"],
    ["stateRegistration", "Inscrição Estadual"],
    ["address", "Logradouro *"],
    ["number", "Número *"],
    ["zip", "CEP *"],
    ["district", "Bairro *"],
    ["city", "Cidade *"],
    ["state", "UF *"],
    ["phone", "Telefone Fixo"],
    ["whatsapp", "WhatsApp Comercial *"],
    ["email", "E-mail Administrativo *"],
    ["website", "Endereço da Loja Virtual (URL)"],
  ]
  const submit = (e) => {
    e.preventDefault()
    updateCompany(form)
  }
  return (
    <>
      <PageHeader
        title="Dados da Empresa"
        subtitle="Gerencie as informações institucionais, fiscais e canais de vendas."
      >
        <button
          className="btn"
          onClick={() =>
            document.getElementById("company-form").requestSubmit()
          }
        >
          <Save size={16} />
          Salvar Alterações
        </button>
      </PageHeader>
      <div className="page-body">
        <form id="company-form" className="card company-form" onSubmit={submit}>
          <h2>Informações Gerais & Fiscais</h2>
          <div className="form-grid">
            {fields.map(([key, label]) => (
              <label
                key={key}
                className={key === "address" || key === "website" ? "full" : ""}
              >
                {label}
                <input
                  className="input"
                  type={
                    key === "email"
                      ? "email"
                      : key === "website"
                        ? "url"
                        : "text"
                  }
                  required={label.includes("*")}
                  value={form[key] ?? ""}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </form>
      </div>
    </>
  )
}
