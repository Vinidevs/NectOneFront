import type { EventData } from '@/api/events'

export type TipoSelo = 'agora' | 'hoje' | 'amanha' | 'em_alta' | 'ultimas_vagas' | 'esgotado'

export interface Selo {
  tipo: TipoSelo
  texto: string
}

const HORA = 60 * 60 * 1000
/** Sem horário de término no cadastro: o evento conta como "acontecendo" por 3 horas. */
const DURACAO_ESTIMADA = 3 * HORA

function mesmoDia(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/**
 * Selos do card, do mais urgente ao menos (o card mostra só os dois primeiros):
 * acontecendo agora / hoje / amanhã, esgotado / últimas vagas, em alta.
 */
export function selosDoEvento(evento: EventData, agora = new Date()): Selo[] {
  const inicio = new Date(evento.dataHora)
  const selos: Selo[] = []
  const falta = inicio.getTime() - agora.getTime()

  if (falta <= 0 && -falta < DURACAO_ESTIMADA) {
    selos.push({ tipo: 'agora', texto: 'Acontecendo agora' })
  } else if (falta > 0 && mesmoDia(inicio, agora)) {
    const minutos = Math.max(Math.round(falta / 60_000), 1)
    const texto = falta >= 3 * HORA ? 'Hoje' : minutos < 60 ? `Começa em ${minutos} min` : `Começa em ${Math.round(minutos / 60)}h`
    selos.push({ tipo: 'hoje', texto })
  } else if (falta > 0 && mesmoDia(inicio, new Date(agora.getTime() + 24 * HORA))) {
    selos.push({ tipo: 'amanha', texto: 'Amanhã' })
  }

  if (falta > -DURACAO_ESTIMADA) {
    const vagas = evento.vagasRestantes
    if (vagas === 0) {
      selos.push({ tipo: 'esgotado', texto: 'Esgotado' })
    } else if (vagas != null && evento.capacidade && vagas <= Math.max(3, Math.ceil(evento.capacidade * 0.15))) {
      selos.push({ tipo: 'ultimas_vagas', texto: vagas === 1 ? 'Última vaga' : `Últimas ${vagas} vagas` })
    }
    if ((evento.inscricoesRecentes ?? 0) >= 3) selos.push({ tipo: 'em_alta', texto: 'Em alta' })
  }

  return selos
}
