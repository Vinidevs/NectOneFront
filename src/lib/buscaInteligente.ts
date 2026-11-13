/**
 * Busca em linguagem natural da vitrine: "shows grátis em Sobral no fim de
 * semana" vira categoria Shows + gratuito + cidade Sobral + fim de semana.
 * É um interpretador de regras (sem serviço externo): reconhece período,
 * preço, proximidade, lotação, popularidade, categoria e cidade; o que
 * sobra da frase vira o termo de busca textual.
 */

export type Quando = 'proximos' | 'hoje' | 'amanha' | 'fim-de-semana' | 'semana' | 'mes' | 'realizados' | 'todos'

export interface Interpretacao {
  termo: string
  categoria?: string
  local?: string
  quando?: Quando
  gratuito?: boolean
  perto?: boolean
  comVagas?: boolean
  emAlta?: boolean
}

/** Sem acento e em minúsculas, para "Grátis" e "gratis" baterem igual. */
export function normalizar(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

// Só palavras genéricas viram categoria. Nomes específicos ("hackathon",
// "festival", "corrida") ficam no termo: buscam pelo título, que é mais preciso.
const SINONIMOS_CATEGORIA: Record<string, string[]> = {
  Shows: ['shows?', 'musicas?', 'musical', 'musicais', 'festas?'],
  Esportes: ['esportes?', 'esportivos?', 'esportivas?'],
  Cultura: ['cultura', 'culturais', 'cultural', 'artes?'],
  Tecnologia: ['tecnologia', 'tech', 'programacao', 'ti'],
  Gastronomia: ['gastronomia', 'gastronomicos?', 'gastronomicas?', 'comidas?', 'culinaria'],
}

const REGRAS_QUANDO: [Quando, RegExp][] = [
  ['hoje', /\b(hoje( a noite)?|esta noite|essa noite|agora)\b/],
  ['amanha', /\bamanha\b/],
  ['fim-de-semana', /\b((neste|nesse|no|este|esse|proximo) )?(fim de semana|final de semana|fds|sabado|domingo)\b/],
  ['semana', /\b((nesta|nessa|esta|essa) semana|(nos )?proximos 7 dias)\b/],
  ['mes', /\b((neste|nesse|este|esse) mes|(nos )?proximos 30 dias)\b/],
  ['realizados', /\b(que (ja )?(aconteceram|passaram)|ja realizados?|passados)\b/],
]

const PALAVRAS_VAZIAS = new Set(
  'eventos evento de do da dos das em no na nos nas para pra e com que o a os as um uma uns umas quero queria algum alguma algo coisa coisas tem tenha rolando acontecendo ir ver me mim pro pela pelo por aqui sobre perto'.split(
    ' ',
  ),
)

function escaparRegex(texto: string) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * `locais` são as cidades com eventos ("Sobral, CE"): a frase precisa citar
 * só o nome ("em Sobral"). Devolve null quando não reconheceu nenhum filtro,
 * e a busca segue como texto puro.
 */
export function interpretarBusca(frase: string, locais: string[]): Interpretacao | null {
  let resto = ` ${normalizar(frase).replace(/[!?.;]/g, ' ')} `
  const achado: Interpretacao = { termo: '' }
  const tirar = (regex: RegExp) => {
    const bateu = regex.test(resto)
    if (bateu) resto = resto.replace(regex, ' ')
    return bateu
  }

  if (tirar(/\b(gratis|gratuitos?|gratuitas?|de graca|sem custo|free)\b/)) achado.gratuito = true
  if (tirar(/\b(perto( de mim| daqui)?|proximos? (de mim|daqui)|por aqui|na minha regiao|nas proximidades|ao redor)\b/))
    achado.perto = true
  if (tirar(/\b(com vagas?|que ainda (tem|tenha) vagas?|ainda da tempo|disponiveis)\b/)) achado.comVagas = true
  if (tirar(/\b(em alta|populares?|bombando|mais procurados?|famosos?)\b/)) achado.emAlta = true

  for (const [quando, regra] of REGRAS_QUANDO) {
    if (tirar(regra)) {
      achado.quando = quando
      break
    }
  }

  // Cidade: a mais longa primeiro ("Juazeiro do Norte" antes de "Juazeiro").
  const cidades = [...locais].sort((a, b) => b.length - a.length)
  for (const local of cidades) {
    const cidade = normalizar(local.split(',')[0].trim())
    if (cidade.length < 3) continue
    if (tirar(new RegExp(`\\b((em|no|na|de|do|da) )?${escaparRegex(cidade)}\\b`))) {
      achado.local = local
      break
    }
  }

  for (const [categoria, sinonimos] of Object.entries(SINONIMOS_CATEGORIA)) {
    if (tirar(new RegExp(`\\b(${sinonimos.join('|')})\\b`))) {
      achado.categoria = categoria
      break
    }
  }

  // O que sobrou volta com a grafia original (acentos), porque a busca no
  // banco compara o texto como foi escrito.
  const sobras = resto.split(/\s+/).filter((palavra) => palavra && !PALAVRAS_VAZIAS.has(palavra))
  const originais = frase.split(/\s+/).map((token) => ({ token: token.replace(/[!?.;,]/g, ''), usado: false }))
  achado.termo = sobras
    .map((palavra) => {
      const original = originais.find((o) => !o.usado && normalizar(o.token) === palavra)
      if (!original) return palavra
      original.usado = true
      return original.token
    })
    .join(' ')

  const reconheceu =
    achado.gratuito || achado.perto || achado.comVagas || achado.emAlta || achado.quando || achado.local || achado.categoria
  return reconheceu ? achado : null
}

/** Faixa de datas (ISO, no fuso de quem usa) de cada período; null = sem limite. */
export function faixaDoQuando(quando: Quando, agora = new Date()): { dataInicio?: string; dataFim?: string } {
  const inicioDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const fimDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)
  const somarDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

  switch (quando) {
    case 'hoje':
      return { dataInicio: agora.toISOString(), dataFim: fimDoDia(agora).toISOString() }
    case 'amanha': {
      const amanha = somarDias(agora, 1)
      return { dataInicio: inicioDoDia(amanha).toISOString(), dataFim: fimDoDia(amanha).toISOString() }
    }
    case 'fim-de-semana': {
      // Sábado e domingo; em pleno fim de semana, de agora até o fim do domingo.
      const dia = agora.getDay() // 0 = domingo, 6 = sábado
      if (dia === 0) return { dataInicio: agora.toISOString(), dataFim: fimDoDia(agora).toISOString() }
      if (dia === 6) return { dataInicio: agora.toISOString(), dataFim: fimDoDia(somarDias(agora, 1)).toISOString() }
      const sabado = inicioDoDia(somarDias(agora, 6 - dia))
      return { dataInicio: sabado.toISOString(), dataFim: fimDoDia(somarDias(sabado, 1)).toISOString() }
    }
    case 'semana':
      return { dataInicio: agora.toISOString(), dataFim: fimDoDia(somarDias(agora, 7)).toISOString() }
    case 'mes':
      return {
        dataInicio: agora.toISOString(),
        dataFim: new Date(agora.getFullYear(), agora.getMonth() + 1, 0, 23, 59, 59, 999).toISOString(),
      }
    default:
      return {}
  }
}

export const ROTULO_QUANDO: Record<Quando, string> = {
  proximos: 'Próximos',
  hoje: 'Hoje',
  amanha: 'Amanhã',
  'fim-de-semana': 'Fim de semana',
  semana: 'Esta semana',
  mes: 'Este mês',
  realizados: 'Já realizados',
  todos: 'Qualquer data',
}
