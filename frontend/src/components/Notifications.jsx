import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { notificationAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const supported = typeof window !== 'undefined' && 'Notification' in window

const Notifications = () => {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [permission, setPermission] = useState(supported ? window.Notification.permission : 'denied')
  const known = useRef(null)
  const box = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const queryClient = useQueryClient()

  const { data } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => (await notificationAPI.getAll()).data.data,
    refetchInterval: 15000,
    refetchIntervalInBackground: true,
  })
  const items = data || []
  const unread = items.filter((n) => !n.lue_le)

  // alerte du système (PC ou téléphone) pour les nouvelles notifications
  useEffect(() => {
    if (!data) return
    if (known.current && permission === 'granted') {
      data.filter((n) => !n.lue_le && !known.current.has(n.id)).forEach((n) => {
        try {
          new window.Notification(n.donnees.titre, { body: n.donnees.message, tag: `annonce-${n.id}` })
        } catch {
          // certains navigateurs mobiles refusent ce constructeur
        }
      })
    }
    known.current = new Set(data.map((n) => n.id))
  }, [data, permission])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (e.key === 'Escape' || (e.type === 'mousedown' && !box.current.contains(e.target))) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notifications'] })

  const openOne = async (n) => {
    setOpen(false)
    if (!n.lue_le) await notificationAPI.markAsRead(n.id)
    refresh()
    navigate(`/messages?c=${n.donnees.conversation_id}`)
  }

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Notifications (${unread.length} non lues)`} className="relative p-2 text-white rounded-full hover:bg-white/10">
        <Bell className="h-5 w-5" />
        {unread.length > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[1.1rem] rounded-full bg-red-600 px-1 text-[0.7rem] font-semibold">{unread.length}</span>}
      </button>

      {open && (
        <div className="fixed sm:absolute inset-x-2 sm:inset-x-auto top-[4.5rem] sm:top-full sm:right-0 sm:mt-2 sm:w-80 z-40 bg-surface text-slate-800 rounded-xl border border-slate-200 shadow-xl">
          <div className="flex justify-between items-center px-4 py-2 border-b">
            <span className="font-semibold text-ink">Notifications</span>
            {unread.length > 0 && <button type="button" className="btn-link" onClick={async () => { await notificationAPI.markAllAsRead(); refresh() }}>Tout lire</button>}
          </div>
          <ul className="max-h-80 overflow-y-auto divide-y">
            {items.length === 0 && <li className="px-4 py-6 text-sm text-center text-slate-500">Aucune notification</li>}
            {items.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => openOne(n)} className={`w-full text-left px-4 py-3 text-sm hover:bg-slate-50 ${n.lue_le ? '' : 'bg-primary-50'}`}>
                  <span className="block font-medium text-ink">{n.donnees.titre}</span>
                  <span className="block line-clamp-2">{n.donnees.message}</span>
                  <span className="block text-xs text-slate-500">{new Date(n.created_at).toLocaleString('fr-FR')}</span>
                </button>
              </li>
            ))}
          </ul>
          {permission === 'default' && (
            <button type="button" className="btn-link w-full justify-center border-t" onClick={async () => setPermission(await window.Notification.requestPermission())}>
              Activer les alertes sur cet appareil
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Notifications
