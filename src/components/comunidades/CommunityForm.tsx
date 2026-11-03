'use client'

import { useState, type FormEvent } from 'react'
import { UsersRound } from 'lucide-react'
import type { CommunityFieldIssues, CommunityPayload } from '@/api/communities'
import { FormCard, FormField, fieldClasses } from '@/components/eventos/FormField'
import { ImageCropField } from '@/components/ui/ImageCropField'
import { CAPA_COMUNIDADE, capaBackground } from '@/lib/capa'
import { iniciais } from '@/lib/formatters'

export interface CommunityFormValues {
  nome: string
  descricao: string
  imagem: string
}

export const emptyCommunityForm: CommunityFormValues = { nome: '', descricao: '', imagem: '' }

export type CommunityFormErrors = Partial<Record<keyof CommunityFormValues, string>>

const LIMITE_DESCRICAO = 600

function isValidUrl(valor: string) {
  try {
    const url = new URL(valor)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** Mesmas regras do createComunidadeSchema do backend, para o erro aparecer antes do envio. */
function validate(form: CommunityFormValues): CommunityFormErrors {
  const errors: CommunityFormErrors = {}
  if (form.nome.trim().length < 3) errors.nome = 'O nome deve ter pelo menos 3 caracteres.'
  if (form.descricao.trim().length < 10) errors.descricao = 'A descrição deve ter pelo menos 10 caracteres.'
  if (form.descricao.length > LIMITE_DESCRICAO) errors.descricao = `Use no máximo ${LIMITE_DESCRICAO} caracteres.`
  if (form.imagem.trim() && !isValidUrl(form.imagem.trim())) {
    errors.imagem = 'Informe um URL válido (ex: https://exemplo.com/capa.jpg).'
  }
  return errors
}

/** Erros por campo do backend (`issues`) para os campos do formulário. */
export function communityIssuesParaErros(issues: CommunityFieldIssues | undefined): CommunityFormErrors {
  if (!issues) return {}
  const erros: CommunityFormErrors = {}
  for (const campo of ['nome', 'descricao', 'imagem'] as const) {
    const mensagem = issues[campo]?.[0]
    if (mensagem) erros[campo] = mensagem
  }
  return erros
}

export function toCommunityPayload(form: CommunityFormValues): CommunityPayload {
  return {
    nome: form.nome.trim(),
    descricao: form.descricao.trim(),
    // null no PUT remove a capa; o back aceita.
    imagem: form.imagem.trim() || null,
  }
}

export function toCommunityFormValues(c: { nome: string; descricao: string; imagem: string | null }): CommunityFormValues {
  return { nome: c.nome, descricao: c.descricao, imagem: c.imagem ?? '' }
}

interface CommunityFormProps {
  initialValues?: CommunityFormValues
  submitLabel: string
  isSubmitting?: boolean
  serverErrors?: CommunityFormErrors
  onSubmit: (values: CommunityFormValues) => void | Promise<void>
  onCancel: () => void
  onInvalid?: () => void
}

/**
 * Formulário de criar/editar comunidade, no mesmo padrão do EventForm: erro no
 * próprio campo, erros do back em `issues` no input certo e a capa sempre com o
 * gradiente de fallback por baixo. A coluna lateral mostra uma prévia ao vivo.
 */
export function CommunityForm({
  initialValues,
  submitLabel,
  isSubmitting,
  serverErrors,
  onSubmit,
  onCancel,
  onInvalid,
}: CommunityFormProps) {
  const [form, setForm] = useState<CommunityFormValues>(initialValues ?? emptyCommunityForm)
  const [errors, setErrors] = useState<CommunityFormErrors>({})
  const [enviandoImagem, setEnviandoImagem] = useState(false)

  // Erro do backend só sobrevive até o usuário mexer no campo.
  const errosVisiveis: CommunityFormErrors = { ...serverErrors, ...errors }

  function handleChange<K extends keyof CommunityFormValues>(campo: K, valor: CommunityFormValues[K]) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
    setErrors((atual) => {
      if (!atual[campo]) return atual
      const proximo = { ...atual }
      delete proximo[campo]
      return proximo
    })
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const encontrados = validate(form)
    setErrors(encontrados)

    if (Object.keys(encontrados).length > 0) {
      onInvalid?.()
      document.querySelector('[data-campo-com-erro="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    await onSubmit(form)
  }

  const marcaErro = (campo: keyof CommunityFormValues) => ({
    'data-campo-com-erro': errosVisiveis[campo] ? ('true' as const) : undefined,
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <FormField label="Capa (opcional)" htmlFor="imagem" error={errosVisiveis.imagem} {...marcaErro('imagem')}>
          <ImageCropField
            id="imagem"
            value={form.imagem}
            onChange={(url) => handleChange('imagem', url)}
            aspect={CAPA_COMUNIDADE.proporcao}
            aspectClass={CAPA_COMUNIDADE.classe}
            outputWidth={CAPA_COMUNIDADE.larguraSaida}
            hasError={!!errosVisiveis.imagem}
            onUploadingChange={setEnviandoImagem}
          />
        </FormField>

        <FormField label="Nome da comunidade" htmlFor="nome" error={errosVisiveis.nome} {...marcaErro('nome')}>
          <input
            id="nome"
            value={form.nome}
            maxLength={80}
            onChange={(e) => handleChange('nome', e.target.value)}
            placeholder="Ex: Devs de Sobral"
            className={fieldClasses(!!errosVisiveis.nome)}
          />
        </FormField>

        <FormField
          label="Descrição"
          htmlFor="descricao"
          error={errosVisiveis.descricao}
          hint={
            <span className={form.descricao.length > LIMITE_DESCRICAO ? 'text-xs text-nect-coral' : 'text-xs text-nect-gray'}>
              {form.descricao.length}/{LIMITE_DESCRICAO}
            </span>
          }
          {...marcaErro('descricao')}
        >
          <textarea
            id="descricao"
            rows={6}
            value={form.descricao}
            onChange={(e) => handleChange('descricao', e.target.value)}
            placeholder="Conte quem participa, sobre o que são os encontros e por que vale a pena seguir."
            className={fieldClasses(!!errosVisiveis.descricao, 'resize-y leading-relaxed')}
          />
        </FormField>
      </div>

      <aside className="h-fit space-y-5 lg:sticky lg:top-24">
        <FormCard title="Prévia">
          <div className="overflow-hidden rounded-2xl border border-nect-border bg-nect-bg">
            <div className={`${CAPA_COMUNIDADE.classe} bg-cover bg-center`} style={{ backgroundImage: capaBackground(form.imagem) }} />
            <div className="-mt-6 px-4 pb-4">
              <span className="grid size-11 place-items-center rounded-xl border-4 border-nect-bg bg-brand-gradient font-heading text-sm font-bold text-nect-white">
                {form.nome.trim() ? iniciais(form.nome) : <UsersRound className="size-4" />}
              </span>
              <p className="mt-2 line-clamp-2 font-heading text-sm font-bold text-nect-white">
                {form.nome.trim() || 'Nome da comunidade'}
              </p>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-nect-gray">
                {form.descricao.trim() || 'A descrição aparece aqui.'}
              </p>
            </div>
          </div>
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
