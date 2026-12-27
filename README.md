# API de Gerenciamento de Tarefas com Anexos

Back-end completo em **Node.js (JavaScript puro / ESM)** e **Express** para gerenciamento de tarefas com suporte a anexos de **vídeos do YouTube** e **upload de imagens**, persistência em **SQLite** com migrations versionadas, autenticação **JWT (1 dia)** e tratamento global de erros com `AppError`.

---

## Arquitetura do Projeto

```text
.
├── src/
│   ├── configs/         # Variáveis de ambiente, JWT, upload e constantes
│   ├── database/        # Conexão SQLite, runner e migrations (.sql)
│   │   └── migrations/
│   ├── middleware/      # Auth JWT, validação, upload (multer) e erros globais
│   ├── routes/          # Rotas de auth, usuários, tarefas e anexos
│   ├── controllers/     # Camada HTTP (req/res) e delegação para services
│   ├── services/        # Regras de negócio, autorização e orquestração
│   ├── repositories/    # Queries SQLite isoladas
│   ├── providers/       # Hash (bcryptjs), JWT, YouTube parser e storage local
│   ├── utils/           # AppError.js, formatação de respostas e normalizadores
│   ├── app.js           # Configuração da instância do Express
│   └── server.js        # Inicialização e encerramento gracioso do servidor
├── tmp/                 # Destino dos uploads de imagens (.gitkeep incluído)
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Requisitos

- **Node.js** `>= 20.0.0`
- **npm** `>= 9.0.0`

---

## Instalação e Configuração

1. Instale as dependências:

```bash
npm install
```

2. Crie o arquivo `.env` a partir do `.env.example`:

```bash
cp .env.example .env
```

> No Windows (PowerShell):
> ```powershell
> Copy-Item .env.example .env
> ```

3. Ajuste as variáveis desejadas no `.env` (especialmente `JWT_SECRET` em produção).

4. Execute as migrations para criar as tabelas no SQLite:

```bash
npm run migrate
```

5. Inicie o servidor:

```bash
# Desenvolvimento (com reload automático via node --watch)
npm run dev

# Produção
npm start
```

O servidor iniciará em `http://localhost:3333` (ou na porta definida em `PORT`).

---

## Endpoints da API

### Saúde
- `GET /health` — verifica se a API está ativa

### Autenticação e Usuários
- `POST /auth/register` (alias: `POST /users`) — cadastra usuário e retorna `user` + `token` JWT (`1d`)
- `POST /auth/login` — autentica usuário e retorna `user` + `token` JWT (`1d`)
- `GET /auth/me` *(JWT obrigatório)* — retorna o perfil do usuário autenticado

### Tarefas *(JWT obrigatório)*
- `POST /tasks` — cria uma tarefa (`title`, `description`, `status`: `pending` | `in_progress` | `done`)
- `GET /tasks` — lista apenas as tarefas do usuário autenticado (suporta `?status=pending`)
- `GET /tasks/:id` — retorna detalhes da tarefa e seus anexos (apenas dono)
- `PATCH /tasks/:id` — atualiza `title`, `description` e/ou `status` (apenas dono)
- `DELETE /tasks/:id` — exclui a tarefa e remove do disco as imagens anexadas (apenas dono)

### Anexos *(JWT obrigatório)*
- `POST /tasks/:id/attachments/youtube` — adiciona link do YouTube (`youtube.com/watch`, `youtu.be`, `youtube.com/shorts`)
- `POST /tasks/:id/attachments/image` — faz upload de imagem (`multipart/form-data`, campo `image`, tipos `jpeg`, `png`, `webp`)
- `GET /tasks/:id/attachments/:attachmentId/file` — baixa/exibe a imagem com validação de dono
- `DELETE /tasks/:id/attachments/:attachmentId` — remove o anexo (e apaga o arquivo do disco se for imagem)

---

## Exemplos de uso com `curl`

> **Dica:** Os exemplos abaixo usam `bash`. No PowerShell, substitua `curl` por `curl.exe` ou ajuste as aspas.

### 1. Cadastrar usuário

```bash
curl -X POST http://localhost:3333/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Silva",
    "email": "maria@example.com",
    "password": "senha-segura-123"
  }'
```

### 2. Fazer login (JWT válido por 1 dia)

```bash
curl -X POST http://localhost:3333/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maria@example.com",
    "password": "senha-segura-123"
  }'
```

Exporte o token retornado para facilitar os próximos comandos:

```bash
export TOKEN="COLE_O_TOKEN_JWT_AQUI"
```

### 3. Criar uma tarefa

```bash
curl -X POST http://localhost:3333/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Estudar Node.js e Express",
    "description": "Revisar middleware global de erros e SQLite",
    "status": "in_progress"
  }'
```

### 4. Listar tarefas do usuário autenticado

```bash
curl -X GET http://localhost:3333/tasks \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Anexar vídeo do YouTube

```bash
curl -X POST http://localhost:3333/tasks/1/attachments/youtube \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "url": "https://youtu.be/dQw4w9WgXcQ"
  }'
```

### 6. Fazer upload de imagem

```bash
curl -X POST http://localhost:3333/tasks/1/attachments/image \
  -H "Authorization: Bearer $TOKEN" \
  -F "image=@/caminho/para/sua-imagem.png"
```

### 7. Remover um anexo

```bash
curl -X DELETE http://localhost:3333/tasks/1/attachments/1 \
  -H "Authorization: Bearer $TOKEN"
```

### 8. Testar erro padronizado com `AppError`

Exemplo enviando uma URL do YouTube inválida:

```bash
curl -X POST http://localhost:3333/tasks/1/attachments/youtube \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "url": "https://vimeo.com/123456"
  }'
```

Resposta esperada (`400 Bad Request`):

```json
{
  "status": "error",
  "error": "INVALID_YOUTUBE_URL",
  "message": "URL do YouTube inválida. Use um link no formato youtube.com/watch?v=..., youtu.be/... ou youtube.com/shorts/...",
  "details": {
    "url": "https://vimeo.com/123456",
    "supportedFormats": [
      "https://www.youtube.com/watch?v=VIDEO_ID",
      "https://youtu.be/VIDEO_ID",
      "https://www.youtube.com/shorts/VIDEO_ID"
    ]
  }
}
```
