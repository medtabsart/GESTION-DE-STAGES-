import { useAuth } from '../contexts/AuthContext'
import { useEffect, useRef, useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { pageIcons } from './pageIcons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Inbox, Github, UserRound } from 'lucide-react'
import { userAPI } from '../services/api'

export const errorText = (error) => {
  const data = error?.response?.data
  if (data?.errors) return Object.values(data.errors).flat().join(' ')
  return data?.message || 'Une erreur est survenue.'
}

export const toDate = (value) => (value ? value.slice(0, 10) : '')

// Mutation that refreshes the given lists on success
export const useSave = (mutationFn, keys, onSuccess) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      keys.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }))
      onSuccess?.(data)
    },
  })
}

export const useUsers = (role, enabled = true) => {
  const { data } = useQuery({
    queryKey: ['users', 'options', role],
    queryFn: () => userAPI.getAll({ role, per_page: 200 }),
    enabled,
  })
  return (data?.data?.data || []).map((u) => ({ value: u.id, label: u.nom_complet }))
}

export const ErrorBox = ({ error }) =>
  error ? <div role="alert" className="bg-red-500/10 border border-red-500/40 text-red-800 dark:text-red-300 rounded-xl px-4 py-2 mb-3 text-sm">{errorText(error)}</div> : null

export const LABELS = {
  admin: 'Administrateur', encadrant: 'Encadrant', stagiaire: 'Stagiaire',
  a_venir: 'À venir', en_cours: 'En cours', termine: 'Terminé', terminee: 'Terminée', annule: 'Annulé',
  non_commencee: 'Non commencée', valide: 'Validé', en_revision: 'En révision', en_attente: 'En attente',
  demande_correction: 'Correction demandée', depose: 'Déposé',
  rapport_intermediaire: 'Rapport intermédiaire', rapport_final: 'Rapport final', autre: 'Autre',
}
export const label = (value) => LABELS[value] || value?.replaceAll('_', ' ') || '—'

const tones = {
  green: 'bg-green-500/10 text-green-800 dark:text-green-300', teal: 'bg-primary-100 text-primary-800', amber: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  red: 'bg-red-500/10 text-red-800 dark:text-red-300', gray: 'bg-slate-100 text-slate-700',
}
const toneOf = {
  terminee: 'green', termine: 'green', valide: 'green', en_cours: 'teal', a_venir: 'amber', en_attente: 'amber',
  en_revision: 'amber', demande_correction: 'amber', annule: 'red',
}
export const Badge = ({ value, tone, children }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone || toneOf[value] || 'gray']}`}>
    {children ?? label(value)}
  </span>
)

// Nom d'un stagiaire sous forme de bouton vers son profil (admin et encadrant)
export const StagiaireLink = ({ id, name, className = '' }) => {
  const { isAdmin, isEncadrant } = useAuth()
  if (!name) return '—'
  if (!id || !(isAdmin() || isEncadrant())) return name
  return (
    <Link to={`/stagiaires/${id}`} title={`Voir le profil de ${name}`} className={`inline-flex items-center gap-1.5 rounded-full border border-primary-500/40 bg-primary-500/10 px-3 py-1 text-sm font-semibold text-primary-700 hover:bg-primary-500/20 ${className}`}>
      <UserRound className="h-4 w-4 shrink-0" aria-hidden="true" />{name}
    </Link>
  )
}

export const GithubLink = ({ url }) =>
  url ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className="btn-link -ml-2">
      <Github className="h-4 w-4" aria-hidden="true" />GitHub
    </a>
  ) : null

export const PageHeader = ({ title, subtitle, children }) => {
  const Icon = pageIcons[useLocation().pathname]
  return (
    <div className="flex flex-wrap gap-3 justify-between items-end mb-6">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="h-12 w-12 shrink-0 rounded-xl border border-primary-500/40 bg-primary-500/10 text-primary-500 flex items-center justify-center">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
        )}
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto">{children}</div>}
    </div>
  )
}

export const EmptyState = ({ title, children }) => (
  <div className="flex flex-col items-center text-center gap-2 py-10 px-4">
    <Inbox className="h-10 w-10 text-primary-300" aria-hidden="true" />
    <p className="font-semibold text-ink">{title}</p>
    {children && <div className="text-sm text-slate-600">{children}</div>}
  </div>
)

export const Loading = () => (
  <div role="status" className="space-y-4 animate-pulse">
    <span className="sr-only">Chargement...</span>
    <div className="h-8 w-52 rounded-lg bg-slate-200" />
    <div className="h-28 rounded-xl bg-slate-200" />
    <div className="h-28 rounded-xl bg-slate-200" />
  </div>
)

export const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const previous = document.activeElement
    ;(ref.current.querySelector('input, select, textarea') || ref.current).focus()
    const onKey = (e) => e.key === 'Escape' && close.current()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="bg-surface rounded-xl border-b-4 border-primary-500 shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center gap-4 mb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="btn-link"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export const ConfirmDialog = ({ title, message, action = 'Supprimer', onConfirm, onClose }) => (
  <Modal title={title} onClose={onClose}>
    <p className="text-sm text-slate-700 mb-5">{message}</p>
    <div className="flex justify-end gap-2">
      <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
      <button type="button" className="btn btn-danger" onClick={() => { onConfirm(); onClose() }}>{action}</button>
    </div>
  </Modal>
)

/**
 * Modal form. fields: [{ name, label, type, options, required, showIf(values) }]
 * onSubmit receives the values; mutation gives pending and error state.
 */
export const FormModal = ({ title, fields, initial = {}, mutation, onSubmit, onClose }) => {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.type === 'file' ? null : initial[f.name] ?? ''])),
  )
  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))

  return (
    <Modal title={title} onClose={onClose}>
      <ErrorBox error={mutation.error} />
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit(values)
        }}
      >
        {fields.filter((f) => !f.showIf || f.showIf(values)).map(({ name, label, type = 'text', options, required }) => (
          <label key={name} className="label">
            {label}{required && <span className="text-red-700 dark:text-red-400"> *</span>}
            {type === 'select' ? (
              <select className="input mt-1" required={required} value={values[name]} onChange={(e) => set(name, e.target.value)}>
                <option value="">— Choisir —</option>
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : type === 'textarea' ? (
              <textarea className="input mt-1" rows="3" required={required} value={values[name]} onChange={(e) => set(name, e.target.value)} />
            ) : type === 'file' ? (
              <input className="input mt-1" type="file" required={required} onChange={(e) => set(name, e.target.files[0] || null)} />
            ) : (
              <input className="input mt-1" type={type} required={required} value={values[name]} onChange={(e) => set(name, e.target.value)} />
            )}
          </label>
        ))}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export const toFormData = (values) => {
  const form = new FormData()
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== null) form.append(key, value)
  })
  return form
}
