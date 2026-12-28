import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Briefcase, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import PublicLayout, { Notice } from '../components/PublicLayout'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(
        err.response
          ? err.response.data?.message || `Erreur du serveur (code ${err.response.status}).`
          : 'Serveur injoignable. Vérifiez que le backend est démarré (php artisan serve).',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <PublicLayout>
      <Notice />
      <div className="relative overflow-hidden px-4 py-12">
        <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-1/3 max-w-md rounded-full bg-primary-100/60 blur-3xl" />
        <div className="relative max-w-sm mx-auto bg-surface rounded-lg shadow-xl border-b-8 border-primary-500 px-7 py-6">
          <div className="text-center border-b border-slate-200 pb-4">
            <Briefcase className="h-9 w-9 mx-auto text-primary-500" aria-hidden="true" />
            <h1 className="mt-2 text-lg font-semibold">Se connecter</h1>
            <p className="text-sm text-slate-500">Accédez à votre espace de stage</p>
          </div>
          {params.get('mdp') === 'ok' && <p role="status" className="mt-4 rounded-xl bg-green-500/10 border border-green-500/40 text-green-800 dark:text-green-300 text-sm px-4 py-2">Mot de passe modifié. Reconnectez-vous.</p>}
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-800 dark:text-red-300 text-sm px-4 py-2">{error}</p>}
          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <label className="label">
              Email
              <input id="email" name="email" type="email" autoComplete="email" required className="input !border-slate-300 mt-1 !py-2.5" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <div>
              <label htmlFor="password" className="label">Mot de passe</label>
              <div className="relative mt-1">
                <input id="password" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" required className="input !border-slate-300 !py-2.5 !pr-12" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                  {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              <p className="text-right mt-1">
                <Link to="/forgot-password" className="text-sm text-ink hover:underline">Mot de passe oublié ?</Link>
              </p>
            </div>
            <div className="text-center pt-3">
              <button type="submit" disabled={loading} className="btn btn-primary !px-8">{loading ? 'Connexion...' : 'Connexion'}</button>
            </div>
          </form>
          <p className="text-center text-sm mt-7">C'est votre première visite ?</p>
          <p className="text-center text-sm text-primary-700">Demandez votre compte à l'administration.</p>
        </div>
      </div>
    </PublicLayout>
  )
}

export default Login
