
import { useState } from "react"
import {
  KeyRound,
  Save,
  ShieldCheck,
  Camera,
} from "lucide-react"

import PageHeader from "../../components/PageHeader/PageHeader"
import { useData } from "../../context/DataContext"

import "./Perfil.css"

const defaultProfile = {
  name: "Dra. Helena Rios",
  role: "Administrativo",
  department: "Administração",
  email: "helena.rios@naturapet.com.br",
  phone: "(11) 98765-4321",
  document: "",
  registration: "",
  bio: "Responsável pela administração e gestão operacional do NaturaPET.",
  avatar: "/assets/8a268.png",

  permissions: {
    administration: true,
    clients: true,
    production: true,
    finance: true,
    reports: true,
  },
}

const permissionLabels = {
  administration: "Administração do sistema",
  clients: "Clientes e cachorros",
  production: "Dietas e produção",
  finance: "Financeiro e vendas",
  reports: "Relatórios e exportações",
}

export default function Perfil() {
  const { data, setData, notify } = useData()

  const [form, setForm] = useState(() => ({
    ...defaultProfile,
    ...data.profile,
    avatar: data.profile?.avatar || defaultProfile.avatar,
    permissions: {
      ...defaultProfile.permissions,
      ...data.profile?.permissions,
    },
  }))

  // Atualiza os campos do formulário
  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  // Permite selecionar uma nova foto
  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith("image/")) {
      notify("Selecione um arquivo de imagem válido.", "error")
      event.target.value = ""
      return
    }

    // Limita a imagem a 3 MB
    if (file.size > 3 * 1024 * 1024) {
      notify("A imagem deve ter no máximo 3 MB.", "error")
      event.target.value = ""
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      updateField("avatar", reader.result)
      notify("Foto atualizada! Clique em Salvar perfil para confirmar.")
    }

    reader.onerror = () => {
      notify("Não foi possível carregar a imagem.", "error")
    }

    reader.readAsDataURL(file)

    event.target.value = ""
  }

  // Salva as informações do perfil
  const submit = (event) => {
    event.preventDefault()

    setData((current) => ({
      ...current,
      profile: {
        ...form,
      },
    }))

    notify("Perfil administrativo atualizado.")
  }

  // Alteração de senha
  const requestPasswordChange = () => {
    notify(
      "A alteração segura de senha depende da integração com o serviço de autenticação.",
      "error",
    )
  }

  return (
    <>
      <PageHeader
        title="Perfil Administrativo"
        subtitle="Gerencie os dados pessoais, a função e as permissões da conta."
      >
        <button
          className="btn secondary"
          type="button"
          onClick={requestPasswordChange}
        >
          <KeyRound size={16} />
          Alterar senha
        </button>

        <button
          className="btn"
          type="button"
          onClick={() =>
            document.getElementById("profile-form")?.requestSubmit()
          }
        >
          <Save size={16} />
          Salvar perfil
        </button>
      </PageHeader>

      <div className="page-body profile-page">

        {/* Cartão de resumo do perfil */}
        <aside className="card profile-summary">

          <div className="profile-avatar-wrapper">
            <img
              src={form.avatar || defaultProfile.avatar}
              alt={form.name}
              className="profile-avatar"
            />

            <label
              className="profile-avatar-edit"
              title="Alterar foto de perfil"
            >
              <Camera size={17} />

              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                aria-label="Selecionar nova foto de perfil"
              />
            </label>
          </div>

          <h2>{form.name || "Perfil administrativo"}</h2>

          <span className="pill">
            {form.role || "Administrativo"}
          </span>

          <p>{form.email}</p>

          <div className="profile-access">
            <ShieldCheck size={20} />

            <div>
              <strong>Acesso administrativo</strong>
              <small>
                Conta ativa com permissões configuráveis
              </small>
            </div>
          </div>

        </aside>

        {/* Formulário de informações */}
        <form
          id="profile-form"
          className="card profile-form"
          onSubmit={submit}
        >
          <h2>Informações do perfil</h2>

          <div className="form-grid">

            <label>
              Nome completo *
              <input
                className="input"
                type="text"
                required
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
              />
            </label>

            <label>
              Função *
              <select
                required
                value={form.role}
                onChange={(event) =>
                  updateField("role", event.target.value)
                }
              >
                <option>Administrativo</option>
                <option>Administrador geral</option>
                <option>Veterinário nutricionista</option>
                <option>Produção</option>
                <option>Financeiro</option>
              </select>
            </label>

            <label>
              Setor *
              <input
                className="input"
                type="text"
                required
                value={form.department}
                onChange={(event) =>
                  updateField("department", event.target.value)
                }
              />
            </label>

            <label>
              E-mail *
              <input
                className="input"
                type="email"
                required
                value={form.email}
                onChange={(event) =>
                  updateField("email", event.target.value)
                }
              />
            </label>

            <label>
              Telefone
              <input
                className="input"
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  updateField("phone", event.target.value)
                }
              />
            </label>

            <label>
              CPF
              <input
                className="input"
                value={form.document}
                onChange={(event) =>
                  updateField("document", event.target.value)
                }
              />
            </label>

            <label className="full">
              Registro profissional
              <input
                className="input"
                placeholder="Opcional"
                value={form.registration}
                onChange={(event) =>
                  updateField("registration", event.target.value)
                }
              />
            </label>

            <label className="full">
              Sobre
              <textarea
                rows="4"
                value={form.bio}
                onChange={(event) =>
                  updateField("bio", event.target.value)
                }
              />
            </label>

          </div>

          {/* Permissões */}
          <section className="permissions-section">

            <h3>Permissões de acesso</h3>

            <div className="permissions-grid">

              {Object.entries(permissionLabels).map(([key, label]) => (
                <label
                  className="permission-option"
                  key={key}
                >
                  <input
                    type="checkbox"
                    checked={!!form.permissions[key]}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        permissions: {
                          ...current.permissions,
                          [key]: event.target.checked,
                        },
                      }))
                    }
                  />

                  <span>{label}</span>
                </label>
              ))}

            </div>
          </section>

        </form>

      </div>
    </>
  )
}
