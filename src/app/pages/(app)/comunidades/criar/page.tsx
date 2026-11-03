'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createCommunity, type CommunityFieldIssues } from '@/api/communities'
import { OrganizerRoute } from '@/components/auth/OrganizerRoute'
import {
  CommunityForm,
  communityIssuesParaErros,
  toCommunityPayload,
  type CommunityFormErrors,
  type CommunityFormValues,
} from '@/components/comunidades/CommunityForm'
import { EventFormPage } from '@/components/eventos/EventFormPage'
import { useToast } from '@/components/ui/ToastProvider'
import { lerErroDaApi } from '@/lib/apiError'
import { routes } from '@/lib/routes'

export default function CriarComunidadePage() {
  return (
    <OrganizerRoute>
      <CriarComunidade />
    </OrganizerRoute>
  )
}

function CriarComunidade() {
  const router = useRouter()
  const { addToast } = useToast()
  const [enviando, setEnviando] = useState(false)
  const [serverErrors, setServerErrors] = useState<CommunityFormErrors>({})

  async function criar(values: CommunityFormValues) {
    setEnviando(true)
    setServerErrors({})

    try {
      const { data } = await createCommunity(toCommunityPayload(values))
      addToast({
        type: 'success',
        title: 'Comunidade criada!',
        description: 'Ela já aparece na listagem. Agora é só vincular os seus eventos.',
      })
      router.push(routes.gestaoComunidade(data.id))
    } catch (error) {
      const { message, issues } = lerErroDaApi<CommunityFieldIssues>(error)
      setServerErrors(communityIssuesParaErros(issues))
      addToast({
        type: 'error',
        title: 'Não foi possível criar a comunidade',
        description: message ?? 'Verifique os dados e tente novamente.',
      })
      setEnviando(false)
    }
  }

  return (
    <EventFormPage title="Criar comunidade" backHref={routes.minhasComunidades}>
      <CommunityForm
        submitLabel="Criar comunidade"
        isSubmitting={enviando}
        serverErrors={serverErrors}
        onSubmit={criar}
        onCancel={() => router.push(routes.minhasComunidades)}
        onInvalid={() =>
          addToast({
            type: 'error',
            title: 'Revise os campos destacados',
            description: 'Alguns campos precisam ser corrigidos antes de continuar.',
          })
        }
      />
    </EventFormPage>
  )
}
