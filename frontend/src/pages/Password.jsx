import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { authAPI } from '../services/api'
import { ErrorBox } from '../components/ui'
import PublicLayout from '../components/PublicLayout'

const Card = ({ title, children }) => (
  <PublicLayout>
    <div className="px-4 py-12">
      <div className="max-w-sm mx-auto bg-surface rounded-lg shadow-xl border-b-8 border-primary-500 px-7 py-6 space-y-4">
        <h1 className="text-lg font-medium text-center border-b border-slate-200 pb-4">{title}</h1>
        {children}
        <p className="text-center text-sm">
          <Link to="/login" className="text-primary-700 hover:underline">Retour à la connexion</Link>
        </p>
      </div>
    </div>
  </PublicLayout>
)

export const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const send = useMutation({ mutationFn: () => authAPI.forgotPassword(email) })

  return (
    <Card title="Mot de passe oublié">
      <ErrorBox error={send.error} />
      {send.isSuccess ? (
        <p className="text-green-800 dark:text-green-300 text-center">{send.data.data.message}</p>
      ) : (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); send.mutate() }}>
          <label className="label">Email<input className="input mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <button className="btn btn-primary w-full" disabled={send.isPending}>Envoyer le lien</button>
        </form>
      )}
    </Card>
  )
}

export const ResetPassword = () => {
  const [params] = useSearchParams()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const reset = useMutation({
    mutationFn: () => authAPI.resetPassword(params.get('token'), params.get('email'), password, confirmation),
  })

  return (
    <Card title="Nouveau mot de passe">
      <ErrorBox error={reset.error} />
      {reset.isSuccess ? (
        <p className="text-green-800 dark:text-green-300 text-center">{reset.data.data.message}</p>
      ) : (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); reset.mutate() }}>
          <label className="label">Nouveau mot de passe (8 caractères min.)<input className="input mt-1" type="password" required minLength="8" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <label className="label">Confirmation<input className="input mt-1" type="password" required minLength="8" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} /></label>
          <button className="btn btn-primary w-full" disabled={reset.isPending}>Réinitialiser</button>
        </form>
      )}
    </Card>
  )
}
