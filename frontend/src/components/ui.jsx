import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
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
  error ? <div className="bg-red-50 text-red-700 rounded-lg px-4 py-2 mb-3 text-sm">{errorText(error)}</div> : null

/**
 * Modal form. fields: [{ name, label, type, options, required }]
 * onSubmit receives the values; mutation gives pending and error state.
 */
export const FormModal = ({ title, fields, initial = {}, mutation, onSubmit, onClose }) => {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.type === 'file' ? null : initial[f.name] ?? ''])),
  )
  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        <ErrorBox error={mutation.error} />
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit(values)
          }}
        >
          {fields.map(({ name, label, type = 'text', options, required }) => (
            <label key={name} className="block text-sm font-medium text-gray-700">
              {label}{required && ' *'}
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
          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export const toFormData = (values) => {
  const form = new FormData()
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== null) form.append(key, value)
  })
  return form
}
