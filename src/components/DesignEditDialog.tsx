import { useState, useEffect } from 'react'
import { loadCategories, saveCustomCategory, deleteCustomCategory, DEFAULT_CATEGORIES } from '../utils/categories'
import { loadPlatforms, saveCustomPlatform, deleteCustomPlatform, DEFAULT_PLATFORMS } from '../utils/platforms'
import PromptDialog from './PromptDialog'
import ManageListDialog from './ManageListDialog'

interface Props {
  design: Design
  onSave: (designId: string, data: { title: string; description: string; category: string; notes: string; price: number; platform: string; platform_cost: number; design_date: string }) => Promise<void>
  onClose: () => void
}

export default function DesignEditDialog({ design, onSave, onClose }: Props) {
  const [categories, setCategories] = useState<string[]>([])
  const [platforms, setPlatforms] = useState<string[]>([])
  const [title, setTitle] = useState(design.title)
  const [description, setDescription] = useState(design.description || '')
  const [category, setCategory] = useState(design.category || '')
  const [platform, setPlatform] = useState(design.platform || '')
  const [platformCost, setPlatformCost] = useState(String(design.platform_cost || ''))
  const [isPautado, setIsPautado] = useState(!!design.platform || !!(design.platform_cost && design.platform_cost > 0))
  const [notes, setNotes] = useState(design.notes || '')
  const [price, setPrice] = useState(String(design.price || ''))
  const [date, setDate] = useState(() => {
    const d = new Date(design.design_date)
    return d.toISOString().split('T')[0]
  })
  const [saving, setSaving] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [showPromptPlatform, setShowPromptPlatform] = useState(false)
  const [showManage, setShowManage] = useState<'categories' | 'platforms' | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [newImagePath, setNewImagePath] = useState<string | null>(null)
  const [replacing, setReplacing] = useState(false)

  useEffect(() => { loadCategories().then(setCategories) }, [])
  useEffect(() => { loadPlatforms().then(setPlatforms) }, [])
  useEffect(() => { window.electronAPI.getTags(design.id).then(setTags) }, [design.id])

  async function addTag() {
    const t = tagInput.trim().toLowerCase()
    if (!t || tags.includes(t)) return
    const newTags = [...tags, t]
    setTags(newTags)
    await window.electronAPI.setTags(design.id, newTags)
    setTagInput('')
  }
  async function removeTag(tag: string) {
    const newTags = tags.filter(t => t !== tag)
    setTags(newTags)
    await window.electronAPI.setTags(design.id, newTags)
  }
  async function handleAddCategory(name: string) {
    await saveCustomCategory(name)
    setCategories(await loadCategories())
    setCategory(name)
    setShowPrompt(false)
  }
  async function handleAddPlatform(name: string) {
    await saveCustomPlatform(name)
    setPlatforms(await loadPlatforms())
    setPlatform(name)
    setShowPromptPlatform(false)
  }
  const handleSelectImage = async () => {
    const filePath = await window.electronAPI.selectImage()
    if (filePath) setNewImagePath(filePath)
  }
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    try {
      if (newImagePath) {
        setReplacing(true)
        await window.electronAPI.replaceDesignImage(design.id, newImagePath)
        setReplacing(false)
      }
      await onSave(design.id, {
        title: title.trim(), description: description.trim(), category, notes: notes.trim(),
        price: price ? parseFloat(price) : 0,
        platform: isPautado ? platform : '',
        platform_cost: isPautado && platformCost ? parseFloat(platformCost) : 0,
        design_date: date
      })
      onClose()
    } finally { setSaving(false) }
  }

  const priceNum = price ? parseFloat(price) : 0
  const costNum = isPautado && platformCost ? parseFloat(platformCost) : 0
  const total = priceNum + costNum

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-panel max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-surface-200 dark:border-surface-800">
          <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100">Editar diseño</h3>
          <p className="text-xs text-surface-400 mt-1">{total > 0 ? `Total $${total.toFixed(2)} · Honorario $${priceNum.toFixed(2)}${costNum > 0 ? ` + Pauta $${costNum.toFixed(2)}` : ''}` : 'Actualiza los datos del diseño'}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          <div className="flex gap-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-100 dark:bg-surface-800 shrink-0 relative border border-surface-200 dark:border-surface-700">
              <img src={window.electronAPI.getImageUrl(newImagePath || design.thumbnail_path || design.file_path)} alt="" className="w-full h-full object-contain bg-surface-100" />
              {replacing && <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /></div>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">{design.file_name}</p>
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={handleSelectImage} className="btn-ghost text-xs px-2.5 py-1 rounded-lg">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
                  Cambiar imagen
                </button>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                  className="text-xs text-surface-500 bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-lg px-2 py-1 cursor-pointer hover:border-indigo-300 transition-colors" />
              </div>
              {newImagePath && <p className="text-[11px] text-emerald-600 mt-1.5 font-medium">Nueva imagen seleccionada</p>}
            </div>
          </div>

          <div>
            <label className="label">Título *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="input" autoFocus required />
          </div>

          <div>
            <label className="label">Categoría</label>
            <select value={category} onChange={(e) => {
              if (e.target.value === '__add__') { setShowPrompt(true); return }
              if (e.target.value === '__manage__') { setShowManage('categories'); return }
              setCategory(e.target.value)
            }} className="input">
              <option value="">Sin categoría</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              <option value="__add__">+ Añadir categoría…</option>
              <option value="__manage__">⚙ Gestionar categorías</option>
            </select>
            {showPrompt && <PromptDialog title="Nueva categoría" placeholder="Nombre de la categoría" onConfirm={handleAddCategory} onCancel={() => setShowPrompt(false)} />}
          </div>

          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/40 overflow-hidden bg-emerald-50/40 dark:bg-emerald-950/10">
            <div className="px-4 py-3 flex items-center justify-between">
              <div className="flex gap-2.5 items-center">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6" /></svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">Honorario</p>
                  <p className="text-[11px] text-emerald-700/60 dark:text-emerald-300/50">Lo que cobras por el arte</p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-600 text-white">${priceNum.toFixed(2)}</span>
            </div>
            <div className="px-4 pb-4">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-emerald-600">$</span>
                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="input pl-7 font-medium" placeholder="Ej: 25.00" min="0" step="0.01" />
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border overflow-hidden transition-colors ${isPautado ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/20' : 'border-surface-200 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-800/20'}`}>
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex gap-2.5 items-center">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${isPautado ? 'bg-indigo-600 text-white' : 'bg-surface-200 dark:bg-surface-700 text-surface-400'}`}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></svg>
                </div>
                <div>
                  <p className={`text-sm font-semibold ${isPautado ? 'text-indigo-900 dark:text-indigo-100' : 'text-surface-700 dark:text-surface-300'}`}>Pauta publicitaria</p>
                  <p className={`text-[11px] ${isPautado ? 'text-indigo-700/60 dark:text-indigo-300/50' : 'text-surface-400'}`}>{isPautado ? 'Inversión en plataforma' : 'Opcional · actívalo si lleva pauta'}</p>
                </div>
              </div>
              <button type="button" onClick={() => {
                const next = !isPautado
                setIsPautado(next)
                if (!next) { setPlatform(''); setPlatformCost('') }
              }}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${isPautado ? 'bg-indigo-600' : 'bg-surface-300 dark:bg-surface-600'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isPautado ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            {isPautado && (
              <div className="px-4 pb-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-indigo-700 dark:text-indigo-300">Plataforma</label>
                  <select value={platform} onChange={(e) => {
                    if (e.target.value === '__add__') { setShowPromptPlatform(true); return }
                    if (e.target.value === '__manage__') { setShowManage('platforms'); return }
                    setPlatform(e.target.value)
                  }} className="input border-indigo-200 dark:border-indigo-800 focus:border-indigo-500">
                    <option value="">Seleccionar…</option>
                    {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
                    <option value="__add__">+ Añadir…</option>
                    <option value="__manage__">⚙ Gestionar</option>
                  </select>
                  {showPromptPlatform && <PromptDialog title="Nueva plataforma" placeholder="Nombre de la plataforma" onConfirm={handleAddPlatform} onCancel={() => setShowPromptPlatform(false)} />}
                </div>
                <div>
                  <label className="label text-indigo-700 dark:text-indigo-300">Presupuesto</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-indigo-500">$</span>
                    <input type="number" value={platformCost} onChange={(e) => setPlatformCost(e.target.value)} className="input pl-7 border-indigo-200 dark:border-indigo-800 focus:border-indigo-500" placeholder="Ej: 50.00" min="0" step="0.01" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {total > 0 && (
            <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-surface-900 dark:bg-white text-white dark:text-surface-900">
              <span className="text-xs font-medium opacity-70">Total del diseño</span>
              <span className="text-sm font-bold">${priceNum.toFixed(2)}{costNum > 0 ? <span className="opacity-60 font-medium"> + ${costNum.toFixed(2)} pauta</span> : null} = ${total.toFixed(2)}</span>
            </div>
          )}

          <div>
            <label className="label">Descripción</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input min-h-[60px] resize-none" placeholder="Opcional · visible en el PDF" />
          </div>
          <div>
            <label className="label">Notas internas</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="input min-h-[60px] resize-none text-xs" placeholder="Solo visibles aquí, no en el PDF..." />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-700 dark:text-indigo-300">
                #{t}
                <button type="button" onClick={() => removeTag(t)} className="hover:text-red-500">×</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }} className="input flex-1 text-sm" placeholder="Añadir tag + Enter" />
            <button type="button" onClick={addTag} className="btn-secondary text-sm">Añadir</button>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
            <button type="submit" disabled={!title.trim() || saving} className="btn-primary">
              {saving ? 'Guardando...' : `Guardar · $${total.toFixed(2)}`}
            </button>
          </div>
        </form>
      </div>
      {showManage === 'categories' && (
        <ManageListDialog title="Gestionar categorías" items={categories} defaults={DEFAULT_CATEGORIES}
          onAdd={saveCustomCategory} onDelete={deleteCustomCategory}
          onClose={() => { setShowManage(null); loadCategories().then(setCategories) }} />
      )}
      {showManage === 'platforms' && (
        <ManageListDialog title="Gestionar plataformas" items={platforms} defaults={DEFAULT_PLATFORMS}
          onAdd={saveCustomPlatform} onDelete={deleteCustomPlatform}
          onClose={() => { setShowManage(null); loadPlatforms().then(setPlatforms) }} />
      )}
    </div>
  )
}
