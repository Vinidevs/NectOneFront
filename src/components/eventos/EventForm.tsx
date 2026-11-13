'use client'

import { useState, useEffect, type FormEvent } from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import type { EventFieldIssues, EventStatus } from '@/api/events'
import { listMyCommunities, type CommunityData } from '@/api/communities'
import { ImageCropField } from '@/components/ui/ImageCropField'
import { CAPA_EVENTO } from '@/lib/capa'
import { routes } from '@/lib/routes'
import { FormCard, FormField, fieldClasses } from './FormField'
import { LocalNoMapaField } from './LocalNoMapaField'

export const CATEGORIAS = ['Shows', 'Esportes', 'Cultura', 'Tecnologia', 'Gastronomia'] as const

const DESCRICAO_MAX = 600
const TITULO_MAX = 60
const MAX_TAGS = 10

export interface EventFormValues {
  titulo: string
  categoria: string
  local: string
  data: string
  hora: string
  endereco: string
  descricao: string
  tags: string
  imagemCapa: string
  gratuito: boolean
  preco: string
  capacidade: string
  status: EventStatus
  comunidadeId: string
  /** Ponto no mapa (opcional). */
  coordenadas: { lat: number; lng: number } | null
}

export const emptyEventForm: EventFormValues = {
  titulo: '',
  categoria: '',
  local: '',
  data: '',
  hora: '',
  endereco: '',
  descricao: '',
  tags: '',
  imagemCapa: '',
  gratuito: false,
  preco: '',
  capacidade: '',
  status: 'published',
  comunidadeId: '',
  coordenadas: null,
}

type Errors = Partial<Record<keyof EventFormValues, string>>

