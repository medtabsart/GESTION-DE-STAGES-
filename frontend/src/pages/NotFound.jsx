import { Link } from 'react-router-dom'
import PublicLayout from '../components/PublicLayout'

const NotFound = () => (
  <PublicLayout>
    <div className="text-center px-4 py-20">
      <p className="text-6xl font-bold text-primary-500">404</p>
      <h1 className="text-2xl font-semibold mt-3">Page introuvable</h1>
      <Link to="/" className="btn btn-primary mt-6">Retour à l'accueil</Link>
    </div>
  </PublicLayout>
)

export default NotFound
