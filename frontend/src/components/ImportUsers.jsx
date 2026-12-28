import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readSheet } from 'read-excel-file/browser'
import { Download, FileSpreadsheet } from 'lucide-react'
import { userAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { ErrorBox, Modal, label } from './ui'

const COLUMNS = ['prenom', 'nom', 'email', 'role', 'telephone', 'etablissement', 'filiere', 'fonction', 'service', 'mot_de_passe']

// "Prénom" et "prenom" désignent la même colonne
const normalize = (text) => String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replaceAll(' ', '_')

export const parseRows = (rows) => {
  const headers = (rows[0] || []).map(normalize)
  const missing = ['prenom', 'nom', 'email'].filter((c) => !headers.includes(c))
  if (missing.length) throw new Error(`Colonnes manquantes : ${missing.join(', ')}. Utilisez le modèle.`)

  return rows.slice(1).flatMap((row, index) => {
    if (row.every((cell) => String(cell ?? '').trim() === '')) return []
    const user = { ligne: index + 2 }
    headers.forEach((header, i) => {
      if (COLUMNS.includes(header)) user[header === 'mot_de_passe' ? 'password' : header] = String(row[i] ?? '').trim()
    })
    return [user]
  })
}

// Excel interprète les cellules commençant par = + - @ comme des formules
const csvCell = (value) => `"${String(value ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`

const downloadAccounts = (users) => {
  const lines = [['Prénom', 'Nom', 'E-mail', 'Rôle', 'Mot de passe'],
    ...users.map((u) => [u.prenom, u.nom, u.email, label(u.role), u.password || '(celui du fichier)'])]
  const csv = '\ufeff' + lines.map((l) => l.map(csvCell).join(';')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'comptes-crees.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

const ImportUsers = () => {
  const { isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [rows, setRows] = useState(null)
  const [fileError, setFileError] = useState('')
  const send = useMutation({
    mutationFn: userAPI.import,
    onSuccess: () => ['users', 'dashboard', 'my-interns', 'assignments'].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] })),
  })

  const reset = () => { setRows(null); setFileError(''); send.reset() }
  const close = () => { setOpen(false); reset() }

  const read = async (file) => {
    reset()
    if (!file) return
    try {
      const parsed = parseRows(await readSheet(file))
      if (!parsed.length) throw new Error('Le fichier ne contient aucune ligne.')
      setRows(parsed)
    } catch (error) {
      setFileError(error.message.startsWith('Colonnes') || error.message.startsWith('Le fichier') ? error.message : 'Fichier illisible. Choisissez un fichier Excel .xlsx.')
    }
  }

  const created = send.data?.data?.users

  return (
    <>
      <button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>
        <FileSpreadsheet className="h-4 w-4" />
        Importer Excel
      </button>

      {open && (
        <Modal title={isAdmin() ? 'Importer des utilisateurs' : 'Importer des stagiaires'} onClose={close}>
          {created ? (
            <div className="space-y-4 text-sm">
              <p role="status" className="rounded-xl bg-green-500/10 border border-green-500/40 text-green-800 dark:text-green-300 px-4 py-2">{created.length} compte(s) créé(s).</p>
              <p>Téléchargez la liste maintenant : les mots de passe générés ne pourront plus être affichés.</p>
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={close}>Fermer</button>
                <button type="button" className="btn btn-primary" onClick={() => downloadAccounts(created)}><Download className="h-4 w-4" />Télécharger les comptes</button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <p>
                Remplissez le modèle, une personne par ligne (100 au maximum).
                Sans mot de passe, un mot de passe est généré automatiquement.
                {isAdmin() ? ' Rôle : admin, encadrant ou stagiaire (stagiaire par défaut). Colonne filiere : la filière du stagiaire, ou les filières de l’encadrant séparées par des virgules.' : ' Les stagiaires vous seront affectés ; la filière doit être l’une des vôtres.'}
              </p>
              <a className="btn-link -ml-2" href={isAdmin() ? '/modele-utilisateurs.xlsx' : '/modele-stagiaires.xlsx'} download>
                <Download className="h-4 w-4" />Télécharger le modèle
              </a>
              <label className="label">
                Fichier Excel (.xlsx)
                <input type="file" accept=".xlsx" className="input mt-1" onChange={(e) => read(e.target.files[0])} />
              </label>
              {fileError && <p role="alert" className="text-red-700 dark:text-red-400">{fileError}</p>}
              <ErrorBox error={send.error} />
              {rows && <p><strong>{rows.length}</strong> ligne(s) lue(s) : {rows.slice(0, 3).map((r) => `${r.prenom} ${r.nom}`).join(', ')}{rows.length > 3 ? '…' : ''}</p>}
              <div className="flex justify-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={close}>Annuler</button>
                <button type="button" className="btn btn-primary" disabled={!rows || send.isPending} onClick={() => send.mutate(rows)}>
                  {send.isPending ? 'Importation...' : 'Importer'}
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </>
  )
}

export default ImportUsers