export function parseTags(valor: string) {
  return Array.from(
    new Set(
      valor
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  )
}

function isValidUrl(value: string) {
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

// Espelha o createEventSchema do backend para o erro aparecer no campo em vez
// de voltar como um 400 depois do envio.
function validate(form: EventFormValues): Errors {
  const errors: Errors = {}

  if (form.titulo.trim().length < 3) {
    errors.titulo = 'Informe um título com pelo menos 3 caracteres.'
  }
  if (!form.categoria) {
    errors.categoria = 'Selecione uma categoria.'
  }
  if (form.local.trim().length < 3) {
    errors.local = 'Informe a cidade do evento.'
  }
  if (!form.data) {
    errors.data = 'Escolha a data do evento.'
  }
  if (!form.hora) {
    errors.hora = 'Informe o horário.'
  }
  if (form.endereco.trim() && form.endereco.trim().length < 3) {
    errors.endereco = 'Informe o endereço do evento.'
  }
  if (form.descricao.trim().length < 10) {
    errors.descricao = 'Escreva uma descrição com pelo menos 10 caracteres.'
  }
  if (parseTags(form.tags).length > MAX_TAGS) {
    errors.tags = `Use no máximo ${MAX_TAGS} tags.`
  }
  if (!form.gratuito) {
    const preco = Number(form.preco)
    if (form.preco === '' || Number.isNaN(preco) || preco < 0) {
      errors.preco = 'Informe um preço válido.'
    }
  }
  if (form.capacidade) {
    const capacidade = Number(form.capacidade)
    if (!Number.isInteger(capacidade) || capacidade <= 0) {
      errors.capacidade = 'A capacidade precisa ser um número inteiro positivo.'
    }
  }
  if (form.imagemCapa.trim() && !isValidUrl(form.imagemCapa.trim())) {
    errors.imagemCapa = 'Informe um URL válido (ex: https://exemplo.com/capa.jpg).'
  }

  return errors
}

/** Mapeia os erros por campo do backend para os campos do formulário. */
export function issuesParaErros(issues: EventFieldIssues | undefined): Errors {
  if (!issues) return {}

  const porCampo: Partial<Record<string, keyof EventFormValues>> = {
    titulo: 'titulo',
    descricao: 'descricao',
    categoria: 'categoria',
    dataHora: 'data',
    local: 'local',
    endereco: 'endereco',
    capacidade: 'capacidade',
    imagemCapa: 'imagemCapa',
    preco: 'preco',
    tags: 'tags',
    status: 'status',
    comunidadeId: 'comunidadeId',
  }

  const erros: Errors = {}
  for (const [campoApi, mensagens] of Object.entries(issues)) {
    const campo = porCampo[campoApi]
    if (campo && mensagens?.length) erros[campo] = mensagens[0]
  }
  return erros
}

interface EventFormProps {
  initialValues?: EventFormValues
  submitLabel: string
  isSubmitting?: boolean
  /** Erros por campo vindos do backend após uma tentativa de envio. */
  serverErrors?: Errors
  onSubmit: (values: EventFormValues) => void | Promise<void>
  onCancel: () => void
  onInvalid?: () => void
}

export function EventForm({
  initialValues,
  submitLabel,
  isSubmitting,
  serverErrors,
  onSubmit,
  onCancel,
  onInvalid,
}: EventFormProps) {
  const [form, setForm] = useState<EventFormValues>(initialValues ?? emptyEventForm)
  const [errors, setErrors] = useState<Errors>({})
  const [enviandoImagem, setEnviandoImagem] = useState(false)

  // Comunidades do organizador para o vínculo opcional. Se a busca falhar, o
  // formulário segue funcionando, só sem a opção de vincular.
  const [comunidades, setComunidades] = useState<CommunityData[] | null>(null)
  useEffect(() => {
    let active = true
    listMyCommunities({ pageSize: 100 })
      .then(({ data }) => active && setComunidades(data.data))
      .catch(() => active && setComunidades([]))
    return () => {
      active = false
    }
  }, [])

  // Erro do backend só sobrevive até o usuário mexer no campo.
  const errosVisiveis: Errors = { ...serverErrors, ...errors }

  function handleChange<K extends keyof EventFormValues>(field: K, value: EventFormValues[K]) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const validationErrors = validate(form)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      onInvalid?.()
      document
        .querySelector('[data-campo-com-erro="true"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    await onSubmit(form)
  }

  const marcaErro = (campo: keyof EventFormValues) => ({
    'data-campo-com-erro': errosVisiveis[campo] ? ('true' as const) : undefined,
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 md:grid-cols-3">
      {/* Coluna principal */}
      <div className="space-y-5 md:col-span-2">
        <FormField
          label="Capa do evento (opcional)"
          htmlFor="imagemCapa"
          error={errosVisiveis.imagemCapa}
          {...marcaErro('imagemCapa')}
        >
          <ImageCropField
            id="imagemCapa"
            value={form.imagemCapa}
            onChange={(url) => handleChange('imagemCapa', url)}
            aspect={CAPA_EVENTO.proporcao}
            aspectClass={CAPA_EVENTO.classe}
            outputWidth={CAPA_EVENTO.larguraSaida}
            hasError={!!errosVisiveis.imagemCapa}
            onUploadingChange={setEnviandoImagem}
          />
        </FormField>

        <FormField
          label="Título do evento"
          htmlFor="titulo"
          error={errosVisiveis.titulo}
          {...marcaErro('titulo')}
        >
          <input
            id="titulo"
            value={form.titulo}
            maxLength={TITULO_MAX}
            onChange={(e) => handleChange('titulo', e.target.value)}
            placeholder="Ex: Festival Aurora"
            className={fieldClasses(!!errosVisiveis.titulo)}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Categoria"
            htmlFor="categoria"
            error={errosVisiveis.categoria}
            {...marcaErro('categoria')}
          >
            <select
              id="categoria"
              value={form.categoria}
              onChange={(e) => handleChange('categoria', e.target.value)}
              className={fieldClasses(!!errosVisiveis.categoria, 'cursor-pointer')}
            >
              <option value="">Selecione...</option>
              {CATEGORIAS.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Cidade / UF"
            htmlFor="local"
            error={errosVisiveis.local}
            {...marcaErro('local')}
          >
            <input
              id="local"
              value={form.local}
              onChange={(e) => handleChange('local', e.target.value)}
              placeholder="Ex: São Paulo, SP"
              className={fieldClasses(!!errosVisiveis.local)}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Data" htmlFor="data" error={errosVisiveis.data} {...marcaErro('data')}>
            <input
              id="data"
              type="date"
              value={form.data}
              onChange={(e) => handleChange('data', e.target.value)}
              className={fieldClasses(!!errosVisiveis.data, 'cursor-pointer')}
            />
          </FormField>

          <FormField label="Horário" htmlFor="hora" error={errosVisiveis.hora} {...marcaErro('hora')}>
            <input
              id="hora"
              type="time"
              value={form.hora}
              onChange={(e) => handleChange('hora', e.target.value)}
              className={fieldClasses(!!errosVisiveis.hora, 'cursor-pointer')}
            />
          </FormField>
        </div>

        <FormField
          label="Endereço completo"
          htmlFor="endereco"
          error={errosVisiveis.endereco}
          {...marcaErro('endereco')}
        >
          <input
            id="endereco"
            value={form.endereco}
            onChange={(e) => handleChange('endereco', e.target.value)}
            placeholder="Rua, número, bairro"
            className={fieldClasses(!!errosVisiveis.endereco)}
          />
        </FormField>

        <FormField label="Local no mapa (opcional)" htmlFor="mapa">
          <LocalNoMapaField
            valor={form.coordenadas}
            onChange={(coordenadas) => handleChange('coordenadas', coordenadas)}
            endereco={form.endereco}
            cidade={form.local}
          />
        </FormField>

        <FormField
          label="Descrição"
          htmlFor="descricao"
          error={errosVisiveis.descricao}
          hint={
            <span className="text-[11px] text-nect-gray">
              {form.descricao.length}/{DESCRICAO_MAX}
            </span>
          }
          {...marcaErro('descricao')}
        >
          <textarea
            id="descricao"
            rows={5}
            maxLength={DESCRICAO_MAX}
            value={form.descricao}
            onChange={(e) => handleChange('descricao', e.target.value)}
            placeholder="Conte para os participantes o que esperar do evento..."
            className={fieldClasses(!!errosVisiveis.descricao, 'resize-none')}
          />
        </FormField>

        <FormField label="Tags" htmlFor="tags" error={errosVisiveis.tags} {...marcaErro('tags')}>
          <input
            id="tags"
            value={form.tags}
            onChange={(e) => handleChange('tags', e.target.value)}
            placeholder="música, ar-livre, família (separadas por vírgula)"
            className={fieldClasses(!!errosVisiveis.tags)}
          />
        </FormField>
      </div>

      {/* Coluna lateral */}
      <aside className="h-fit space-y-5 md:sticky md:top-24">
        <FormCard title="Ingressos">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="gratuito" className="cursor-pointer text-xs text-nect-gray">
              Evento gratuito
            </label>
            <input
              id="gratuito"
              type="checkbox"
              checked={form.gratuito}
              onChange={(e) => handleChange('gratuito', e.target.checked)}
              className="size-4 cursor-pointer accent-nect-violet"
            />
          </div>

          {!form.gratuito && (
            <FormField
              label="Preço (R$)"
              htmlFor="preco"
              error={errosVisiveis.preco}
              {...marcaErro('preco')}
            >
              <input
                id="preco"
                type="number"
                min="0"
                step="0.01"
                value={form.preco}
                onChange={(e) => handleChange('preco', e.target.value)}
                placeholder="0,00"
                className={fieldClasses(!!errosVisiveis.preco)}
              />
            </FormField>
          )}

          <FormField
            label="Capacidade"
            htmlFor="capacidade"
            error={errosVisiveis.capacidade}
            {...marcaErro('capacidade')}
          >
            <input
              id="capacidade"
              type="number"
              min="1"
              value={form.capacidade}
              onChange={(e) => handleChange('capacidade', e.target.value)}
              placeholder="Ex: 500"
              className={fieldClasses(!!errosVisiveis.capacidade)}
            />
          </FormField>
        </FormCard>

        <FormCard title="Comunidade">
          {comunidades === null ? (
            <div className="h-11 animate-pulse rounded-xl bg-white/5" />
          ) : comunidades.length === 0 && !form.comunidadeId ? (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-nect-gray">
                Vincule o evento a uma comunidade para que os seguidores dela o encontrem.
              </p>
              <Link
                href={routes.comunidades.criar}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-nect-lilac underline decoration-nect-lilac/40 underline-offset-4 transition-colors duration-200 hover:decoration-nect-lilac"
              >
                <Plus className="size-3.5" />
                Criar uma comunidade
              </Link>
            </div>
          ) : (
            <FormField
              label="Vincular a"
              htmlFor="comunidadeId"
              error={errosVisiveis.comunidadeId}
              {...marcaErro('comunidadeId')}
            >
              <select
                id="comunidadeId"
                value={form.comunidadeId}
                onChange={(e) => handleChange('comunidadeId', e.target.value)}
                className={fieldClasses(!!errosVisiveis.comunidadeId, 'cursor-pointer')}
              >
                <option value="">Nenhuma</option>
                {comunidades.map((comunidade) => (
                  <option key={comunidade.id} value={comunidade.id}>
                    {comunidade.nome}
                  </option>
                ))}
              </select>
            </FormField>
          )}
        </FormCard>

        <FormCard title="Publicação">
          {(
            [
              { valor: 'published', rotulo: 'Publicar agora' },
              { valor: 'draft', rotulo: 'Salvar como rascunho' },
            ] as const
          ).map(({ valor, rotulo }) => (
            <label key={valor} className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="radio"
                name="status"
                value={valor}
                checked={form.status === valor}
                onChange={() => handleChange('status', valor)}
                className="size-4 cursor-pointer accent-nect-violet"
              />
              <span className="text-nect-white">{rotulo}</span>
            </label>
          ))}
        </FormCard>

        <div className="flex flex-col gap-2.5">
          <button
            type="submit"
            disabled={isSubmitting || enviandoImagem}
            className="w-full cursor-pointer rounded-full bg-nect-violet py-3 text-sm font-semibold text-nect-white shadow-[0_8px_24px_-6px_rgba(108,77,246,.8)] transition-colors duration-200 hover:bg-nect-violet/90 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Salvando...' : enviandoImagem ? 'Enviando imagem...' : submitLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-full border border-nect-border py-3 text-sm font-semibold text-nect-gray transition-colors duration-200 hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>
        </div>
      </aside>
    </form>
  )
}
