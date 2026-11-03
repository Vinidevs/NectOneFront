const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatarPreco(preco: number | null) {
  if (preco === null) return 'Gratuito'
  return moeda.format(preco)
}

/** Rótulo curto de preço, usado no card da listagem. */
export function rotuloPreco(evento: { gratuito: boolean; preco: number | null }) {
  return evento.gratuito || evento.preco === null ? 'Gratuito' : moeda.format(evento.preco)
}

/** Até duas iniciais do nome, para avatares sem foto. */
export function iniciais(nome: string | null | undefined) {
  if (!nome?.trim()) return '?'
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase()
}

/** "1 seguidor", "12 seguidores". */
export function plural(total: number, singular: string, pluralForma = `${singular}s`) {
  return `${total} ${total === 1 ? singular : pluralForma}`
}
