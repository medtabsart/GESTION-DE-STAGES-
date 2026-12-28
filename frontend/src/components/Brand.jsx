import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'

// Logo propre à l'application, posé sur la barre sombre
const Brand = () => (
  <Link to="/" aria-label="Gestion de Stages, accueil" className="absolute left-4 lg:left-12 top-3 z-20 flex items-center gap-2 bg-white rounded-2xl shadow-lg px-3 py-3">
    <GraduationCap className="h-8 w-8 text-teal-600" aria-hidden="true" />
    <span className="hidden sm:block text-sm font-bold leading-4 uppercase text-[#14213d]">Gestion<br />de Stages</span>
  </Link>
)

export default Brand
