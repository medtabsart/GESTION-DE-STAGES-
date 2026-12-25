import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { FormModal, ErrorBox, useSave } from '../components/ui'

const Users = () => {
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const queryClient = useQueryClient()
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
      queryClient.invalidateQueries(['users'])
    },
  })

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, actif }) => userAPI.updateStatus(id, actif),
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
    },
  })

  if (!isAdmin()) {
    return <div>Accès non autorisé</div>
  }

  if (isLoading) return <div>Chargement...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h1>
        <button className="btn btn-primary flex items-center" onClick={() => open({})}>
          <Plus className="h-4 w-4 mr-2" />
          Nouvel utilisateur
        </button>
      </div>

      <ErrorBox error={deleteMutation.error || toggleStatusMutation.error} />

      {editing && (
        <FormModal
          title={editing.id ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
          initial={editing}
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
            { name: 'etablissement', label: 'Établissement (stagiaire)' },
            { name: 'filiere', label: 'Filière (stagiaire)' },
            { name: 'fonction', label: 'Fonction (encadrant)' },
            { name: 'service', label: 'Service (encadrant)' },
          ]}
        />
      )}

      <div className="card mb-6">
        <div className="flex space-x-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Rechercher..."
              className="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input w-48"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">Tous les rôles</option>
            <option value="admin">Administrateur</option>
            <option value="encadrant">Encadrant</option>
            <option value="stagiaire">Stagiaire</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nom
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rôle
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users?.data?.data?.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {user.prenom} {user.nom}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-500">{user.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      user.actif
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {user.actif ? 'Actif' : 'Inactif'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button className="text-indigo-600 hover:text-indigo-900 mr-3" onClick={() => open(user)} aria-label="Modifier">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => toggleStatusMutation.mutate({ id: user.id, actif: !user.actif })}
                    className="text-yellow-600 hover:text-yellow-900 mr-3"
                  >
                    {user.actif ? 'Désactiver' : 'Activer'}
                  </button>
                  <button
                    onClick={() => window.confirm(`Supprimer ${user.nom_complet} ?`) && deleteMutation.mutate(user.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Users
