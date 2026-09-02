import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import TitleBar from './TitleBar'
import ToastContainer from './Toast'
import ProformaFlow from './ProformaFlow'
import { useStore } from '../store/useStore'

function GlobalSearch({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<(Design & { client_name: string })[]>([])
  const [clientsFiltered, setClientsFiltered] = useState<Client[]>([])
  const { clients } = useStore()
  const navigate = useNavigate()
  useEffect(() => {
    if (!q.trim()) { setResults([]); setClientsFiltered([]); return }
    const t = setTimeout(async () => {
      const r = await window.electronAPI.searchDesigns(q)
      setResults(r.slice(0, 6))
      setClientsFiltered(clients.filter(c => c.name.toLowerCase().includes(q.toLowerCase()) || (c.company||'').toLowerCase().includes(q.toLowerCase())).slice(0, 4))
    }, 200)
    return () => clearTimeout(t)
  }, [q, clients])
  return (
    <div className="dialog-overlay z-50" onClick={onClose}>
      <div className="dialog-panel max-w-lg w-full" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-surface-200 dark:border-surface-800">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar clientes o diseños… (Esc para cerrar)" className="input pl-10 h-10 text-sm" />
          </div>
          <p className="text-[11px] text-surface-400 mt-2">↵ para abrir · <kbd className="px-1 py-0.5 rounded bg-surface-100 dark:bg-surface-800 border text-[10px]">Ctrl+K</kbd> para abrir en cualquier parte</p>
        </div>
        <div className="max-h-[50vh] overflow-y-auto">
          {q.trim() === '' ? <p className="p-8 text-center text-sm text-surface-400">Escribe para buscar…</p> :
            (results.length === 0 && clientsFiltered.length === 0) ? <p className="p-8 text-center text-sm text-surface-400">Sin resultados para "{q}"</p> : (
            <div className="p-2 space-y-3">
              {clientsFiltered.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold tracking-widest text-surface-400 uppercase px-2 py-1">Clientes</p>
                  {clientsFiltered.map(c => (
                    <button key={c.id} onClick={() => { onClose(); navigate(`/clients/${c.id}`)}} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800 text-left">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-semibold text-xs" style={{backgroundColor: c.color}}>{c.name.charAt(0)}</div>
                      <div><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-surface-400">{c.company || c.email || ''}</p></div>
                    </button>
                  ))}
                </div>
              )}
              {results.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold tracking-widest text-surface-400 uppercase px-2 py-1">Diseños</p>
                  {results.map(d => (
                    <button key={d.id} onClick={() => { onClose(); navigate(`/clients/${d.client_id}`)}} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800 text-left">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-100 dark:bg-surface-800 shrink-0"><img src={window.electronAPI.getImageUrl(d.thumbnail_path || d.file_path)} alt="" className="w-full h-full object-contain" /></div>
                      <div className="min-w-0 flex-1"><p className="text-sm font-medium truncate">{d.title}</p><p className="text-xs text-surface-400 truncate">{d.client_name}{d.category ? ` · ${d.category}` : ''}</p></div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const { clients, loadClients } = useStore()
  const [darkMode, setDarkMode] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showProforma, setShowProforma] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => { loadClients() }, [])

  useEffect(() => {
    window.electronAPI.getSetting('darkMode').then((v: string | null) => {
      if (v === 'true') {
        setDarkMode(true)
        document.documentElement.classList.add('dark')
      }
    })
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); setShowSearch(v => !v); return }
      if (e.key === '?' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault(); setShowShortcuts((p) => !p); return
      }
      if (e.key === 'Escape') { setShowShortcuts(false); setShowSearch(false); return }
      if ((e.metaKey || e.ctrlKey) && e.key === '1') { e.preventDefault(); navigate('/') }
      if ((e.metaKey || e.ctrlKey) && e.key === '2') { e.preventDefault(); navigate('/clients') }
      if ((e.metaKey || e.ctrlKey) && e.key === '3') { e.preventDefault(); navigate('/settings') }
      if ((e.metaKey || e.ctrlKey) && e.key === '4') { e.preventDefault(); setShowProforma(true) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate])

  const toggleDarkMode = () => {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.classList.toggle('dark', next)
    window.electronAPI.setSetting('darkMode', String(next))
  }

  return (
    <div className="flex flex-col h-screen text-surface-900 dark:text-surface-100" style={{background:"var(--app-bg)"}}>
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
      <Sidebar darkMode={darkMode} onToggleDarkMode={toggleDarkMode} onOpenProforma={() => setShowProforma(true)} />
      <main className="flex-1 overflow-y-auto p-6 relative">
        <ToastContainer />
        <div key={location.pathname} className="page-enter"><Outlet /></div>

        {/* Keyboard shortcuts modal */}
        {showShortcuts && (
          <div className="dialog-overlay z-50" onClick={() => setShowShortcuts(false)}>
            <div className="dialog-panel max-w-xs" onClick={(e) => e.stopPropagation()}>
              <div className="p-6 border-b border-surface-200 dark:border-surface-800">
                <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100">Atajos de teclado</h3>
              </div>
              <div className="p-6 space-y-3">
                {[
                  { keys: 'Ctrl+1', action: 'Dashboard' },
                  { keys: 'Ctrl+2', action: 'Clientes' },
                  { keys: 'Ctrl+3', action: 'Configuración' },
                  { keys: 'Ctrl+K', action: 'Buscar' },
                  { keys: 'Ctrl+4', action: 'Proformas' },
                  { keys: 'Ctrl+?', action: 'Mostrar atajos' },
                  { keys: '← →', action: 'Navegar preview' },
                  { keys: 'Esc', action: 'Cerrar diálogos' },
                ].map((s) => (
                  <div key={s.keys} className="flex items-center justify-between">
                    <span className="text-sm text-surface-600 dark:text-surface-400">{s.action}</span>
                    <kbd className="px-2 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-xs font-mono text-surface-500 dark:text-surface-400 border border-surface-200 dark:border-surface-700">{s.keys}</kbd>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-surface-200 dark:border-surface-800 flex justify-end">
                <button onClick={() => setShowShortcuts(false)} className="btn-secondary">Cerrar</button>
              </div>
            </div>
          </div>
        )}

        {showSearch && <GlobalSearch onClose={() => setShowSearch(false)} />}

        {showProforma && (
          <ProformaFlow
            clients={clients}
            onClose={() => setShowProforma(false)}
          />
        )}
      </main>
      </div>
    </div>
  )
}
