// Interface baseada na documentação do backend para o GET /events
export interface EventData {
  id: string;
  titulo: string;
  descricao?: string;
  categoria: string;
  dataHora: string; // Formato ISO 8601
  local: string;
  capacidade?: number;
  imagemCapa?: string | null;
  // Propriedade provisória para o preço (já que não veio na doc do backend, mas está no layout)
  precoDisplay?: string; 
}

interface EventCardProps {
  evento: EventData;
}

export default function EventCard({ evento }: EventCardProps) {
  // Extraindo dia, mês e hora da string ISO do backend
  const dataObj = new Date(evento.dataHora);
  const dia = dataObj.getDate().toString().padStart(2, '0');
  const meses = ['Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set'];
  const mes = meses[dataObj.getMonth()];
  const hora = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const precoFinal = evento.precoDisplay || 'Gratuito';

  return (
    <article className="group rounded-[20px] overflow-hidden bg-[#17161D] border border-[#2A2833] hover:border-[#6C4DF6] transition shadow-[0_18px_40px_-28px_rgba(0,0,0,1)] hover:-translate-y-1 duration-300">
      
      {/* Imagem de Capa */}
      <div 
        className="h-40 relative bg-cover bg-center"
        style={{
          backgroundImage: evento.imagemCapa 
            ? `url(${evento.imagemCapa})` 
            : 'linear-gradient(135deg, #6C4DF6 0%, #B8A8FF 45%, #FF6B5E 100%)'
        }}
      >
        <span className="absolute top-3 left-3 rounded-full bg-[#111014]/70 backdrop-blur px-3 py-1 text-xs font-semibold text-[#B8A8FF] border border-[#2A2833]">
          {evento.categoria}
        </span>
      </div>

      {/* Detalhes do Evento */}
      <div className="p-5">
        <h3 className="font-extrabold text-lg leading-snug text-[#FAFAFC] line-clamp-2">
          {evento.titulo}
        </h3>
        <p className="text-[#77747F] text-sm mt-1 truncate">
          {evento.local}
        </p>
        
        {/* Badges de Data e Hora */}
        <div className="mt-4 flex items-center gap-2 text-xs text-[#77747F]">
          <span className="rounded-lg bg-[#111014] border border-[#2A2833] px-2 py-1">
            {dia} {mes}
          </span>
          <span className="rounded-lg bg-[#111014] border border-[#2A2833] px-2 py-1">
            {hora}
          </span>
        </div>

        {/* Preço e Botão de Ação */}
        <div className="mt-5 flex items-center justify-between">
          <span className={`text-sm font-semibold ${precoFinal === 'Gratuito' ? 'text-[#FF6B5E]' : 'text-[#FAFAFC]'}`}>
            {precoFinal}
          </span>
          <button className="w-9 h-9 rounded-full bg-[#6C4DF6] grid place-items-center group-hover:shadow-[0_8px_20px_-4px_rgba(108,77,246,.9)] transition text-[#FAFAFC]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </button>
        </div>
      </div>
      
    </article>
  );
}