import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { profileAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { ErrorBox, PageHeader, label } from '../components/ui'

const Profile = () => {
  const { user, updateProfile } = useAuth()
  const [formData, setFormData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    telephone: user?.telephone || '',
    etablissement: user?.etablissement || '',
    filiere: user?.filiere || '',
    fonction: user?.fonction || '',
    service: user?.service || '',
    ...(user?.role === 'stagiaire' && { github_url: user?.github_url || '' }),
  })

  // updateProfile envoie la requête et met à jour l'utilisateur connecté
  const mutation = useMutation({ mutationFn: updateProfile })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(formData)
  }

  return (
    <div>
      <PageHeader title="Mon profil" subtitle={label(user?.role)} />

      <div className="card max-w-2xl">
        <ErrorBox error={mutation.error} />
        {mutation.isSuccess && <p role="status" className="mb-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm px-4 py-2">Profil mis à jour avec succès.</p>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label mb-1">
                Nom
              </label>
              <input
                type="text"
                className="input"
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              />
            </div>
            <div>
              <label className="label mb-1">
                Prénom
              </label>
              <input
                type="text"
                className="input"
                value={formData.prenom}
                onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label mb-1">
              Email
            </label>
            <input
              type="email"
              className="input"
              value={user?.email}
              disabled
            />
          </div>

          <div>
            <label className="label mb-1">
              Téléphone
            </label>
            <input
              type="text"
              className="input"
              value={formData.telephone}
              onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
            />
          </div>

          {user?.role === 'stagiaire' && (
            <label className="label">
              Lien GitHub
              <input type="url" placeholder="https://github.com/votre-nom" className="input mt-1" value={formData.github_url} onChange={(e) => setFormData({ ...formData, github_url: e.target.value })} />
              <span className="block mt-1 text-xs font-normal text-slate-500">Visible par votre encadrant et l'administration.</span>
            </label>
          )}

          {user?.role === 'stagiaire' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label mb-1">
                  Établissement
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.etablissement}
                  onChange={(e) => setFormData({ ...formData, etablissement: e.target.value })}
                />
              </div>
              <div>
                <label className="label mb-1">
                  Filière
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.filiere}
                  onChange={(e) => setFormData({ ...formData, filiere: e.target.value })}
                />
              </div>
            </div>
          )}

          {user?.role === 'encadrant' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label mb-1">
                  Fonction
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.fonction}
                  onChange={(e) => setFormData({ ...formData, fonction: e.target.value })}
                />
              </div>
              <div>
                <label className="label mb-1">
                  Service
                </label>
                <input
                  type="text"
                  className="input"
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="btn btn-primary"
            >
              {mutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>

      <PasswordCard />
    </div>
  )
}

// Le serveur ferme toutes les sessions après un changement de mot de passe
const PasswordCard = () => {
  const [values, setValues] = useState({ current_password: '', password: '', password_confirmation: '' })
  const change = useMutation({
    mutationFn: profileAPI.updatePassword,
    onSuccess: () => {
      localStorage.removeItem('token')
      window.location.assign('/login?mdp=ok')
    },
  })
  const fields = [
    ['current_password', 'Mot de passe actuel', 'current-password'],
    ['password', 'Nouveau mot de passe (8 caractères min.)', 'new-password'],
    ['password_confirmation', 'Confirmer le nouveau mot de passe', 'new-password'],
  ]

  return (
    <form className="card max-w-2xl mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); change.mutate(values) }}>
      <h2 className="font-semibold">Changer le mot de passe</h2>
      <ErrorBox error={change.error} />
      {fields.map(([name, text, autoComplete]) => (
        <label key={name} className="label">
          {text}
          <input type="password" required minLength={name === 'current_password' ? undefined : 8} autoComplete={autoComplete} className="input mt-1" value={values[name]} onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
        </label>
      ))}
      <button type="submit" className="btn btn-primary" disabled={change.isPending}>{change.isPending ? 'Modification...' : 'Modifier le mot de passe'}</button>
    </form>
  )
}

export default Profile
