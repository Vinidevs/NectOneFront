const GRADIENTE_PADRAO =
  'linear-gradient(135deg, var(--color-nect-violet) 0%, var(--color-nect-lilac) 45%, var(--color-nect-coral) 100%)'

/**
 * `background-image` da capa. O gradiente fica sempre na camada de baixo: se o
 * URL estiver quebrado ou fora do ar, o bloco mantém a arte em vez de virar um
 * retângulo vazio.
 */
export function capaBackground(imagemCapa?: string | null) {
  const url = imagemCapa?.trim()
  return url ? `url(${url}), ${GRADIENTE_PADRAO}` : GRADIENTE_PADRAO
}

/**
 * Proporção fixa de cada tipo de capa. Card, detalhe, gestão e o recorte do
 * upload usam o mesmo valor, então o que a pessoa recorta é exatamente o que
 * aparece em todo lugar, sem corte surpresa. Mudar aqui exige trocar também as
 * classes `aspect-[...]` correspondentes (Tailwind precisa delas literais).
 */
export const CAPA_EVENTO = { proporcao: 2, larguraSaida: 1600, classe: 'aspect-[2/1]' } as const
export const CAPA_COMUNIDADE = { proporcao: 3, larguraSaida: 1800, classe: 'aspect-[3/1]' } as const
