'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { SegmentedControl } from '@/components/ui/SegmentedControl'

interface Step3Props {
  formData: { role: string; acceptedTerms: boolean }
  onChange: (field: string, value: string | boolean) => void
  onSubmit: () => void
  onBack: () => void
  isSubmitting?: boolean
}

export function Step3Terms({ formData, onChange, onSubmit, onBack, isSubmitting }: Step3Props) {
  // O erro dos termos agora vive apenas aqui
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.acceptedTerms) {
      setError('Você precisa aceitar os Termos de Uso para continuar.')
      return
    }

    setError('')
    onSubmit() // Avisa o maestro que o cadastro foi concluído com sucesso!
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Etapa 3 — Tipo de Conta</h1>
        <p className="text-sm text-nect-gray">Selecione o perfil e aceite os termos.</p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-nect-white">Eu quero</label>
        <SegmentedControl
          options={[
            { label: 'Participar de eventos', value: 'participante' },
            { label: 'Organizar eventos', value: 'organizador' },
          ]}
          value={formData.role}
          onChange={(value) => onChange('role', value)}
        />
      </div>

      <Checkbox
        id="terms"
        checked={formData.acceptedTerms}
        onChange={(e) => {
          onChange('acceptedTerms', e.target.checked)
          if (error) setError('')
        }}
        error={error}
        label={
          <>
            Li e aceito os{' '}
            <a href="#" className="text-nect-lilac hover:text-nect-white underline font-medium">
              Termos de Uso
            </a>{' '}
            e a Política de Privacidade.
          </>
        }
      />

      <div className="mt-2 flex gap-3">
        <Button type="button" variant="secondary" onClick={onBack} disabled={isSubmitting}>
          Voltar
        </Button>
        <Button type="submit" variant="gradient" className="flex-1" isLoading={isSubmitting}>
          Finalizar Cadastro
        </Button>
      </div>
    </form>
  )
}
