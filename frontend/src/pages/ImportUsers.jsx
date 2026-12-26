import { useState } from 'react'
import { Upload } from 'lucide-react'
import { userAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { ErrorBox, PageHeader, useSave, toFormData } from '../components/ui'

const ImportUsers = () => {
  const { isAdmin, isEncadrant } = useAuth()
  const [file, setFile] = useState(null)
  const save = useSave(
    (values) => userAPI.import(toFormData(values)),
    ['users', 'dashboard'],
  )
  const errors = save.error?.response?.data?.errors?.fichier

  if (!isAdmin() && !isEncadrant()) {
    return <div>Accès non autorisé</div>
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    save.mutate({ fichier: file })
  }

  return (
    <div>
      <PageHeader title="Importer des comptes" subtitle="Créez plusieurs utilisateurs à partir d'un fichier Excel" />

      <div className="card max-w-2xl space-y-4">
        <div className="text-sm text-slate-700 space-y-2">
          <p>Fichier <strong>.xlsx</strong>, première feuille, avec exactement ces trois colonnes :</p>
          <table className="w-full text-left border border-slate-200">
            <thead className="bg-slate-100">
              <tr><th className="px-3 py-1">Email</th><th className="px-3 py-1">Password</th><th className="px-3 py-1">Role</th></tr>
            </thead>
            <tbody>
              <tr><td className="px-3 py-1">user1@gmail.com</td><td className="px-3 py-1">Password123</td><td className="px-3 py-1">Stagiaire</td></tr>
            </tbody>
          </table>
          <p>
            Le mot de passe (8 caractères min.) doit être identique sur toutes les lignes.
            Rôles possibles : Stagiaire, Encadrant{isAdmin() && ', Admin'}.
          </p>
        </div>

        {save.isSuccess && (
          <p role="status" className="rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm px-4 py-2">{save.data.data.message}</p>
        )}

        {errors ? (
          <div role="alert" className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-2 text-sm">
            <p className="font-semibold">Aucun compte n&apos;a été créé :</p>
            <ul className="list-disc pl-5 max-h-60 overflow-y-auto">
              {errors.map((message) => <li key={message}>{message}</li>)}
            </ul>
          </div>
        ) : (
          <ErrorBox error={save.error} />
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="label">
            Fichier Excel
            <input
              type="file"
              accept=".xlsx"
              required
              className="input mt-1"
              onChange={(e) => {
                save.reset()
                setFile(e.target.files[0] || null)
              }}
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={save.isPending}>
            <Upload className="h-4 w-4" />
            {save.isPending ? 'Importation...' : 'Importer'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ImportUsers
