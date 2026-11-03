const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatarPreco(preco: number | null) {
  if (preco === null) return 'Gratuito'
  return moeda.format(preco)
}

/** Rótulo curto de preço, usado no card da listagem. */
export function rotuloPreco(evento: { gratuito: boolean; preco: number | null }) {
  return evento.gratuito || evento.preco === null ? 'Gratuito' : moeda.format(evento.preco)
}
