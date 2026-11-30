import { useEffect, useState } from 'react'
import { Megaphone, Plus, Save, Trash2 } from 'lucide-react'
import { getAdminAnuncios, saveAdminAnuncios, type Anuncio } from '../anunciosService'

const blank = (): Anuncio => ({ titulo: '', texto: '', enlace: '', imagen: '', activo: true })

export default function AdminAnunciosPage() {
  const [items, setItems] = useState<Anuncio[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    getAdminAnuncios().then(({ data }) => setItems(data)).catch((error: unknown) => {
      setMessage(error instanceof Error ? error.message : 'No fue posible cargar los anuncios.')
    }).finally(() => setLoading(false))
  }, [])

  function update(index: number, patch: Partial<Anuncio>) {
    setItems((current) => current.map((item, i) => i === index ? { ...item, ...patch } : item))
  }

  async function save() {
    setSaving(true); setMessage('')
    try {
      const { data } = await saveAdminAnuncios(items)
      setItems(data); setMessage('Anuncios guardados. Ya aparecen en la página principal.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible guardar los anuncios.')
    } finally { setSaving(false) }
  }

  return <main className="min-h-screen bg-[#f5f5f5] p-5 text-[#171717] sm:p-8 lg:p-10">
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 flex items-start gap-4">
        <div className="rounded-lg bg-red-50 p-3 text-red-700"><Megaphone size={22} /></div>
        <div><p className="text-xs font-semibold uppercase tracking-[.14em] text-red-700">Contenido del sitio</p><h1 className="mt-1 text-3xl font-semibold">Anuncios de portada</h1><p className="mt-2 max-w-2xl text-sm text-neutral-600">Gestiona los avisos que aparecen en una franja compacta debajo de la imagen principal. Puedes dejar hasta cinco listos y activar solo los que quieras mostrar.</p></div>
      </div>
      {loading ? <p className="py-12 text-center text-sm text-neutral-500">Cargando anuncios…</p> : <div className="space-y-4">
        {items.map((item, index) => <section key={index} className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-semibold">Anuncio {index + 1}</h2><button type="button" onClick={() => setItems((current) => current.filter((_, i) => i !== index))} className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs text-neutral-500 hover:bg-red-50 hover:text-red-700"><Trash2 size={15} />Eliminar</button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-medium text-neutral-600">Título <input maxLength={70} value={item.titulo} onChange={(e) => update(index, { titulo: e.target.value })} placeholder="Ej. Beneficio de temporada" className="rounded-md border border-neutral-200 px-3 py-2.5 text-sm text-neutral-900" /><span className="text-right text-[11px] font-normal">{item.titulo.length}/70</span></label>
            <label className="grid gap-1.5 text-xs font-medium text-neutral-600">Mensaje <input maxLength={180} value={item.texto} onChange={(e) => update(index, { texto: e.target.value })} placeholder="Escribe un aviso breve para tus clientes" className="rounded-md border border-neutral-200 px-3 py-2.5 text-sm text-neutral-900" /><span className="text-right text-[11px] font-normal">{item.texto.length}/180</span></label>
            <label className="grid gap-1.5 text-xs font-medium text-neutral-600 sm:col-span-2">Enlace opcional <input maxLength={300} value={item.enlace} onChange={(e) => update(index, { enlace: e.target.value })} placeholder="/citas o https://…" className="rounded-md border border-neutral-200 px-3 py-2.5 text-sm text-neutral-900" /></label>
            <label className="grid gap-1.5 text-xs font-medium text-neutral-600 sm:col-span-2">Foto pequeña opcional <input maxLength={300} value={item.imagen || ''} onChange={(e) => update(index, { imagen: e.target.value })} placeholder="/foto-anuncio.jpg o https://…" className="rounded-md border border-neutral-200 px-3 py-2.5 text-sm text-neutral-900" /></label>
          </div>
          <label className="mt-4 inline-flex items-center gap-2 text-sm text-neutral-700"><input type="checkbox" checked={item.activo} onChange={(e) => update(index, { activo: e.target.checked })} className="accent-red-700" />Visible en la portada</label>
        </section>)}
        {items.length === 0 && <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">Aún no hay anuncios. Añade uno para mostrarlo en la portada.</div>}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button type="button" disabled={items.length >= 5} onClick={() => setItems((current) => [...current, blank()])} className="inline-flex items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 disabled:opacity-50"><Plus size={16} />Añadir anuncio</button>
          <button type="button" disabled={saving || loading} onClick={save} className="inline-flex items-center gap-2 rounded-md bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"><Save size={16} />{saving ? 'Guardando…' : 'Guardar cambios'}</button>
        </div>
      </div>}
      {message && <p role="status" className="mt-5 rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-700">{message}</p>}
    </div>
  </main>
}
