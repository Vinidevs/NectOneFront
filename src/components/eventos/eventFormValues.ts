import type { EventData, EventPayload } from '@/api/events'
import { emptyEventForm, parseTags, type EventFormValues } from './EventForm'

/**
 * O formulário tem data e hora separadas (como no protótipo); o backend guarda
 * um `dataHora` só. A conversão passa pelo fuso local: o que o usuário digita
 * é o horário do evento no relógio dele.
 */
export function toPayload(form: EventFormValues): EventPayload {
  const dataHora = new Date(`${form.data}T${form.hora}`).toISOString()
  const tags = parseTags(form.tags)

  return {
    titulo: form.titulo.trim(),
    descricao: form.descricao.trim(),
    categoria: form.categoria,
    local: form.local.trim(),
    dataHora,
    endereco: form.endereco.trim() || undefined,
    capacidade: form.capacidade ? Number(form.capacidade) : undefined,
    // null no PUT remove a capa (o back aceita).
    imagemCapa: form.imagemCapa.trim() || null,
    gratuito: form.gratuito,
    preco: form.gratuito ? undefined : Number(form.preco),
    tags,
    status: form.status,
    comunidadeId: form.comunidadeId || null,
    // null nas duas tira o evento do mapa.
    latitude: form.coordenadas?.lat ?? null,
    longitude: form.coordenadas?.lng ?? null,
  }
}

function doisDigitos(valor: number) {
  return String(valor).padStart(2, '0')
}

export function toFormValues(event: EventData): EventFormValues {
  const dataHora = new Date(event.dataHora)

  return {
    ...emptyEventForm,
    titulo: event.titulo,
    categoria: event.categoria,
    local: event.local,
    data: `${dataHora.getFullYear()}-${doisDigitos(dataHora.getMonth() + 1)}-${doisDigitos(dataHora.getDate())}`,
    hora: `${doisDigitos(dataHora.getHours())}:${doisDigitos(dataHora.getMinutes())}`,
    endereco: event.endereco ?? '',
    descricao: event.descricao,
    tags: event.tags.join(', '),
    imagemCapa: event.imagemCapa ?? '',
    gratuito: event.gratuito,
    // Duas casas para o campo não abrir como "79.9" num preço de 79,90.
    preco: event.preco !== null ? event.preco.toFixed(2) : '',
    capacidade: event.capacidade !== null ? String(event.capacidade) : '',
    status: event.status,
    comunidadeId: event.comunidadeId ?? '',
    coordenadas: event.latitude !== null && event.longitude !== null ? { lat: event.latitude, lng: event.longitude } : null,
  }
}
