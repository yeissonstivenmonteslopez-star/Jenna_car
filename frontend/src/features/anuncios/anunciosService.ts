import { authHeaders, getApiUrl, handleResponse } from '@/services/apiClient'

export type Anuncio = { titulo: string; texto: string; enlace: string; imagen: string; activo: boolean }

export const previewAnuncios: Anuncio[] = [
  { titulo: 'Se busca mecánico', texto: 'En Jenna Car estamos buscando mecánico para nuestro equipo.', enlace: '', imagen: '', activo: true },
  { titulo: 'Diagnósticos para viajes', texto: 'Desde el 1 de diciembre, prepara tu vehículo para viajar con un diagnóstico preventivo en Jenna Car.', enlace: '', imagen: '/diagnostico-viajes.png', activo: true },
]

export async function getAnuncios() {
  try {
    const response = await fetch(getApiUrl('/api/anuncios'))
    return await handleResponse<{ data: Anuncio[] }>(response, 'No fue posible cargar los anuncios.')
  } catch {
    // Permite revisar el carrusel en una vista local cuando no hay backend conectado.
    return { data: previewAnuncios }
  }
}

export async function getAdminAnuncios(token?: string) {
  const response = await fetch(getApiUrl('/api/admin/anuncios'), { headers: authHeaders(token) })
  return handleResponse<{ data: Anuncio[] }>(response, 'No fue posible cargar los anuncios.')
}

export async function saveAdminAnuncios(data: Anuncio[], token?: string) {
  const response = await fetch(getApiUrl('/api/admin/anuncios'), {
    method: 'PUT', headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  })
  return handleResponse<{ data: Anuncio[] }>(response, 'No fue posible guardar los anuncios.')
}
