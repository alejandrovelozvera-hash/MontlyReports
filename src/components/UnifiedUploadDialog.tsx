import { useState, useEffect, useRef } from 'react'
import { loadCategories, saveCustomCategory, deleteCustomCategory, DEFAULT_CATEGORIES } from '../utils/categories'
import { loadPlatforms, saveCustomPlatform, deleteCustomPlatform, DEFAULT_PLATFORMS } from '../utils/platforms'
import PromptDialog from './PromptDialog'
import ManageListDialog from './ManageListDialog'

interface FileItem { path: string; name: string }

interface Props {
  clientId: string
  month: number
  year: number
  onUpload: (files: { path: string; name: string; title: string; category: string; price: number; platform: string; platform_cost: number; designDate: string }[]) => Promise<void>
  onClose: () => void
}

const PRESETS = [15, 25, 50, 80]

export default function UnifiedUploadDialog({ month, year, onUpload, onClose }: Props) {
  const [categories, setCategories] = useState<string[]>([])
  const [platforms, setPlatforms] = useState<string[]>([])
  const [files, setFiles] = useState<FileItem[]>([])
  const [commonCategory, setCommonCategory] = useState('')
  const [commonPlatform, setCommonPlatform] = useState('')
  const [commonPlatformCost, setCommonPlatformCost] = useState('')
  const [commonPrice, setCommonPrice] = useState('')
  const [commonIsPautado, setCommonIsPautado] = useState(false)
  const [designDate, setDesignDate] = useState(`${year}-${String(month).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`)
  const [titles, setTitles] = useState<Record<number, string>>({})
  const [prices, setPrices] = useState<Record<number, string>>({})
  const [platformsPerFile, setPlatformsPerFile] = useState<Record<number, string>>({})
  const [platformCostsPerFile, setPlatformCostsPerFile] = useState<Record<number, string>>({})
  const [pautadoPerFile, setPautadoPerFile] = useState<Record<number, boolean>>({})
  const [uploading, setUploading] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [showPromptPlatform, setShowPromptPlatform] = useState(false)
  const [showManage, setShowManage] = useState<'categories' | 'platforms' | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { loadCategories().then(setCategories) }, [])
  useEffect(() => { loadPlatforms().then(setPlatforms) }, [])

  const handleSelectFiles = async () => {
    const paths = await window.electronAPI.selectImages()
    if (paths.length === 0) return
    const newFiles: FileItem[] = paths.map((p: string) => {
      const n = p.split('\\').pop()?.split('/').pop() || ''
      return { path: p, name: n }
    })
    const offset = files.length
    setFiles((prev) => [...prev, ...newFiles])
    setTitles((prev) => {
      const next = { ...prev }
      newFiles.forEach((f, i) => { next[offset + i] = f.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ') })
      return next
    })
  }

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx))
    const shift = (m: Record<number, any>) => {
      const n: Record<number, any> = {}
      Object.entries(m).forEach(([k, v]) => {
        const ki = Number(k)
        if (ki < idx) n[ki] = v
        else if (ki > idx) n[ki - 1] = v
      })
      return n
    }
    setTitles((p) => shift(p) as any)
    setPrices((p) => shift(p) as any)
    setPlatformsPerFile((p) => shift(p) as any)
    setPlatformCostsPerFile((p) => shift(p) as any)
    setPautadoPerFile((p) => shift(p) as any)
  }

  const isPautadoEffective = (i: number) => pautadoPerFile[i] !== undefined ? pautadoPerFile[i] : commonIsPautado
  const effectivePlatform = (i: number) => {
    if (!isPautadoEffective(i)) return ''
    return platformsPerFile[i] !== undefined && platformsPerFile[i] !== '' ? platformsPerFile[i] : commonPlatform
  }
  const parsePrice = (v: string) => {
    if (!v || v.trim() === '') return 0
    const n = parseFloat(v.replace(',', '.'))
    return isNaN(n) ? 0 : n
  }
  const effectivePrice = (i: number) => {
    const v = prices[i] !== undefined && prices[i] !== '' ? prices[i] : commonPrice
    return parsePrice(v)
  }
  const effectivePlatformCost = (i: number) => {
    if (!isPautadoEffective(i)) return 0
    const v = platformCostsPerFile[i] !== undefined && platformCostsPerFile[i] !== '' ? platformCostsPerFile[i] : commonPlatformCost
    return parsePrice(v)
  }

  const totalHonorarios = files.reduce((s, _, i) => s + effectivePrice(i), 0)
  const totalPauta = files.reduce((s, _, i) => s + effectivePlatformCost(i), 0)

  const handleUploadAll = async () => {
    if (files.length === 0) return
    setUploading(true)
    try {
      const items = files.map((f, i) => {
        const t = titles[i]?.trim() || f.name.replace(/\.[^/.]+$/, '')
        return {
          path: f.path, name: f.name, title: t,
          category: commonCategory,
          price: effectivePrice(i),
          platform: effectivePlatform(i),
          platform_cost: effectivePlatformCost(i),
          designDate,
        }
      })
      await onUpload(items)
      onClose()
    } finally { setUploading(false) }
  }

  async function handleAddCategory(name: string) {
    await saveCustomCategory(name)
    setCategories(await loadCategories())
    setCommonCategory(name)
    setShowPrompt(false)
  }
  async function handleAddPlatform(name: string) {
    await saveCustomPlatform(name)
    setPlatforms(await loadPlatforms())
    setCommonPlatform(name)
    setShowPromptPlatform(false)
  }

  const today = new Date()
  const maxDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-panel max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-surface-200 dark:border-surface-800">
          <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100">Subir diseños</h3>
          <p className="text-sm text-surface-500 mt-1">{files.length === 0 ? 'Selecciona imágenes para empezar' : `${files.length} archivo${files.length !== 1 ? 's' : ''} · Honorarios $${totalHonorarios.toFixed(2)}${totalPauta > 0 ? ` + Pauta $${totalPauta.toFixed(2)} = $${(totalHonorarios + totalPauta).toFixed(2)}` : ''}`}</p>
        </div>

        <div className="p-6 space-y-5 max-h-[62vh] overflow-y-auto">
          <button type="button" onClick={handleSelectFiles}
            className={`w-full h-24 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors ${files.length === 0 ? 'border-indigo-300 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 hover:border-indigo-400' : 'border-surface-200 dark:border-surface-700 text-surface-400 hover:border-indigo-300 hover:text-indigo-500 bg-surface-50/50 dark:bg-surface-800/20'}`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${files.length === 0 ? 'bg-indigo-600 text-white' : 'bg-surface-100 dark:bg-surface-700 text-surface-400'}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
            </div>
            <span className="text-sm font-semibold">{files.length === 0 ? 'Seleccionar imágenes' : 'Añadir más imágenes'}</span>
            <span className="text-xs opacity-60">PNG, JPG — arrastra o haz click</span>
          </button>

          <div className="rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
            <div className="px-4 py-3 bg-surface-50 dark:bg-surface-800/40 border-b border-surface-200 dark:border-surface-700 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-white dark:bg-surface-700 border border-surface-200 dark:border-surface-600 flex items-center justify-center text-surface-500">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-surface-900 dark:text-surface-100">Datos del lote</p>
                <p className="text-[11px] text-surface-400">Se aplican a todos los archivos</p>
              </div>
            </div>
            <div className="p-4 grid grid-cols-2 gap-4">
              <div>
                <label className="label">Categoría</label>
                <select value={commonCategory} onChange={(e) => {
                  if (e.target.value === '__add__') { setShowPrompt(true); return }
                  if (e.target.value === '__manage__') { setShowManage('categories'); return }
                  setCommonCategory(e.target.value)
                }} className="input">
                  <option value="">Sin categoría</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  <option value="__add__">+ Nueva…</option>
                  <option value="__manage__">⚙ Gestionar</option>
                </select>
                {showPrompt && <PromptDialog title="Nueva categoría" placeholder="Nombre de la categoría" onConfirm={handleAddCategory} onCancel={() => setShowPrompt(false)} />}
              </div>
              <div>
                <label className="label">Fecha</label>
                <input type="date" value={designDate} onChange={(e) => setDesignDate(e.target.value)} min={`${year}-01-01`} max={maxDate} className="input" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/40 overflow-hidden bg-emerald-50/40 dark:bg-emerald-950/10">
            <div className="px-4 py-3 flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6" /></svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">Honorario por diseño</p>
                  <p className="text-xs text-emerald-700/70 dark:text-emerald-300/60 leading-tight">Lo que cobras por el arte. Se suma por cada archivo.</p>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-600 text-white shrink-0">${totalHonorarios.toFixed(2)}</span>
            </div>
            <div className="px-4 pb-4 space-y-3">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-emerald-600">$</span>
                <input type="number" value={commonPrice} onChange={(e) => setCommonPrice(e.target.value)} className="input pl-7 pr-3 font-medium" placeholder="Ej: 25.00" min="0" step="0.01" />
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {PRESETS.map((v) => (
                  <button key={v} type="button" onClick={() => setCommonPrice(String(v))}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${commonPrice === String(v) ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-surface-800 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:border-emerald-300'}`}>
                    ${v}
                  </button>
                ))}
                <span className="text-[11px] text-emerald-700/50 dark:text-emerald-300/40 self-center ml-1">· aplica a todo el lote</span>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border overflow-hidden transition-colors ${commonIsPautado ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/20' : 'border-surface-200 dark:border-surface-700 bg-surface-50/60 dark:bg-surface-800/20'}`}>
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex gap-3">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${commonIsPautado ? 'bg-indigo-600 text-white' : 'bg-surface-200 dark:bg-surface-700 text-surface-400'}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></svg>
                </div>
                <div>
                  <p className={`text-sm font-semibold ${commonIsPautado ? 'text-indigo-900 dark:text-indigo-100' : 'text-surface-700 dark:text-surface-300'}`}>Pauta publicitaria</p>
                  <p className={`text-xs leading-tight ${commonIsPautado ? 'text-indigo-700/70 dark:text-indigo-300/60' : 'text-surface-400'}`}>{commonIsPautado ? 'Inversión que el cliente paga a la plataforma' : 'Opcional · solo si el diseño lleva pauta'}</p>
                </div>
              </div>
              <button type="button" onClick={() => setCommonIsPautado((v) => !v)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${commonIsPautado ? 'bg-indigo-600' : 'bg-surface-300 dark:bg-surface-600'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${commonIsPautado ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            {commonIsPautado && (
              <div className="px-4 pb-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-indigo-700 dark:text-indigo-300">Plataforma</label>
                  <select value={commonPlatform} onChange={(e) => {
                    if (e.target.value === '__add__') { setShowPromptPlatform(true); return }
                    if (e.target.value === '__manage__') { setShowManage('platforms'); return }
                    setCommonPlatform(e.target.value)
                  }} className="input border-indigo-200 dark:border-indigo-800 focus:border-indigo-500">
                    <option value="">Seleccionar…</option>
                    {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
                    <option value="__add__">+ Nueva…</option>
                    <option value="__manage__">⚙ Gestionar</option>
                  </select>
                  {showPromptPlatform && <PromptDialog title="Nueva plataforma" placeholder="Nombre de la plataforma" onConfirm={handleAddPlatform} onCancel={() => setShowPromptPlatform(false)} />}
                </div>
                <div>
                  <label className="label text-indigo-700 dark:text-indigo-300">Presupuesto de pauta</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-indigo-500">$</span>
                    <input type="number" value={commonPlatformCost} onChange={(e) => setCommonPlatformCost(e.target.value)} className="input pl-7 border-indigo-200 dark:border-indigo-800 focus:border-indigo-500" placeholder="Ej: 50.00" min="0" step="0.01" />
                  </div>
                </div>
                {totalPauta > 0 && <p className="col-span-2 text-xs text-indigo-600 dark:text-indigo-300 font-medium">Total pauta del lote: ${totalPauta.toFixed(2)} · Gran total: ${(totalHonorarios + totalPauta).toFixed(2)}</p>}
              </div>
            )}
          </div>

          {files.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold tracking-wider text-surface-400 uppercase">Archivos · {files.length}</p>
                <span className="text-xs text-surface-400">{totalHonorarios > 0 || totalPauta > 0 ? `Total lote $${(totalHonorarios + totalPauta).toFixed(2)}` : ''}</span>
              </div>
              {files.map((file, i) => {
                const pautado = isPautadoEffective(i)
                const priceVal = prices[i] ?? ''
                const platVal = platformsPerFile[i] ?? ''
                const costVal = platformCostsPerFile[i] ?? ''
                const effPrice = effectivePrice(i)
                const effCost = effectivePlatformCost(i)
                const effPlat = effectivePlatform(i)
                return (
                  <div key={i} className={`rounded-2xl border p-3 flex gap-3 transition-colors ${pautado ? 'bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-200 dark:border-indigo-800/40' : 'bg-white dark:bg-surface-800/60 border-surface-200 dark:border-surface-700'}`}>
                    <div className="w-16 h-16 rounded-xl bg-surface-100 dark:bg-surface-700 shrink-0 overflow-hidden border border-surface-200 dark:border-surface-600 flex items-center justify-center">
                      <img src={window.electronAPI.getImageUrl(file.path)} alt="" className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2.5">
                      <input type="text" value={titles[i] || ''} onChange={(e) => setTitles((p) => ({ ...p, [i]: e.target.value }))}
                        placeholder="Título del diseño"
                        className="w-full text-sm font-semibold bg-transparent border-0 border-b border-transparent hover:border-surface-200 focus:border-indigo-500 focus:outline-none px-0 py-0.5 text-surface-900 dark:text-surface-100 placeholder:text-surface-300" />
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">$</span>
                          <input type="number" value={priceVal} onChange={(e) => setPrices((p) => ({ ...p, [i]: e.target.value }))}
                            className="w-24 text-sm font-medium bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-lg px-2.5 py-1.5 text-surface-900 dark:text-surface-100 placeholder:text-surface-300 focus:border-emerald-400 focus:outline-none"
                            placeholder={commonPrice ? `$${commonPrice}` : '25.00'} min="0" step="0.01" />
                        </div>
                        {!pautado ? (
                          <button type="button" onClick={() => setPautadoPerFile((p) => ({ ...p, [i]: true }))}
                            className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-dashed border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:border-indigo-300 transition-colors">
                            + Añadir pauta
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <select value={platVal} onChange={(e) => setPlatformsPerFile((p) => ({ ...p, [i]: e.target.value }))}
                              className="text-xs font-medium bg-white dark:bg-surface-900 border border-indigo-200 dark:border-indigo-800 rounded-lg px-2 py-1.5 text-surface-700 dark:text-surface-300 focus:border-indigo-500 focus:outline-none max-w-[110px]">
                              <option value="">{commonPlatform ? `↳ ${commonPlatform}` : 'Plataforma'}</option>
                              {platforms.map((pl) => <option key={pl} value={pl}>{pl}</option>)}
                            </select>
                            <div className="relative">
                              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-500">$</span>
                              <input type="number" value={costVal} onChange={(e) => setPlatformCostsPerFile((p) => ({ ...p, [i]: e.target.value }))}
                                className="w-20 text-xs font-medium bg-white dark:bg-surface-900 border border-indigo-200 dark:border-indigo-800 rounded-lg pl-5 pr-2 py-1.5 text-surface-700 dark:text-surface-300 placeholder:text-surface-300 focus:border-indigo-500 focus:outline-none"
                                placeholder={commonPlatformCost ? `$${commonPlatformCost}` : '0.00'} min="0" step="0.01" />
                            </div>
                            <button type="button" onClick={() => {
                              setPautadoPerFile((p) => ({ ...p, [i]: false }))
                              setPlatformsPerFile((p) => { const n = { ...p }; delete n[i]; return n })
                              setPlatformCostsPerFile((p) => { const n = { ...p }; delete n[i]; return n })
                            }} className="text-[11px] text-surface-400 hover:text-red-500 px-1">quitar</button>
                          </div>
                        )}
                      </div>
                      {(effPrice > 0 || effCost > 0) && (
                        <p className="text-[11px] font-medium">
                          <span className="text-emerald-600">${effPrice.toFixed(2)}</span>
                          {effCost > 0 && <><span className="text-surface-300 mx-1">+</span><span className="text-indigo-600">{effPlat || 'Pauta'} ${effCost.toFixed(2)}</span><span className="text-surface-300 mx-1">=</span><span className="text-surface-900 dark:text-surface-100">${(effPrice + effCost).toFixed(2)}</span></>}
                          <span className="text-surface-400 font-normal ml-1">· {file.name}</span>
                        </p>
                      )}
                      {effCost === 0 && effPrice === 0 && <p className="text-[11px] text-surface-400 truncate">{file.name}</p>}
                    </div>
                    <button onClick={() => removeFile(i)} className="p-1.5 rounded-xl text-surface-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0 self-start transition-colors">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          {uploading && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900">
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-indigo-700 dark:text-indigo-300">Subiendo {files.length} archivo{files.length !== 1 ? 's' : ''}...</span>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-800/20 flex items-center justify-between gap-3">
          <div className="text-xs leading-tight">
            {files.length > 0 ? (
              <>
                <p className="font-semibold text-surface-900 dark:text-surface-100">{files.length} diseño{files.length !== 1 ? 's' : ''} · Total ${(totalHonorarios + totalPauta).toFixed(2)}</p>
                <p className="text-surface-400">Honorarios ${totalHonorarios.toFixed(2)}{totalPauta > 0 ? ` + Pauta $${totalPauta.toFixed(2)}` : ''}</p>
              </>
            ) : <p className="text-surface-400">Selecciona archivos para continuar</p>}
          </div>
          <div className="flex gap-2 shrink-0">
            <button onClick={onClose} className="btn-secondary" disabled={uploading}>Cancelar</button>
            <button onClick={handleUploadAll} disabled={files.length === 0 || uploading} className="btn-primary">
              {uploading ? 'Subiendo...' : `Subir ${files.length > 0 ? `· $${(totalHonorarios + totalPauta).toFixed(2)}` : ''}`}
            </button>
          </div>
        </div>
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
