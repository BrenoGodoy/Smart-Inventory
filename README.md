# Smart Inventory

Sistema simples e profissional de **controle de estoque** para pequenas empresas, desenvolvido como projeto fullstack para portfólio no GitHub.

Cobre o essencial do dia a dia: autenticação, produtos, categorias, movimentações com regras de negócio, alertas de estoque baixo e um dashboard com gráficos.

---

## Preview

### Login

![Tela de login](docs/preview/login.png)

### Dashboard

![Dashboard com métricas e gráfico de estoque por categoria](docs/preview/dashboard.png)

### Movimentações de estoque

![Listagem de movimentações de estoque](docs/preview/movements.png)

---

## Stack

**Backend**
- Python 3.12
- FastAPI (Swagger automático)
- SQLAlchemy 2.0 + Alembic (migrations)
- PostgreSQL
- Pydantic v2 (validações)
- JWT (python-jose) + hash de senha (passlib/bcrypt)

**Frontend**
- Angular 17 (standalone components)
- Angular Material
- TypeScript + RxJS
- Chart.js (gráfico de estoque por categoria)

**Infra**
- Docker + Docker Compose (frontend, backend, postgres)
- Nginx servindo o build do Angular e fazendo proxy de `/api` para o backend

---

## Funcionalidades

1. **Login com JWT** e usuário admin criado automaticamente no seed.
2. **CRUD de categorias** — nome e descrição.
3. **CRUD de produtos** — nome, SKU, categoria, preço de custo, preço de venda, quantidade atual, estoque mínimo e status (`ACTIVE` / `INACTIVE`).
4. **Movimentações de estoque** — `INBOUND` / `OUTBOUND`, produto, quantidade, motivo e data.
5. **Regras de negócio**
   - Entrada aumenta o estoque; saída reduz.
   - Saída maior que o estoque disponível é bloqueada.
   - Produto entra em alerta quando `quantidade <= estoque mínimo`.
6. **Dashboard** — total de produtos, produtos com estoque baixo, valor total em estoque, últimas movimentações e gráfico por categoria.
7. **Filtros** — por categoria, status e estoque baixo (produtos); por tipo e produto (movimentações).
8. **Interface moderna e responsiva** com Angular Material.
9. **Documentação Swagger** gerada automaticamente pelo FastAPI.

---

## Arquitetura

O backend segue uma arquitetura em camadas:

```
backend/app/
├── api/            # Routers FastAPI (HTTP) + dependências
├── services/       # Regras de negócio
├── repositories/   # Acesso ao banco
├── schemas/        # Modelos Pydantic (validação / serialização)
├── models/         # Modelos SQLAlchemy ORM
├── core/           # config, database, security, exceptions
└── db/             # script de seed
```

Módulos: `auth`, `users`, `categories`, `products`, `stock_movements`, `dashboard`.

---

## Como rodar com Docker (recomendado)

### Pré-requisitos
- Docker e Docker Compose instalados.

### Passos

1. Clone o repositório e copie o arquivo de ambiente:

```bash
cp .env.example .env
```

2. (Opcional) Edite o `.env` para alterar credenciais do admin ou o secret do JWT.

3. Suba tudo com build:

```bash
docker compose up --build
```

Na primeira execução, o backend automaticamente:
- aguarda o PostgreSQL ficar pronto,
- executa as migrations do Alembic,
- popula o banco (usuário admin, categorias, produtos e movimentações).

### Acesso

| Serviço        | URL                                |
| -------------- | ---------------------------------- |
| Frontend       | http://localhost:4200              |
| Backend API    | http://localhost:8000              |
| Swagger        | http://localhost:8000/docs         |
| ReDoc          | http://localhost:8000/redoc        |
| PostgreSQL     | localhost:5432                     |

### Login padrão

```
email:    admin@smartinventory.com
senha:    admin123
```

> Se a porta `5432` já estiver em uso no seu computador (por exemplo, outro PostgreSQL local),
> defina `DB_PORT` no `.env` para uma porta livre, como `5433`.

Para parar os containers:

```bash
docker compose down
```

Para remover também o volume do banco:

```bash
docker compose down -v
```

---

## Rodando localmente (sem Docker)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # defina POSTGRES_HOST=localhost

# Com PostgreSQL rodando e o banco criado:
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload
```

API: http://localhost:8000 — Docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm start
```

App: http://localhost:4200 (usa `http://localhost:8000/api/v1` em desenvolvimento).

---

## Visão geral da API

Todos os endpoints usam o prefixo `/api/v1`. Todas as rotas, exceto `auth/login`, exigem token Bearer.

| Método | Endpoint                  | Descrição                         |
| ------ | ------------------------- | --------------------------------- |
| POST   | `/auth/login`             | Autentica e retorna JWT           |
| GET    | `/auth/me`                | Perfil do usuário logado          |
| GET    | `/categories`             | Listar categorias                 |
| POST   | `/categories`             | Criar categoria                   |
| PUT    | `/categories/{id}`        | Atualizar categoria               |
| DELETE | `/categories/{id}`        | Excluir categoria                 |
| GET    | `/products`               | Listar produtos (com filtros)     |
| POST   | `/products`               | Criar produto                     |
| PUT    | `/products/{id}`          | Atualizar produto                 |
| DELETE | `/products/{id}`          | Excluir produto                   |
| GET    | `/stock-movements`        | Listar movimentações (com filtros)|
| POST   | `/stock-movements`        | Registrar movimentação            |
| GET    | `/dashboard/summary`      | Métricas do dashboard             |

Filtros de produtos: `category_id`, `status`, `low_stock`, `search`.

---

## Migrations do banco

As migrations são gerenciadas com Alembic.

```bash
cd backend
# Criar nova migration após alterar os models
alembic revision --autogenerate -m "descreva a alteração"
# Aplicar migrations
alembic upgrade head
```

---

## Estrutura do projeto

```
Smart-Inventory/
├── backend/                # Aplicação FastAPI
│   ├── alembic/            # migrations
│   ├── app/
│   ├── Dockerfile
│   ├── entrypoint.sh
│   └── requirements.txt
├── docs/
│   └── preview/            # Screenshots do README
├── frontend/               # Aplicação Angular
│   ├── src/
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
├── .env.example
└── README.md
```

---
