import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-2xl font-semibold text-white">Página não encontrada</h1>
      <Link to="/" className="text-sm text-indigo-400 hover:underline">
        Voltar para o início
      </Link>
    </section>
  )
}
