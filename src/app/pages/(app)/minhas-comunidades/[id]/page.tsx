'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, CalendarDays, CalendarClock, ExternalLink, Pencil, Trash2, UsersRound } from 'lucide-react'
import {
  deleteCommunity,
  getCommunityById,
  updateCommunity,
  type CommunityDetailData,
  type CommunityFieldIssues,
} from '@/api/communities'
import { useAuth } from '@/contexts/AuthContext'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import {
  CommunityForm,
  communityIssuesParaErros,
  toCommunityFormValues,
  toCommunityPayload,
  type CommunityFormErrors,
  type CommunityFormValues,
} from '@/components/comunidades/CommunityForm'
import { EventosDaComunidade } from '@/components/comunidades/EventosDaComunidade'
import { SeguidoresLista } from '@/components/comunidades/SeguidoresLista'
import { EventStateMessage } from '@/components/eventos/EventStateMessage'
import { AbaBotao, Abas, Campo, ContadorAba, Indicador, acaoGestao } from '@/components/gestao/GestaoUI'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { useToast } from '@/components/ui/ToastProvider'
import { lerErroDaApi } from '@/lib/apiError'
import { capaBackground } from '@/lib/capa'
import { iniciais } from '@/lib/formatters'
import { routes } from '@/lib/routes'

type LoadStatus = 'loading' | 'ready' | 'not-found' | 'forbidden' | 'error'
type Aba = 'detalhes' | 'eventos' | 'seguidores'

const dataLonga = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' })
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })

export default function GestaoComunidadePage() {
  return (
    <OrganizerRoute>
      {/* useSearchParams (aba/edição na URL) precisa de um Suspense acima dele. */}
      <Suspense fallback={<GestaoSkeleton />}>
        <GestaoComunidade />
      </Suspense>
    </OrganizerRoute>
  )
}

function GestaoSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse px-5 pb-16 pt-8 md:pt-14">
      <div className="h-4 w-40 rounded bg-white/5" />
      <div className="mt-6 h-9 w-2/3 rounded bg-white/5" />
      <div className="mt-8 grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 rounded-2xl bg-white/5" />
        ))}
      </div>
      <div className="mt-8 h-64 rounded-2xl bg-white/5" />
    </div>
  )
}

function VoltarParaMinhasComunidades() {
  return (
    <Link
      href={routes.minhasComunidades}
      className="mt-4 cursor-pointer rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
    >
      Voltar para minhas comunidades
    </Link>
  )
}

