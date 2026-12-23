# TODO

## Inconsistências: chat (front ↔ back)

Encontradas ao mapear o fluxo do chat em 2026-12-23. Nada foi alterado ainda.

### 1. `updateChat` chama uma rota que não existe

- Front: `chatApi.updateChat` em `src/features/chat/api/chatApi.ts:37` e `updateChat` em `src/features/chat/api/queries/getChatApiServer.ts:42` fazem `PUT /chat/:id`.
- Back (`vegcom.be`): `src/chat/chat.controller.ts` não tem `PUT /chat/:id`. Só existe `PATCH /chat/:id/title`.
- Nenhum componente chama `updateChat` hoje, então é código morto.
- **Decidir:** remover as duas funções ou criar a rota no back.

### 2. O limite de chats diverge entre os módulos

- `vegcom.be/src/chat/chat.service.ts:34`: `POST /chat/create` usa **3** (free) / **10** (premium).
- `vegcom.be/src/ai/ai.service.ts:147`: `POST /ai/generate` (quando cria um chat novo) usa **10** fixo, sem olhar a assinatura.
- O fluxo principal do front cria chats via `/ai/generate`, então usuários free conseguem chegar a 10 chats.
- O `systemInstruction` do Broto (`vegcom.be/src/ai/dtos/schema.ts`) informa "10 vs 3" aos usuários.
- **Decidir:** qual é o limite correto e centralizar numa constante só.

### 3. `ChatGuard` não é usado

- `vegcom.be/src/chat/chat.guard.ts` existe, mas nenhum controller ou módulo usa. Todas as rotas usam o `AuthGuard`.
- **Decidir:** remover ou documentar por que existe.
