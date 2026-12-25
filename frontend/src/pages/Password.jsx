import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { authAPI } from '../services/api'
import { ErrorBox } from '../components/ui'

const Card = ({ title, children }) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <div className="card w-full max-w-md space-y-4">
      <h1 className="text-2xl font-bold text-center">{title}</h1>
      {children}
      <p className="text-center text-sm">
        <Link to="/login" className="text-primary-600 hover:underline">Retour à la connexion</Link>
      </p>
    </div>
  </div>
)

export const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const send = useMutation({ mutationFn: () => authAPI.forgotPassword(email) })

  return (
    <Card title="Mot de passe oublié">
      <ErrorBox error={send.error} />
      {send.isSuccess ? (
        <p className="text-green-700 text-center">{send.data.data.message}</p>
      ) : (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); send.mutate() }}>
          <input className="input" type="email" required placeholder="Adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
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
        <p className="text-green-700 text-center">{reset.data.data.message}</p>
      ) : (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); reset.mutate() }}>
          <input className="input" type="password" required minLength="8" placeholder="Nouveau mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} />
          <input className="input" type="password" required minLength="8" placeholder="Confirmation" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
          <button className="btn btn-primary w-full" disabled={reset.isPending}>Réinitialiser</button>
        </form>
      )}
    </Card>
  )
}
