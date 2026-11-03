const GRADIENTE_PADRAO =
  'linear-gradient(135deg, var(--color-nect-violet) 0%, var(--color-nect-lilac) 45%, var(--color-nect-coral) 100%)'

/**
 * `background-image` da capa do evento. O gradiente fica sempre na camada de
 * baixo: se o URL estiver quebrado ou fora do ar, o bloco mantém a arte em vez
 * de virar um retângulo vazio.
 */
export function capaBackground(imagemCapa?: string | null) {
  const url = imagemCapa?.trim()
  return url ? `url(${url}), ${GRADIENTE_PADRAO}` : GRADIENTE_PADRAO
}

export const getCapaFallback = (param?: string | null) => capaBackground(param)
