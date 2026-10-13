'use client'

import { useState, type FormEvent } from 'react'
import { TextField } from '@/components/ui/TextField'
import { TextArea } from '@/components/ui/TextArea'
import { Button } from '@/components/ui/Button'

export interface EventFormValues {
  titulo: string
  descricao: string
  categoria: string
  dataHora: string
  local: string
  capacidade: string
  imagemCapa: string
}

export const emptyEventForm: EventFormValues = {
  titulo: '',
  descricao: '',
  categoria: '',
  dataHora: '',
  local: '',
  capacidade: '',
  imagemCapa: '',
}

function isValidUrl(value: string) {
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

// Espelha o createEventSchema do backend (src/validators/event.validator.ts) para
// que o erro apareça no campo em vez de voltar como um 400 genérico.
function validate(form: EventFormValues) {
  const errors: Partial<Record<keyof EventFormValues, string>> = {}

  if (form.titulo.trim().length < 3) {
    errors.titulo = 'O título precisa ter no mínimo 3 caracteres.'
  }
  if (form.descricao.trim().length < 10) {
    errors.descricao = 'A descrição precisa ter no mínimo 10 caracteres.'
  }
  if (form.categoria.trim().length < 2) {
    errors.categoria = 'A categoria precisa ter no mínimo 2 caracteres.'
  }
  if (form.local.trim().length < 3) {
    errors.local = 'O local precisa ter no mínimo 3 caracteres.'
  }
  if (!form.dataHora) {
    errors.dataHora = 'Informe a data e horário do evento.'
  }
  if (form.capacidade && !Number.isInteger(Number(form.capacidade))) {
    errors.capacidade = 'A capacidade precisa ser um número inteiro.'
  } else if (form.capacidade && Number(form.capacidade) <= 0) {
    errors.capacidade = 'A capacidade precisa ser um número positivo.'
  }
  if (form.imagemCapa.trim() && !isValidUrl(form.imagemCapa.trim())) {
    errors.imagemCapa = 'Informe um URL válido (ex: https://exemplo.com/capa.jpg).'
  }

  return errors
}

interface EventFormProps {
  initialValues?: EventFormValues
  submitLabel: string
  isSubmitting?: boolean
  onSubmit: (values: EventFormValues) => void | Promise<void>
}

export function EventForm({ initialValues, submitLabel, isSubmitting, onSubmit }: EventFormProps) {
  const [form, setForm] = useState<EventFormValues>(initialValues ?? emptyEventForm)
  const [errors, setErrors] = useState<Partial<Record<keyof EventFormValues, string>>>({})

  function handleChange(field: keyof EventFormValues, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))

    // Limpa o erro do campo assim que o usuário começa a corrigi-lo — sem isso a
    // mensagem vermelha fica na tela mesmo depois do campo já estar válido.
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
      return
    }

    await onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        label="Título"
        placeholder="Nome do evento"
        value={form.titulo}
        onChange={(e) => handleChange('titulo', e.target.value)}
        error={errors.titulo}
      />

      <TextArea
        label="Descrição"
        placeholder="Conte do que se trata o evento"
        value={form.descricao}
        onChange={(e) => handleChange('descricao', e.target.value)}
        error={errors.descricao}
      />

      <TextField
        label="Categoria"
        placeholder="Ex: Tecnologia"
        value={form.categoria}
        onChange={(e) => handleChange('categoria', e.target.value)}
        error={errors.categoria}
      />

      <TextField
        label="Local"
        placeholder="Ex: Online, ou um endereço"
        value={form.local}
        onChange={(e) => handleChange('local', e.target.value)}
        error={errors.local}
      />

      <TextField
        label="Data e horário"
        type="datetime-local"
        value={form.dataHora}
        onChange={(e) => handleChange('dataHora', e.target.value)}
        error={errors.dataHora}
      />

      <TextField
        label="Capacidade (opcional)"
        type="number"
        placeholder="Número de vagas"
        value={form.capacidade}
        onChange={(e) => handleChange('capacidade', e.target.value)}
        error={errors.capacidade}
      />

      <TextField
        label="Imagem de capa (opcional)"
        placeholder="URL da imagem"
        value={form.imagemCapa}
        onChange={(e) => handleChange('imagemCapa', e.target.value)}
        error={errors.imagemCapa}
      />

      <Button type="submit" className="mt-2 w-full" isLoading={isSubmitting}>
        {submitLabel}
      </Button>
    </form>
  )
}
