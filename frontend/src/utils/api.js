// Cliente HTTP único: envia o token e trata sessão expirada.
const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api"
export const TOKEN = "naturapet-token" // sessionStorage: some ao fechar a aba

export function logout() {
  sessionStorage.clear()
  window.location.assign("/login")
}

export async function api(path, method = "GET", body) {
  const token = sessionStorage.getItem(TOKEN)
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })
  if (res.status === 401 && token) logout()
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    const field = data?.details?.[0]?.path?.join(".")
    throw new Error([data?.error ?? "Falha na requisição", field].filter(Boolean).join(": "))
  }
  return data
}

/** Busca todas as páginas (a API entrega até 100 por vez). */
export async function listAll(path) {
  const items = []
  for (let page = 1, pages = 1; page <= pages; page++) {
    const result = await api(`${path}?limit=100&page=${page}`)
    items.push(...result.items)
    pages = result.pagination.pages
  }
  return items
}
