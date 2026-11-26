# Agenda Clara — AV1 Backend e AV2 Frontend

Aplicação de gerenciamento de agendamentos com API REST em Node.js/Express e interface React. Usuários criam uma conta, autenticam-se com JWT e gerenciam seus próprios compromissos. Os dados ficam em SQLite e continuam disponíveis após reiniciar o backend.

## Requisitos

- Node.js 18 ou superior e npm.
- Uma ferramenta para requisições HTTP, como curl, Postman ou Insomnia (opcional para demonstração).

## Backend (AV1)

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edite `backend/.env` e substitua `JWT_SECRET` por uma chave aleatória com pelo menos 32 caracteres. Não compartilhe nem versione esse arquivo.

```powershell
npm run dev
```

A API ficará em `http://localhost:3000`; o arquivo SQLite `backend/data.sqlite` é criado automaticamente. `npm start` executa a mesma aplicação sem o recarregamento automático.

### Organização

- `src/routes`: definição dos endpoints.
- `src/controllers`: validação de entrada e respostas HTTP.
- `src/models`: modelos Sequelize e relação usuário/agendamentos.
- `src/middleware`: autenticação Bearer/JWT.
- `src/config`: conexão persistente com SQLite.
- `test`: testes de integração da API.

As tabelas são criadas pelo Sequelize ao iniciar o servidor. Nenhum dado de usuário é removido durante a inicialização normal.

### Endpoints

| Método | Endpoint | Acesso | Descrição |
|---|---|---|---|
| GET | `/api/health` | Público | Verifica se a API está ativa |
| POST | `/api/auth/register` | Público | Cadastra usuário (`name`, `email`, `password`) |
| POST | `/api/auth/login` | Público | Autentica e retorna JWT |
| GET | `/api/appointments` | JWT | Lista os agendamentos do usuário |
| GET | `/api/appointments/:id` | JWT | Consulta um agendamento |
| POST | `/api/appointments` | JWT | Cria (`title`, `scheduledAt`, `description` opcional) |
| PUT | `/api/appointments/:id` | JWT | Atualiza os dados do agendamento |
| DELETE | `/api/appointments/:id` | JWT | Exclui um agendamento |

O token deve ser enviado no cabeçalho `Authorization: Bearer <token>`. Cada usuário só pode consultar e alterar os próprios agendamentos. Senhas são armazenadas com hash bcrypt.

### Demonstração com curl

Com o servidor em execução, em outro terminal:

```powershell
$body = @{ name = "Ana Silva"; email = "ana@example.com"; password = "senha-segura-123" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/auth/register -ContentType "application/json" -Body $body

$credentials = @{ email = "ana@example.com"; password = "senha-segura-123" } | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/auth/login -ContentType "application/json" -Body $credentials
$token = $login.token
$headers = @{ Authorization = "Bearer $token" }

$appointment = @{ title = "Consulta de rotina"; description = "Levar exames"; scheduledAt = "2030-05-10T14:00:00.000Z" } | ConvertTo-Json
$created = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/appointments -Headers $headers -ContentType "application/json" -Body $appointment
$id = $created.appointment.id
Invoke-RestMethod -Method Get -Uri http://localhost:3000/api/appointments -Headers $headers
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/appointments/$id" -Headers $headers

$updated = @{ title = "Consulta atualizada"; description = "Confirmada"; scheduledAt = "2030-05-11T15:00:00.000Z" } | ConvertTo-Json
Invoke-RestMethod -Method Put -Uri "http://localhost:3000/api/appointments/$id" -Headers $headers -ContentType "application/json" -Body $updated
Invoke-RestMethod -Method Delete -Uri "http://localhost:3000/api/appointments/$id" -Headers $headers
```

Para demonstrar respostas de erro: repetir o cadastro com o mesmo e-mail (409), fazer login com senha incorreta (401), enviar uma requisição de agendamento sem `Authorization` (401) ou com uma data inválida (400).

### Testes

```powershell
cd backend
npm test
```

## Frontend (AV2)

Em outro terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Acesse `http://localhost:5173` ou `http://127.0.0.1:5173`. A variável `VITE_API_URL` define a URL base da API. `CLIENT_ORIGIN` aceita uma lista de origens separadas por vírgula; após alterá-la, reinicie o backend. O frontend oferece cadastro e login, envia o JWT nas chamadas protegidas e permite criar, listar, editar e excluir agendamentos. A interface indica carregamento, lista vazia, sucesso, erros de validação/autenticação e falhas de conexão. O botão “Sair” encerra a sessão local.

Para validar a compilação da interface:

```powershell
cd frontend
npm run build
```

## Fluxo para apresentação

1. Iniciar backend e frontend em terminais separados.
2. Criar uma conta pela interface e entrar com as credenciais.
3. Criar, consultar na lista, editar e excluir um agendamento.
4. Atualizar a página ou reiniciar a API e confirmar que os registros continuam persistidos.
5. Demonstrar uma falha (por exemplo, tentar login com senha incorreta) e usar “Sair”.
