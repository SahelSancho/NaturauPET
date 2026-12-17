import { api, listAll, TOKEN } from "../utils/api"
import { createContext, useContext, useEffect, useMemo, useState } from "react"

const initialData = {
  profile: {
    name: "Dra. Helena Rios",
    role: "Administrativo",
    department: "Administração",
    email: "helena.rios@naturapet.com.br",
    phone: "(11) 98765-4321",
    document: "",
    registration: "",
    bio: "Responsável pela administração e gestão operacional do NaturaPET.",
    permissions: {
      administration: true,
      clients: true,
      production: true,
      finance: true,
      reports: true,
    },
  },
  company: {},
  clients: [],
  dogs: [],
  recipes: [
    {
      id: "DC-FR-01",
      name: "Frango Light Tradicional",
      portions: 120,
      portionWeight: 150,
      team: "Cozinha A",
      status: "OK",
      ingredients: "Frango 60%, arroz integral 20%, cenoura 10%, abóbora 10%",
      instructions:
        "Cozinhar os ingredientes separadamente, misturar, resfriar e porcionar.",
    },
    {
      id: "DC-CR-02",
      name: "Carne & Legumes Nobres",
      portions: 95,
      portionWeight: 180,
      team: "Cozinha A",
      status: "OK",
      ingredients: "Carne bovina 65%, batata doce 20%, legumes 15%",
      instructions: "Selar a carne, cozinhar legumes, misturar e porcionar.",
    },
    {
      id: "DC-PX-03",
      name: "Peixe Funcional Pelagem",
      portions: 42,
      portionWeight: 140,
      team: "Cozinha B",
      status: "Produzindo",
      ingredients: "Peixe 60%, arroz 25%, vegetais 15%",
      instructions: "Cozinhar o peixe a vapor, retirar espinhas e misturar.",
    },
    {
      id: "DC-CO-04",
      name: "Cordeiro Hipoalergênico",
      portions: 18,
      portionWeight: 220,
      team: "Cozinha B",
      status: "Aguardando insumo",
      ingredients: "Cordeiro 70%, chuchu 15%, cenoura 15%",
      instructions:
        "Cozinhar em baixa temperatura e evitar contaminação cruzada.",
    },
  ],
  customDiets: [
    {
      id: "DP-01",
      pet: "Bobi",
      prescription:
        "Proteína de Coelho 60%, Batata Doce, Suplemento Vitamínico Renal, Sem Sódio.",
      vet: "Dr. Marcos Silva",
      portionWeight: 150,
      tutor: "Sônia Abreu",
      category: "Renal Crônico",
      status: "Preparo",
      instructions:
        "Preparar em bancada exclusiva. Conferência dupla do suplemento.",
    },
    {
      id: "DP-02",
      pet: "Gaia",
      prescription:
        "Carne de Cordeiro, Chuchu, Cenoura e Suplementação Hipoalergênica. Zero Frango.",
      vet: "Dra. Helena Rios",
      portionWeight: 220,
      tutor: "Pedro Gomes",
      category: "Hipoalergênicas",
      status: "Pronto",
      instructions: "Higienizar a bancada e usar utensílios exclusivos.",
    },
  ],
  lots: [
    {
      id: "LT-2601",
      recipeId: "DC-FR-01",
      description: "Frango Light Tradicional (Lote Semanal)",
      quantity: 120,
      date: "2026-01-26",
      responsible: "Cozinha A",
      status: "Em Produção",
    },
    {
      id: "LT-2602",
      recipeId: "DC-CR-02",
      description: "Carne & Legumes Nobres (Grade Manhã)",
      quantity: 95,
      date: "2026-01-27",
      responsible: "Cozinha A",
      status: "Aguardando",
    },
  ],
  sales: [],
  labels: {},
}

const DataContext = createContext(null)
const STORAGE_KEY = "naturapet-data-v2"
const PATHS = { clients: "/clients", dogs: "/pets" } // o resto ainda é local

// Tradução entre os nomes da API e os das telas.
const COMPANY = {
  legalName: "razaoSocial", tradeName: "nomeFantasia", cnpj: "cnpj",
  stateRegistration: "inscricaoEstadual", address: "street", number: "number",
  zip: "zipCode", district: "neighborhood", city: "city", state: "state",
  phone: "phone", whatsapp: "whatsapp", email: "email", website: "storeUrl",
}
const fromCompany = (c) =>
  Object.fromEntries(Object.entries(COMPANY).map(([ui, key]) => [ui, c[key] ?? ""]))
