import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-2xl font-semibold text-white">Página não encontrada</h1>
      <Link href="/" className="text-sm text-nect-violet hover:underline">
        Voltar para o início
      </Link>
    </section>
  )
}
