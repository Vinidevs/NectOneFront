# Contrato de API — Inscrições em Eventos

> **Status:** ⏳ Aguardando implementação no backend.
> **Front-end:** ✅ Código completo e isolado, pronto para ativar.
> **Ativação no Front:** trocar `NEXT_PUBLIC_ENABLE_REGISTRATIONS=false` para `true` no `.env.local` + reiniciar o `npm run dev`.

---

## 1. Criar Inscrição

**Rota:** `POST /events/:id/register`
**Autenticação:** ✅ Sim (Bearer token no header)

### Resposta de Sucesso (201 Created)
```json
{
  "id": "uuid-da-inscricao",
  "eventId": "uuid-do-evento",
  "userId": "uuid-do-usuario",
  "createdAt": "2026-10-21T18:00:00.000Z"
}