const toCompany = (c) =>
  Object.fromEntries(Object.entries(COMPANY).map(([ui, key]) => [key, c[ui] || null]))

const principal = (c) => c.addresses?.find((a) => a.type === "PRINCIPAL")
const fromClient = (c) => {
  const a = principal(c) ?? {}
  return {
    ...c, document: c.document ?? "", phone: c.phone ?? "", email: c.email ?? "",
    street: a.street ?? "", number: a.number ?? "", neighborhood: a.neighborhood ?? "",
    zipCode: a.zipCode ?? "", city: a.city ?? "", state: a.state ?? "",
  }
}
const toClient = (c, old) => {
  const keys = ["street", "number", "neighborhood", "zipCode", "city", "state"]
  const body = {
    type: c.type, name: c.name, active: c.active,
    document: c.document || undefined, phone: c.phone || null, email: c.email || null,
  }
  // Só regrava endereços se mudaram, preservando o de entrega.
  if (!old || keys.some((k) => c[k] !== old[k])) {
    const address = Object.fromEntries(keys.map((k) => [k, c[k]]))
    body.addresses = [
      { ...principal(c), ...address, type: "PRINCIPAL" },
      ...(c.addresses ?? []).filter((a) => a.type !== "PRINCIPAL"),
    ]
  }
  return body
}

const fromPet = (p) => {
  const birthDate = p.birthDate?.slice(0, 10) ?? ""
  const years = birthDate && Math.floor((Date.now() - new Date(birthDate)) / 31557600000)
  return {
    ...p, birthDate, tutorId: p.clientId, weight: p.weightKg,
    age: birthDate ? `${years} anos` : "—",
    plan: p.diets?.[0]?.diet?.name ?? "—", payment: "—",
  }
}
const toPet = (p, old) => ({
  ...(!old && { clientId: p.tutorId, species: "CAO" }),
  name: p.name, breed: p.breed, weightKg: p.weight, birthDate: p.birthDate || null,
})

export function DataProvider({ children }) {
  const [data, setData] = useState(() => {
    try {
      return { ...initialData, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
    } catch {
      return initialData
    }
  })
  const [notice, setNotice] = useState(null)
  const notify = (message, type = "success") => setNotice({ message, type })
  const fail = (error) => {
    notify(error.message, "error")
    return false
  }

  // Dados pessoais vêm sempre da API e nunca ficam salvos no navegador.
  useEffect(() => {
    const { company, clients, dogs, ...local } = data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(local))
  }, [data])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 3500)
    return () => clearTimeout(timer)
  }, [notice])

  const reload = async () => {
    const [clients, dogs, company, user] = await Promise.all([
      listAll("/clients"), listAll("/pets"),
      api("/company").catch(() => ({})), api("/auth/me"),
    ])
    setData((d) => ({
      ...d, clients: clients.map(fromClient), dogs: dogs.map(fromPet),
      company: fromCompany(company),
      profile: { ...d.profile, name: user.name, email: user.email, role: user.role },
    }))
  }
  useEffect(() => {
    if (sessionStorage.getItem(TOKEN)) reload().catch(fail)
  }, [])

  const updateCompany = async (company) => {
    try {
      await api("/company", "POST", toCompany(company))
      await reload()
      notify("Dados da empresa atualizados.")
    } catch (error) {
      fail(error)
    }
  }

  const saveItem = async (collection, item) => {
    const old = data[collection].find((row) => row.id === item.id)
    try {
      if (PATHS[collection]) {
        const body = (collection === "clients" ? toClient : toPet)(item, old)
        await api(PATHS[collection] + (old ? `/${item.id}` : ""), old ? "PUT" : "POST", body)
        await reload()
      } else {
        setData((d) => ({
          ...d,
          [collection]: old
            ? d[collection].map((row) => (row.id === item.id ? item : row))
            : [...d[collection], item],
        }))
      }
      notify("Registro salvo com sucesso.")
      return true
    } catch (error) {
      return fail(error)
    }
  }

  const removeItem = async (collection, id) => {
    try {
      if (PATHS[collection]) await api(`${PATHS[collection]}/${id}`, "DELETE")
      setData((d) => ({ ...d, [collection]: d[collection].filter((row) => row.id !== id) }))
      notify("Registro excluído com sucesso.")
    } catch (error) {
      fail(error)
    }
  }

  const value = useMemo(
    () => ({ data, setData, notice, notify, updateCompany, saveItem, removeItem }),
    [data, notice],
  )
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
