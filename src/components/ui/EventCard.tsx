import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { EventData as ApiEventData } from '@/api/events';
import { routes } from '@/lib/routes'

export interface EventData extends ApiEventData {
  // Propriedade provisória para o preço (ainda não existe no modelo do backend)
  precoDisplay?: string;
}

interface EventCardProps {
  evento: EventData;
}

export default function EventCard({ evento }: EventCardProps) {
  // Extraindo dia, mês e hora da string ISO do backend
  const dataObj = new Date(evento.dataHora);
  const dia = dataObj.getDate().toString().padStart(2, '0');
  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const mes = meses[dataObj.getMonth()];
  const hora = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const precoFinal = evento.precoDisplay || 'Gratuito';

  return (
    <Link
      href={routes.eventos.detalhe(evento.id)}
      className="group block cursor-pointer overflow-hidden rounded-2xl border border-nect-border bg-nect-card shadow-[0_18px_40px_-28px_rgba(0,0,0,1)] transition-all duration-300 hover:-translate-y-1 hover:border-nect-violet"
    >

      {/* Imagem de Capa */}
      <div
        className="relative h-40 bg-cover bg-center"
        style={{
          backgroundImage: evento.imagemCapa
            ? `url(${evento.imagemCapa})`
            : 'linear-gradient(135deg, var(--color-nect-violet) 0%, var(--color-nect-lilac) 45%, var(--color-nect-coral) 100%)',
        }}
      >
        <span className="absolute left-3 top-3 rounded-full border border-nect-border bg-nect-bg/70 px-3 py-1 text-xs font-semibold text-nect-lilac backdrop-blur">
          {evento.categoria}
        </span>
      </div>

      {/* Detalhes do Evento */}
      <div className="p-5">
        <h3 className="line-clamp-2 font-heading text-lg font-bold leading-snug text-nect-white">
          {evento.titulo}
        </h3>
        <p className="mt-1 truncate text-sm text-nect-gray">{evento.local}</p>

        {/* Badges de Data e Hora */}
        <div className="mt-4 flex items-center gap-2 text-xs text-nect-gray">
          <span className="rounded-lg border border-nect-border bg-nect-bg px-2 py-1">
            {dia} {mes}
          </span>
          <span className="rounded-lg border border-nect-border bg-nect-bg px-2 py-1">{hora}</span>
        </div>

        {/* Preço e Botão de Ação */}
        <div className="mt-5 flex items-center justify-between">
          <span className={`text-sm font-semibold ${precoFinal === 'Gratuito' ? 'text-nect-coral' : 'text-nect-white'}`}>
            {precoFinal}
          </span>
          <span className="grid size-9 place-items-center rounded-full bg-nect-violet text-nect-white transition-shadow duration-300 group-hover:shadow-[0_8px_20px_-4px_rgba(108,77,246,.9)]">
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>

    </Link>
  );
}
