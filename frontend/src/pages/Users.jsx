import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import ImportUsers from '../components/ImportUsers'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { FormModal, ErrorBox, useSave, PageHeader, Badge, EmptyState, Loading, ConfirmDialog, GithubLink, StagiaireLink } from '../components/ui'

const Users = () => {
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const queryClient = useQueryClient()
  const [removing, setRemoving] = useState(null)
  const [editing, setEditing] = useState(null) // null: closed, {}: new, user: edit
  const save = useSave(
    (values) => (editing.id ? userAPI.update(editing.id, values) : userAPI.create(values)),
    ['users', 'dashboard'],
    () => setEditing(null),
  )
  const open = (user) => {
    save.reset()
    setEditing(user)
  }

  const { data: users, isLoading } = useQuery({
    queryKey: ['users', { search, role: roleFilter }],
    queryFn: () => userAPI.getAll({ search, role: roleFilter, per_page: 200 }),
    enabled: isAdmin(),
  })

  const deleteMutation = useMutation({
    mutationFn: userAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, actif }) => userAPI.updateStatus(id, actif),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  if (!isAdmin()) {
    return <div>Accès non autorisé</div>
  }

  if (isLoading && !search && !roleFilter) return <Loading />

  return (
    <div>
      <PageHeader title="Utilisateurs" subtitle="Administrateurs, encadrants et stagiaires">
        <ImportUsers />
        <button className="btn btn-primary" onClick={() => open({})}>
          <Plus className="h-4 w-4" />
          Nouvel utilisateur
        </button>
      </PageHeader>

      <ErrorBox error={deleteMutation.error || toggleStatusMutation.error} />

      {editing && (
        <FormModal
          title={editing.id ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
          initial={{ ...editing, filieres_encadrees: editing.filieres?.map((f) => f.filiere).join(', ') }}
          mutation={save}
          onSubmit={(values) => save.mutate(values)}
          onClose={() => setEditing(null)}
          fields={[
            { name: 'prenom', label: 'Prénom', required: true },
            { name: 'nom', label: 'Nom', required: true },
            { name: 'email', label: 'Email', type: 'email', required: true },
            ...(editing.id ? [] : [{ name: 'password', label: 'Mot de passe (8 caractères min.)', type: 'password', required: true }]),
            { name: 'role', label: 'Rôle', type: 'select', required: true, options: [
              { value: 'admin', label: 'Administrateur' },
              { value: 'encadrant', label: 'Encadrant' },
              { value: 'stagiaire', label: 'Stagiaire' },
            ] },
            { name: 'telephone', label: 'Téléphone' },
            { name: 'etablissement', label: 'Établissement', showIf: (v) => v.role === 'stagiaire' },
            { name: 'filiere', label: 'Filière (ex : DEVOWFS202)', showIf: (v) => v.role === 'stagiaire' },
            { name: 'filieres_encadrees', label: 'Filières encadrées, séparées par des virgules (ex : DEVOWFS201, DEVOWFS202)', showIf: (v) => v.role === 'encadrant' },
            { name: 'fonction', label: 'Fonction', showIf: (v) => v.role === 'encadrant' },
            { name: 'service', label: 'Service', showIf: (v) => v.role === 'encadrant' },
          ]}
        />
      )}

      {removing && (
        <ConfirmDialog
          title="Supprimer l'utilisateur"
          message={`Supprimer ${removing.nom_complet} ? Cette action est définitive.`}
          onConfirm={() => deleteMutation.mutate(removing.id)}
          onClose={() => setRemoving(null)}
        />
      )}

      <div className="card mb-5 flex flex-col sm:flex-row gap-3">
        <label className="flex-1 label">
          Rechercher
          <input type="search" placeholder="Nom ou e-mail" className="input mt-1" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="label sm:w-56">
          Rôle
          <select className="input mt-1" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">Tous les rôles</option>
            <option value="admin">Administrateur</option>
            <option value="encadrant">Encadrant</option>
            <option value="stagiaire">Stagiaire</option>
          </select>
        </label>
      </div>

      <div className="card !p-0 overflow-hidden">
        {users?.data?.data?.length === 0 ? (
          <EmptyState title="Aucun utilisateur trouvé">Modifiez la recherche ou le filtre.</EmptyState>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Nom</th><th>Rôle</th><th>Statut</th><th className="!text-right">Actions</th></tr>
            </thead>
            <tbody>
              {users?.data?.data?.map((user) => (
                <tr key={user.id}>
                  <td data-label="Nom">
                    <span>
                      <span className="block font-medium text-ink">
                        {user.role === 'stagiaire' ? <StagiaireLink id={user.id} name={user.nom_complet} /> : user.nom_complet}
                      </span>
                      <span className="block text-slate-500 break-all">{user.email}</span>
                      <GithubLink url={user.github_url} />
                    </span>
                  </td>
                  <td data-label="Rôle">
                    <span>
                      <Badge value={user.role} />
                      {(user.role === 'stagiaire' ? user.filiere : user.filieres?.map((f) => f.filiere).join(', ')) && (
                        <span className="block mt-1 text-xs text-slate-500">{user.role === 'stagiaire' ? user.filiere : user.filieres.map((f) => f.filiere).join(', ')}</span>
                      )}
                    </span>
                  </td>
                  <td data-label="Statut"><Badge tone={user.actif ? 'green' : 'red'}>{user.actif ? 'Actif' : 'Inactif'}</Badge></td>
                  <td data-label="Actions">
                    <div className="flex flex-wrap justify-end gap-1">
                      <button className="btn-link" onClick={() => open(user)}><Edit className="h-4 w-4" />Modifier</button>
                      <button className="btn-link" onClick={() => toggleStatusMutation.mutate({ id: user.id, actif: !user.actif })}>
                        {user.actif ? 'Désactiver' : 'Activer'}
                      </button>
                      <button className="btn-link btn-link-danger" onClick={() => setRemoving(user)}><Trash2 className="h-4 w-4" />Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default Users
