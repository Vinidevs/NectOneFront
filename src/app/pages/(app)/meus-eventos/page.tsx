'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { listMyEvents, deleteEvent, type EventData } from '@/api/events';
import { useToast } from '@/components/ui/ToastProvider';
import { routes } from '@/lib/routes'

function SkeletonRow() {
  return (
    <div className="animate-pulse rounded-2xl border border-nect-border bg-nect-card/70 p-5">
      <div className="h-3 w-24 rounded bg-white/5" />
      <div className="mt-3 h-5 w-2/3 rounded bg-white/5" />
      <div className="mt-2 h-3 w-1/3 rounded bg-white/5" />
    </div>
  );
}

export default function MeusEventosPage() {
  const router = useRouter();
  const { addToast } = useToast();

  const [eventos, setEventos] = useState<EventData[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Estado do Modal de Exclusão
  const [eventoParaExcluir, setEventoParaExcluir] = useState<EventData | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const fetchMeusEventos = useCallback(async () => {
    setCarregando(true);
    try {
      const { data } = await listMyEvents({ page: 1, pageSize: 50 });
      setEventos(data.data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        window.localStorage.removeItem('nectone:token');
        window.localStorage.removeItem('nectone:user');

        addToast({
          type: 'error',
          title: 'Sessão expirada',
          description: 'Faça login novamente para ver os seus eventos.',
        });
        router.push(routes.autenticacao.login);
        return;
      }

      addToast({
        type: 'error',
        title: 'Erro ao carregar eventos',
        description: 'Não foi possível buscar os seus eventos. Tente novamente.',
      });
    } finally {
      setCarregando(false);
    }
  }, [addToast, router]);

  useEffect(() => {
    fetchMeusEventos();
  }, [fetchMeusEventos]);

  // Executa a exclusão real via DELETE /events/:id
  const confirmarExclusao = async () => {
    if (!eventoParaExcluir) return;
    setExcluindo(true);

    try {
      await deleteEvent(eventoParaExcluir.id);

      setEventos((prev) => prev.filter((e) => e.id !== eventoParaExcluir.id));
      addToast({
        type: 'success',
        title: 'Evento excluído',
        description: `"${eventoParaExcluir.titulo}" foi excluído com sucesso.`,
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Erro ao excluir',
        description: 'Não foi possível excluir o evento. Tente novamente.',
      });
    } finally {
      setExcluindo(false);
      setEventoParaExcluir(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:pt-14">

      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold md:text-4xl">
            Meus <span className="text-nect-violet">Eventos</span>
          </h1>
          <p className="mt-1 text-sm text-nect-gray">
            Gerencie os eventos criados por você na plataforma NectOne.
          </p>
        </div>

        <Link
          href={routes.eventos.criar}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-nect-white shadow-lg shadow-nect-violet/20 transition-transform duration-200 hover:-translate-y-px active:translate-y-0"
        >
          <Plus className="size-4" />
          Criar novo evento
        </Link>
      </div>

      {/* Lista de Eventos */}
      <section className="mt-10">
        {carregando ? (
          <div className="grid gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </div>
        ) : eventos.length > 0 ? (
          <div className="grid gap-4">
            {eventos.map((evento) => (
              <div
                key={evento.id}
                className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-nect-border bg-nect-card/70 p-5 transition-colors duration-200 hover:border-nect-violet/50 md:flex-row md:items-center"
              >
                <Link href={routes.eventos.detalhe(evento.id)} className="cursor-pointer">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="rounded-full border border-nect-violet/20 bg-nect-violet/10 px-2.5 py-0.5 text-xs font-medium text-nect-lilac">
                      {evento.categoria}
                    </span>
                    {evento.status === 'draft' && (
                      <span className="rounded-full border border-nect-coral/30 bg-nect-coral/10 px-2.5 py-0.5 text-xs font-medium text-nect-coral">
                        Rascunho
                      </span>
                    )}
                    <span className="text-xs text-nect-gray">• {evento.local}</span>
                  </div>
                  <h3 className="font-heading text-lg font-extrabold text-nect-white">{evento.titulo}</h3>
                  <p className="mt-1 text-xs text-nect-gray">
                    Data: {new Date(evento.dataHora).toLocaleDateString('pt-BR')} às{' '}
                    {new Date(evento.dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </Link>

                <div className="flex w-full items-center gap-3 border-t border-nect-border pt-3 md:w-auto md:border-t-0 md:pt-0">
                  <Link
                    href={routes.eventos.editar(evento.id)}
                    className="cursor-pointer rounded-xl bg-white/5 px-4 py-2 text-xs font-semibold text-nect-white transition-colors duration-200 hover:bg-white/10"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => setEventoParaExcluir(evento)}
                    className="cursor-pointer rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-400 transition-colors duration-200 hover:bg-rose-500/20"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-nect-gray">
            <p className="font-heading text-lg font-extrabold text-nect-white">Ainda não criou nenhum evento</p>
            <p className="mt-1 text-sm">Crie o seu primeiro evento para começar a gerenciar na plataforma.</p>
            <Link
              href={routes.eventos.criar}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-nect-violet px-5 py-2 text-sm font-semibold text-nect-lilac transition-colors duration-200 hover:bg-nect-violet hover:text-nect-white"
            >
              <Plus className="size-4" />
              Criar meu primeiro evento
            </Link>
          </div>
        )}
      </section>

      {/* Modal de Confirmação de Exclusão (Real, sem confirm nativo) */}
      {eventoParaExcluir && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[24px] border border-nect-border bg-nect-card p-6 shadow-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in duration-200">
            <h3 className="font-heading text-xl font-extrabold text-nect-white">Excluir Evento</h3>
            <p className="mt-2 text-sm text-nect-gray">
              Tem certeza que deseja excluir o evento{' '}
              <strong className="text-nect-white">{eventoParaExcluir.titulo}</strong>? Esta ação não pode ser
              desfeita.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setEventoParaExcluir(null)}
                disabled={excluindo}
                className="cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-nect-gray transition-colors duration-200 hover:text-nect-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarExclusao}
                disabled={excluindo}
                className="cursor-pointer rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-nect-white shadow-lg shadow-rose-500/20 transition-colors duration-200 hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {excluindo ? 'Excluindo...' : 'Sim, excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
