# GreenSolutions

Aplicação em desenvolvimento para gestão administrativa e montagem de orçamentos da GreenSolutions.

## Contexto atual

O repositório está dividido em dois projetos:

- `GreenSolutions`: backend ASP.NET Core Web API com Entity Framework Core e MySQL.
- `GreenSolutions.FrontEnd`: frontend React + TypeScript criado com Vite.

Hoje a aplicação já cobre principalmente o módulo administrativo:

- cadastro e listagem de clientes;
- cadastro e listagem de empresas;
- cadastro e listagem de produtos;
- estrutura inicial para orçamentos.

Também já existem endpoints e modelos para orçamento, com cálculo de preço via `PricingService`.

## Estado funcional do projeto

O que já está estruturado:

- backend com controllers, models, migrations e Swagger;
- frontend com navegação por seções administrativas;
- integração HTTP com `axios`;
- conexão local entre Vite e backend ajustada para desenvolvimento.

O que ainda está incompleto:

- a rota de novo orçamento ainda não está conectada ao roteamento principal;
- a tela `BudgetCreatePage` ainda está vazia;
- há avisos de nullability no backend, mas o build passa.

## Como rodar localmente

### 1. Pré-requisitos

Instale:

- .NET SDK 10
- Node.js 24+
- MySQL

### 2. Banco de dados

O backend usa esta connection string em `GreenSolutions/appsettings.json`:

`server=localhost; database=GreenSolutions; User=root; Password=1234;`

Você pode:

- criar um banco `GreenSolutions` no seu MySQL com esse usuário/senha; ou
- ajustar a connection string para o seu ambiente.

Se quiser aplicar as migrations:

```powershell
dotnet ef database update --project .\GreenSolutions
```

### 3. Subir o backend

Na raiz do repositório:

```powershell
dotnet restore .\GreenSolutions\GreenSolutions.csproj
dotnet run --project .\GreenSolutions
```

O backend sobe em:

- `https://localhost:7093`

Swagger:

- `https://localhost:7093/swagger`

Se o HTTPS local reclamar de certificado:

```powershell
dotnet dev-certs https --trust
```

### 4. Subir o frontend

Em outro terminal:

```powershell
cd .\GreenSolutions.FrontEnd
npm install
npm run dev
```

Se o PowerShell bloquear `npm`, use:

```powershell
npm.cmd install
npm.cmd run dev
```

O frontend sobe em:

- `http://localhost:5173`

## Como a conexão front/back funciona em dev

O frontend usa `Vite proxy` para redirecionar chamadas de `/api` para:

- `https://localhost:7093`

Isso evita os problemas mais comuns de desenvolvimento local:

- CORS entre `5173` e `7093`;
- mismatch entre `http` e `https`;
- dependência de URL fixa no frontend.

## Rotas e endpoints principais

Frontend:

- `/administration/clients`
- `/administration/companies`
- `/administration/products`

API:

- `GET/POST/PUT/DELETE /api/Client`
- `GET/POST/PUT/DELETE /api/Company`
- `GET/POST/PUT/DELETE /api/Product`
- `GET /api/budgets/reference-data`
- `GET /api/budgets`
- `GET /api/budgets/{id}`
- `POST /api/budgets`

## Observações úteis

- O arquivo `GreenSolutions.FrontEnd/src/App.tsx` ainda é o template padrão do Vite, mas a aplicação real entra por `src/routes.tsx`.
- O item "Novo orçamento" já aparece na sidebar, mas a rota ainda não está registrada no roteador.