function GestaoComunidade() {
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user } = useAuth()
  const { addToast } = useToast()

  const abaUrl = searchParams.get('aba')
  const aba: Aba = abaUrl === 'eventos' || abaUrl === 'seguidores' ? abaUrl : 'detalhes'
  const editando = aba === 'detalhes' && searchParams.get('editar') === '1'

  const [comunidade, setComunidade] = useState<CommunityDetailData | null>(null)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [salvando, setSalvando] = useState(false)
  const [serverErrors, setServerErrors] = useState<CommunityFormErrors>({})
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [excluindo, setExcluindo] = useState(false)

  // Aba e modo de edição moram na URL: recarregar ou compartilhar o link mantém a tela.
  const irPara = useCallback(
    (opcoes: { aba?: 'eventos' | 'seguidores'; editar?: boolean }) =>
      router.replace(routes.gestaoComunidade(params.id, opcoes), { scroll: false }),
    [router, params.id],
  )

  const carregar = useCallback(async () => {
    const { data } = await getCommunityById(params.id)
    setComunidade(data)
    return data
  }, [params.id])

  useEffect(() => {
    let active = true
    carregar()
      .then((data) => active && setStatus(data.organizadorId === user?.id ? 'ready' : 'forbidden'))
      .catch((error) => active && setStatus(lerErroDaApi(error).status === 404 ? 'not-found' : 'error'))
    return () => {
      active = false
    }
  }, [carregar, user?.id])

  async function salvar(values: CommunityFormValues) {
    setSalvando(true)
    setServerErrors({})
    try {
      await updateCommunity(params.id, toCommunityPayload(values))
      await carregar()
      addToast({ type: 'success', title: 'Comunidade atualizada!', description: 'As alterações já estão valendo.' })
      irPara({})
    } catch (error) {
      const { message, issues } = lerErroDaApi<CommunityFieldIssues>(error)
      setServerErrors(communityIssuesParaErros(issues))
      addToast({
        type: 'error',
        title: 'Não foi possível salvar as alterações',
        description: message ?? 'Verifique os dados e tente novamente.',
      })
    } finally {
      setSalvando(false)
    }
  }

  async function excluir() {
    if (!comunidade) return
    setExcluindo(true)
    try {
      await deleteCommunity(comunidade.id)
      addToast({
        type: 'success',
        title: 'Comunidade excluída',
        description: `"${comunidade.nome}" foi excluída. Os eventos dela continuam publicados.`,
      })
      router.push(routes.minhasComunidades)
    } catch {
      addToast({ type: 'error', title: 'Erro ao excluir', description: 'Não foi possível excluir a comunidade. Tente novamente.' })
      setExcluindo(false)
      setConfirmandoExclusao(false)
    }
  }

  if (status === 'loading') return <GestaoSkeleton />

  if (status === 'not-found') {
    return (
      <EventStateMessage title="Comunidade não encontrada" description="A comunidade não existe ou foi removida.">
        <VoltarParaMinhasComunidades />
      </EventStateMessage>
    )
  }

  if (status === 'forbidden') {
    return (
      <EventStateMessage title="Acesso restrito" description="Somente o organizador dono desta comunidade pode gerenciá-la.">
        <VoltarParaMinhasComunidades />
      </EventStateMessage>
    )
  }

  if (status === 'error' || !comunidade) {
    return (
      <EventStateMessage title="Não foi possível carregar a comunidade" description="Tente novamente em instantes.">
        <VoltarParaMinhasComunidades />
      </EventStateMessage>
    )
  }

  const proximo = comunidade.eventos[0]

  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-8 md:pt-14">
      <Link
        href={routes.minhasComunidades}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-nect-gray transition-colors duration-200 hover:text-nect-white"
      >
        <ArrowLeft className="size-4" />
        Minhas comunidades
      </Link>

      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand-gradient font-heading text-xl font-bold text-nect-white shadow-lg shadow-nect-violet/20">
            {iniciais(comunidade.nome)}
          </span>
          <div className="min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-nect-lilac">Gestão da comunidade</span>
            <h1 className="mt-1 break-words font-heading text-2xl font-extrabold leading-tight text-nect-white md:text-4xl">
              {comunidade.nome}
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          {!editando && (
            <button type="button" onClick={() => irPara({ editar: true })} className={acaoGestao.primaria}>
              <Pencil className="size-4" />
              Editar
            </button>
          )}
          <Link href={routes.comunidades.detalhe(comunidade.id)} className={acaoGestao.secundaria}>
            <ExternalLink className="size-4" />
            <span className="sm:hidden">Ver página</span>
            <span className="hidden sm:inline">Ver página pública</span>
          </Link>
          <button
            type="button"
            onClick={() => setConfirmandoExclusao(true)}
            className={`${acaoGestao.perigo} col-span-2 sm:col-span-1`}
          >
            <Trash2 className="size-4" />
            Excluir
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Indicador icone={<UsersRound className="size-4" />} rotulo="Seguidores">
          {comunidade.seguidores}
        </Indicador>
        <Indicador icone={<CalendarDays className="size-4" />} rotulo="Próximos eventos">
          {comunidade.eventos.length}
        </Indicador>
        <div className="col-span-2 md:col-span-1">
          <Indicador icone={<CalendarClock className="size-4" />} rotulo="Próximo evento">
            {proximo ? (
              <span className="text-base">{dataCurta.format(new Date(proximo.dataHora))} · {proximo.titulo}</span>
            ) : (
              <span className="text-sm text-nect-gray">Nada agendado</span>
            )}
          </Indicador>
        </div>
      </div>

      <Abas rotulo="Seções da comunidade">
        <AbaBotao ativa={aba === 'detalhes'} onClick={() => irPara({})}>
          Detalhes
        </AbaBotao>
        <AbaBotao ativa={aba === 'eventos'} onClick={() => irPara({ aba: 'eventos' })}>
          Eventos
        </AbaBotao>
        <AbaBotao ativa={aba === 'seguidores'} onClick={() => irPara({ aba: 'seguidores' })}>
          Seguidores
          <ContadorAba>{comunidade.seguidores}</ContadorAba>
        </AbaBotao>
      </Abas>

      <section role="tabpanel" className="mt-6">
        {aba === 'eventos' ? (
          <EventosDaComunidade comunidadeId={comunidade.id} />
        ) : aba === 'seguidores' ? (
          <SeguidoresLista comunidadeId={comunidade.id} />
        ) : editando ? (
          <CommunityForm
            initialValues={toCommunityFormValues(comunidade)}
            submitLabel="Salvar alterações"
            isSubmitting={salvando}
            serverErrors={serverErrors}
            onSubmit={salvar}
            onCancel={() => {
              setServerErrors({})
              irPara({})
            }}
            onInvalid={() =>
              addToast({
                type: 'error',
                title: 'Revise os campos destacados',
                description: 'Alguns campos precisam ser corrigidos antes de continuar.',
              })
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70 md:col-span-2">
              <div className="aspect-[3/1] bg-cover bg-center" style={{ backgroundImage: capaBackground(comunidade.imagem) }} />
              <div className="p-5 md:p-6">
                <h2 className="font-heading text-sm font-extrabold uppercase tracking-wide text-nect-gray">Sobre</h2>
                <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-nect-white/90">
                  {comunidade.descricao}
                </p>
              </div>
            </div>

            <dl className="h-fit space-y-5 rounded-2xl border border-nect-border bg-nect-card/70 p-5 md:p-6">
              <Campo rotulo="Criada em">{dataLonga.format(new Date(comunidade.createdAt))}</Campo>
              <Campo rotulo="Última atualização">{dataLonga.format(new Date(comunidade.updatedAt))}</Campo>
              <Campo rotulo="Capa">{comunidade.imagem ? 'Imagem própria' : 'Gradiente padrão da marca'}</Campo>
              <Campo rotulo="Página pública">
                <Link
                  href={routes.comunidades.detalhe(comunidade.id)}
                  className="cursor-pointer text-nect-lilac underline decoration-nect-lilac/40 underline-offset-4 transition-colors duration-200 hover:decoration-nect-lilac"
                >
                  Abrir página da comunidade
                </Link>
              </Campo>
            </dl>
          </div>
        )}
      </section>

      <ConfirmModal
        isOpen={confirmandoExclusao}
        title="Excluir comunidade"
        description={
          <>
            Tem certeza que deseja excluir <strong className="text-nect-white">{comunidade.nome}</strong>? Os seguidores
            são removidos e os eventos vinculados continuam publicados, só deixam de pertencer à comunidade. Esta ação
            não pode ser desfeita.
          </>
        }
        confirmLabel="Sim, excluir"
        variant="danger"
        isLoading={excluindo}
        onConfirm={excluir}
        onCancel={() => setConfirmandoExclusao(false)}
      />
    </div>
  )
}
