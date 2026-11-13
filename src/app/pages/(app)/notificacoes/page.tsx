'use client'

import { useCallback, useEffect, useState } from 'react'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useToast } from '@/components/ui/ToastProvider'
import { NotificationItem } from '@/components/notificacoes/NotificationItem'
import { deleteNotification, listNotifications, type NotificationData } from '@/api/notifications'
import { useNotifications } from '@/contexts/NotificationsContext'

const PAGE_SIZE = 20
type Filtro = 'todas' | 'naoLidas'

export default function NotificacoesPage() {
  return (
    <ProtectedRoute>
      <Notificacoes />
    </ProtectedRoute>
  )
}

function Notificacoes() {
  const { addToast } = useToast()
  const { naoLidas, marcarLida, marcarTodasLidas, atualizar } = useNotifications()

  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [itens, setItens] = useState<NotificationData[]>([])
  const [pagina, setPagina] = useState({ atual: 0, total: 0 })
  const [carregando, setCarregando] = useState(true)
  const [carregandoMais, setCarregandoMais] = useState(false)

  const buscar = useCallback(
    async (page: number) => {
      const { data } = await listNotifications({ page, pageSize: PAGE_SIZE, naoLidas: filtro === 'naoLidas' })
      setItens((atuais) => (page === 1 ? data.data : [...atuais, ...data.data]))
      setPagina({ atual: data.page, total: data.totalPages })
    },
    [filtro],
  )

  useEffect(() => {
    setCarregando(true)
    buscar(1)
      .catch(() =>
        addToast({ type: 'error', title: 'Erro ao carregar notificações', description: 'Tente novamente em instantes.' }),
      )
      .finally(() => setCarregando(false))
    // Ao abrir a página, o sino também se atualiza.
    atualizar()
  }, [buscar, addToast, atualizar])

  async function carregarMais() {
    setCarregandoMais(true)
    try {
      await buscar(pagina.atual + 1)
    } finally {
      setCarregandoMais(false)
    }
  }

  async function abrir(n: NotificationData) {
    if (n.lidaEm) return
    await marcarLida(n.id).catch(() => {})
    setItens((atual) => atual.map((item) => (item.id === n.id ? { ...item, lidaEm: new Date().toISOString() } : item)))
  }

  async function lerTodas() {
    try {
      await marcarTodasLidas()
      const agora = new Date().toISOString()
      setItens((atual) => (filtro === 'naoLidas' ? [] : atual.map((n) => ({ ...n, lidaEm: n.lidaEm ?? agora }))))
    } catch {
      addToast({ type: 'error', title: 'Não foi possível marcar como lidas', description: 'Tente novamente em instantes.' })
    }
  }

  async function excluir(n: NotificationData) {
    const anterior = itens
    setItens((atual) => atual.filter((item) => item.id !== n.id))
    try {
      await deleteNotification(n.id)
      if (!n.lidaEm) atualizar()
    } catch {
      setItens(anterior)
      addToast({ type: 'error', title: 'Não foi possível excluir', description: 'Tente novamente em instantes.' })
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-10 md:pt-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
            Notifica<span className="text-nect-violet">ções</span>
          </h1>
          <p className="mt-1 text-sm text-nect-gray">Inscrições, lembretes, mudanças nos eventos e novidades das comunidades.</p>
        </div>
        {naoLidas > 0 && (
          <button
            type="button"
            onClick={lerTodas}
            className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-full border border-nect-border bg-white/5 px-4 py-2 text-sm font-semibold text-nect-white transition-colors hover:bg-white/10 sm:self-auto"
          >
            <CheckCheck className="size-4" />
            Marcar todas como lidas
          </button>
        )}
      </div>

      <SegmentedControl
        className="mt-6 sm:w-80"
        value={filtro}
        onChange={(valor) => setFiltro(valor as Filtro)}
        options={[
          { value: 'todas', label: 'Todas' },
          { value: 'naoLidas', label: naoLidas ? `Não lidas (${naoLidas})` : 'Não lidas' },
        ]}
      />

      <section className="mt-6">
        {carregando ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[72px] animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : itens.length === 0 ? (
          <div className="rounded-2xl border border-nect-border bg-nect-card/70 px-6 py-16 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-nect-border bg-nect-bg text-nect-violet">
              <Bell className="size-6" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-extrabold text-nect-white">
              {filtro === 'naoLidas' ? 'Tudo em dia' : 'Nenhuma notificação ainda'}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-nect-gray">
              {filtro === 'naoLidas'
                ? 'Você já leu todas as suas notificações.'
                : 'Quando você se inscrever em eventos ou seguir comunidades, os avisos aparecem aqui.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-nect-border overflow-hidden rounded-2xl border border-nect-border bg-nect-card/70">
            {itens.map((n) => (
              <li key={n.id} className="group relative">
                <NotificationItem notificacao={n} onAbrir={abrir} />
                <button
                  type="button"
                  onClick={() => excluir(n)}
                  aria-label={`Excluir notificação: ${n.titulo}`}
                  className="absolute bottom-2 right-3 grid size-8 cursor-pointer place-items-center rounded-full text-nect-gray opacity-100 transition-all hover:bg-nect-coral/10 hover:text-nect-coral focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {pagina.atual < pagina.total && !carregando && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={carregarMais}
              disabled={carregandoMais}
              className="cursor-pointer rounded-full border border-nect-violet px-6 py-2.5 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {carregandoMais ? 'Carregando...' : 'Carregar mais'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
