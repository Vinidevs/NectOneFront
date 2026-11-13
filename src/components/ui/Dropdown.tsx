'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface OpcaoDropdown<T extends string | number> {
  valor: T
  rotulo: string
  /** Texto curto embaixo do rótulo, na lista. */
  descricao?: string
  /** Versão curta mostrada no botão fechado, onde o espaço é menor. */
  curto?: string
}

interface DropdownProps<T extends string | number> {
  /** Nome do filtro ("Quando", "Categoria"): aparece pequeno acima do valor e no leitor de tela. */
  rotulo: string
  icone?: LucideIcon
  valor: T
  opcoes: OpcaoDropdown<T>[]
  onChange: (valor: T) => void
  /** Valor "neutro": quando outro está escolhido, o botão fica destacado. */
  padrao?: T
  className?: string
}

/**
 * Select moderno da marca: botão compacto com rótulo + valor e uma lista
 * flutuante com check. Teclado: setas abrem e navegam, Enter escolhe, Esc
 * fecha. A lista abre para o lado que tiver espaço.
 */
export function Dropdown<T extends string | number>({
  rotulo,
  icone: Icone,
  valor,
  opcoes,
  onChange,
  padrao,
  className,
}: DropdownProps<T>) {
  const [aberto, setAberto] = useState(false)
  const [ativo, setAtivo] = useState(0)
  const [alinharDireita, setAlinharDireita] = useState(false)
  const raiz = useRef<HTMLDivElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const id = useId()

  const atual = opcoes.find((o) => o.valor === valor) ?? opcoes[0]
  const destacado = padrao !== undefined && valor !== padrao

  useEffect(() => {
    if (!aberto) return
    const fechar = (e: MouseEvent) => !raiz.current?.contains(e.target as Node) && setAberto(false)
    document.addEventListener('mousedown', fechar)
    return () => document.removeEventListener('mousedown', fechar)
  }, [aberto])

  useEffect(() => {
    if (aberto) lista.current?.children[ativo]?.scrollIntoView({ block: 'nearest' })
  }, [aberto, ativo])

  function abrir() {
    const caixa = raiz.current?.getBoundingClientRect()
    setAlinharDireita(Boolean(caixa && caixa.left > window.innerWidth / 2))
    setAtivo(Math.max(opcoes.findIndex((o) => o.valor === valor), 0))
    setAberto(true)
  }

  function escolher(indice: number) {
    onChange(opcoes[indice].valor)
    setAberto(false)
  }

  function teclado(e: KeyboardEvent) {
    if (!aberto) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        abrir()
      }
      return
    }
    if (e.key === 'Escape' || e.key === 'Tab') setAberto(false)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setAtivo((i) => Math.min(i + 1, opcoes.length - 1))
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setAtivo((i) => Math.max(i - 1, 0))
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      escolher(ativo)
    }
  }

  return (
    <div ref={raiz} className={cn('relative min-w-0', className)}>
      <button
        type="button"
        onClick={() => (aberto ? setAberto(false) : abrir())}
        onKeyDown={teclado}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={`${id}-lista`}
        aria-label={`${rotulo}: ${atual?.rotulo}`}
        aria-activedescendant={aberto ? `${id}-${ativo}` : undefined}
        className={cn(
          'flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all duration-200',
          destacado
            ? 'border-nect-violet/60 bg-nect-violet/10 hover:bg-nect-violet/15'
            : 'border-nect-border bg-nect-bg/80 hover:border-nect-violet/40',
          aberto && 'border-nect-violet ring-2 ring-nect-violet/20',
        )}
      >
        {Icone && <Icone className={cn('size-4 shrink-0', destacado ? 'text-nect-lilac' : 'text-nect-gray')} />}
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-medium uppercase leading-none tracking-wider text-nect-gray">{rotulo}</span>
          <span className="mt-1 block truncate text-[13px] font-semibold leading-none text-nect-white">{atual?.curto ?? atual?.rotulo}</span>
        </span>
        <ChevronDown className={cn('size-4 shrink-0 text-nect-gray transition-transform duration-200', aberto && 'rotate-180')} />
      </button>

      {aberto && (
        <ul
          ref={lista}
          id={`${id}-lista`}
          role="listbox"
          aria-label={rotulo}
          className={cn(
            'absolute top-[calc(100%+6px)] z-50 max-h-72 w-max min-w-full max-w-[min(18rem,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-nect-border bg-nect-card p-1.5 shadow-2xl shadow-black/60 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 duration-150',
            alinharDireita ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
          )}
        >
          {opcoes.map((opcao, i) => {
            const selecionada = opcao.valor === valor
            return (
              <li
                key={String(opcao.valor)}
                id={`${id}-${i}`}
                role="option"
                aria-selected={selecionada}
                onMouseEnter={() => setAtivo(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => escolher(i)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                  i === ativo ? 'bg-white/[0.06]' : '',
                  selecionada ? 'text-nect-white' : 'text-nect-white/80',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className={cn('block whitespace-nowrap', selecionada && 'font-semibold')}>{opcao.rotulo}</span>
                  {opcao.descricao && <span className="block text-xs text-nect-gray">{opcao.descricao}</span>}
                </span>
                <Check className={cn('size-4 shrink-0 text-nect-violet', !selecionada && 'invisible')} />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
