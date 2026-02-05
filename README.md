<div align="center">

# SIGAC - Sistema Integrado de Gestao de Alunos e Alojamento do CENCAL

<br/>

![Spring Boot](https://img.shields.io/badge/Spring%20Boot%203.5.9-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java%2021-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![React](https://img.shields.io/badge/React%2018-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript%205.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL%208.x-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS%203.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite%205-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Maven](https://img.shields.io/badge/Maven-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger%20OpenAPI-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)

<br/>

**Sistema web completo para gestao centralizada de alunos, alojamento, faturacao e operacoes do CENCAL.**

[Sobre o Projeto](#-sobre-o-projeto) |
[Funcionalidades](#-funcionalidades) |
[Arquitetura](#-arquitetura) |
[Instalacao](#-instalacao-e-configuracao) |
[API](#-documentacao-da-api) |
[Base de Dados](#-base-de-dados) |
[Equipa](#-equipa)

</div>

---

## Sobre o Projeto

O **SIGAC** e um sistema web integrado desenvolvido para o **CENCAL** (Centro de Formacao Profissional para a Industria Ceramica), destinado a gestao centralizada de todas as operacoes relacionadas com alunos e alojamento.

### Objetivos

- Integrar todos os processos administrativos e operacionais do CENCAL num unico sistema
- Garantir seguranca e rastreabilidade atraves de autenticacao JWT e registos de auditoria
- Oferecer uma interface moderna e intuitiva com perfis diferenciados por funcao
- Automatizar a geracao de relatorios e documentos PDF
- Controlar a ocupacao de quartos e camas em tempo real

### Links

| Recurso | URL |
|---------|-----|
| Ambiente de Teste | https://dorm-buddy-core.lovable.app/ |
| Gestao do Projeto | https://github.com/users/HenriqueLondon/projects/5 |
| Swagger/API Docs | `http://localhost:8080/swagger-ui.html` (local) |

---

## Funcionalidades

### Por Modulo

| Modulo | Funcionalidades |
|--------|----------------|
| **Gestao de Alunos** | Registo, edicao, pesquisa (nome/NIF/curso), consulta de historico, check-in/check-out |
| **Gestao de Quartos** | Criar/editar quartos, definir capacidade e genero, estados (Disponivel/Indisponivel/Manutencao) |
| **Gestao de Camas** | Associar camas a quartos, controlar ocupacao, identificacao individual |
| **Alocacao de Quartos** | Atribuir alunos a camas, check-in/check-out, historico de alocacoes |
| **Pagamentos** | Registar pagamentos, confirmar recebimento, filtrar por estado/aluno/curso |
| **Rececao** | Formulario de check-in com dados de faturacao, dados pessoais e observacoes |
| **Relatorios** | Geracao automatica de PDFs, relatorios de limpeza, exportacao de dados |
| **Auditoria** | Log completo de todas as acoes dos utilizadores, exportacao em PDF |
| **Gestao de Utilizadores** | CRUD de utilizadores, ativacao/desativacao, atribuicao de roles |

### Controlo de Acesso por Role

O sistema implementa 5 perfis com permissoes diferenciadas:

| Role | Menus Disponiveis | Descricao |
|------|-------------------|-----------|
| **ADMIN** | Ocupacao, Quartos, Formandos, Pagamentos, Historico, Relatorios, Limpeza, Utilizadores | Acesso total ao sistema |
| **ADMINISTRACAO** | Ocupacao, Quartos, Formandos | Gestao administrativa |
| **RECECAO** | Ocupacao, Quartos, Formandos | Operacoes de rececao e check-in |
| **CONTABILIDADE** | Pagamentos, Ocupacao, Relatorios, Historico | Gestao financeira |
| **LIMPEZA** | Ocupacao | Visualizacao de ocupacao para limpeza |

---

## Arquitetura

### Visao Geral

```
                         SIGAC - Arquitetura do Sistema

    +------------------+          HTTPS/REST           +------------------+
    |                  |  <-------------------------->  |                  |
    |   Frontend       |        JWT Bearer Token        |    Backend       |
    |   React + TS     |                                |   Spring Boot    |
    |   (Porta 5173)   |                                |   (Porta 8080)   |
    |                  |                                |                  |
    +------------------+                                +--------+---------+
    |  React Router    |                                | Spring Security  |
    |  React Query     |                                | JWT Filter       |
    |  Tailwind CSS    |                                | Controllers (12) |
    |  shadcn/ui       |                                | Services (11)    |
    |  React Hook Form |                                | Repositories     |
    |  Zod Validation  |                                | JPA/Hibernate    |
    +------------------+                                +--------+---------+
                                                                 |
                                                                 | JDBC
                                                                 |
                                                        +--------+---------+
                                                        |                  |
                                                        |     MySQL 8.x   |
                                                        |   9 Tabelas      |
                                                        |   Triggers       |
                                                        |   FK Constraints |
                                                        |                  |
                                                        +------------------+
```

### Stack Tecnologica

#### Backend

| Tecnologia | Versao | Utilizacao |
|-----------|--------|-----------|
| Java | 21 | Linguagem principal |
| Spring Boot | 3.5.9 | Framework web |
| Spring Security | 6.x | Autenticacao e autorizacao |
| Spring Data JPA | 3.x | Persistencia de dados |
| Hibernate | 6.x | ORM (Object-Relational Mapping) |
| JWT (jjwt) | 0.11.5 | Tokens de autenticacao |
| Lombok | latest | Reducao de boilerplate |
| iText PDF | 5.5.13.3 | Geracao de relatorios PDF |
| Springdoc OpenAPI | 2.3.0 | Documentacao Swagger da API |
| MySQL Connector | latest | Driver de base de dados |
| Maven | 3.x | Gestao de dependencias e build |

#### Frontend

| Tecnologia | Versao | Utilizacao |
|-----------|--------|-----------|
| React | 18.3.1 | Biblioteca UI |
| TypeScript | 5.8.3 | Tipagem estatica |
| Vite | 5.4.19 | Build tool e dev server |
| Tailwind CSS | 3.4.17 | Framework CSS utility-first |
| shadcn/ui | latest | Biblioteca de componentes (60+) |
| Radix UI | latest | Primitivas de UI acessiveis |
| React Router | 6.30.1 | Navegacao SPA |
| React Query | 5.83.0 | Gestao de estado do servidor |
| React Hook Form | 7.61.1 | Gestao de formularios |
| Zod | 3.25.76 | Validacao de schemas |
| Recharts | 2.15.4 | Graficos e visualizacoes |
| Lucide React | 0.462.0 | Biblioteca de icones |
| Sonner | 1.7.4 | Notificacoes toast |
| date-fns | 3.6.0 | Manipulacao de datas |

#### Base de Dados

| Tecnologia | Versao | Utilizacao |
|-----------|--------|-----------|
| MySQL | 8.x | SGBD relacional |
| InnoDB | - | Motor de armazenamento |

---

## Estrutura do Projeto

```
dormitory-companion-main/
|
+-- src/main/java/com/cencal/sigac/
|   +-- config/                          # Configuracoes do sistema
|   |   +-- CorsConfig.java             # Configuracao CORS
|   |   +-- JwtAuthenticationFilter.java # Filtro JWT para requests
|   |   +-- JwtUtil.java                # Utilitario para gerar/validar tokens
|   |   +-- SecurityConfig.java         # Configuracao Spring Security
|   |   +-- TestDataLoader.java         # Carregamento de dados iniciais
|   |
|   +-- controller/                      # Controladores REST (12)
|   |   +-- AuthController.java         # Autenticacao (login, validate, refresh)
|   |   +-- StudentController.java      # CRUD + pesquisa de alunos
|   |   +-- UserController.java         # Gestao de utilizadores
|   |   +-- RoomController.java         # Gestao de quartos
|   |   +-- BedController.java          # Gestao de camas
|   |   +-- RoomAllocationController.java # Alocacao quarto-aluno
|   |   +-- PaymentController.java      # Pagamentos
|   |   +-- ReceptionDataController.java # Dados de rececao/check-in
|   |   +-- AuditController.java        # Logs de auditoria
|   |   +-- ReportController.java       # Relatorios
|   |   +-- ApiController.java          # Endpoints gerais
|   |   +-- WebController.java          # Endpoints web
|   |
|   +-- entity/                          # Entidades JPA (9)
|   |   +-- User.java                   # Utilizadores do sistema
|   |   +-- Student.java                # Alunos/formandos
|   |   +-- Rooms.java                  # Quartos
|   |   +-- Bed.java                    # Camas
|   |   +-- RoomAllocation.java         # Alocacoes quarto-aluno
|   |   +-- Payment.java                # Pagamentos
|   |   +-- ReceptionData.java          # Dados de rececao
|   |   +-- CleaningReport.java         # Relatorios de limpeza
|   |   +-- AuditLog.java               # Logs de auditoria
|   |
|   +-- dto/                             # Data Transfer Objects (10)
|   |   +-- AuthLoginRequest.java       # Request de login
|   |   +-- AuthLoginResponse.java      # Response de login (token + user)
|   |   +-- CreateUserRequest.java      # Request de criacao de utilizador
|   |   +-- PaymentRequest.java         # Request de pagamento
|   |   +-- ...
|   |
|   +-- repository/                      # Repositorios Spring Data JPA
|   +-- service/                         # Camada de servicos (11)
|   +-- enums/                           # Enumeracoes
|   |   +-- Role.java                   # ADMIN, ADMINISTRACAO, RECECAO, CONTABILIDADE, LIMPEZA
|   |   +-- TipoCurso.java             # LONGA, CURTA
|   |   +-- EstadoQuarto.java          # DISPONIVEL, INDISPONIVEL, MANUTENCAO
|   |   +-- Genero.java                # M, F
|   |
|   +-- exception/                       # Tratamento global de excecoes
|   +-- security/                        # Implementacao de seguranca
|   +-- util/                            # Utilitarios
|   |   +-- PdfGenerator.java           # Geracao de PDFs com iText
|   |
|   +-- SigacApplication.java           # Classe principal Spring Boot
|
+-- frontend/
|   +-- src/
|   |   +-- api/                         # Clientes API
|   |   |   +-- studentApi.ts           # Chamadas API para alunos
|   |   |
|   |   +-- components/
|   |   |   +-- cleaning/               # Componentes de limpeza
|   |   |   +-- dashboard/              # Dashboard e estatisticas
|   |   |   +-- layout/                 # Layout, Sidebar, Navegacao
|   |   |   +-- occupancy/              # Gestao de ocupacao
|   |   |   |   +-- OccupancyTable.tsx  # Tabela de ocupacao
|   |   |   |   +-- AdminRegistrationModal.tsx
|   |   |   |   +-- StayRegistrationModal.tsx
|   |   |   |   +-- PaymentModal.tsx
|   |   |   |   +-- ReceptionFormModal.tsx
|   |   |   |   +-- StudentDetailsModal.tsx
|   |   |   +-- rooms/                  # Visualizacao de quartos
|   |   |   |   +-- RoomGrid.tsx
|   |   |   |   +-- RoomCard.tsx
|   |   |   |   +-- RoomStatusFilter.tsx
|   |   |   +-- search/                 # Pesquisa global
|   |   |   +-- students/               # Gestao de alunos
|   |   |   +-- users/                  # Gestao de utilizadores
|   |   |   +-- views/                  # Vistas de pagina
|   |   |   |   +-- OccupancyView.tsx
|   |   |   |   +-- HistoryView.tsx
|   |   |   |   +-- ReportsView.tsx
|   |   |   |   +-- CleaningPdfView.tsx
|   |   |   |   +-- UserManagementView.tsx
|   |   |   +-- ui/                     # Componentes shadcn/ui (60+)
|   |   |
|   |   +-- contexts/
|   |   |   +-- AuthContext.tsx          # Contexto de autenticacao
|   |   |
|   |   +-- pages/
|   |   |   +-- DashboardPage.tsx       # Pagina principal
|   |   |   +-- Index.tsx               # Pagina inicial
|   |   |   +-- Login.tsx               # Pagina de login
|   |   |   +-- NotFound.tsx            # Pagina 404
|   |   |
|   |   +-- types/                       # Tipos TypeScript
|   |   +-- hooks/                       # Custom React hooks
|   |   +-- lib/                         # Funcoes utilitarias
|   |   +-- App.tsx                      # Componente raiz + rotas
|   |   +-- main.tsx                     # Entry point React
|   |
|   +-- package.json                     # Dependencias Node.js
|   +-- tsconfig.json                    # Configuracao TypeScript
|   +-- vite.config.ts                   # Configuracao Vite
|
+-- database/
|   +-- endpointing10790.sql             # Schema completo + dados iniciais
|
+-- src/main/resources/
|   +-- application.yml                  # Configuracao Spring Boot
|   +-- templates/                       # Templates Thymeleaf
|   +-- static/                          # Recursos estaticos
|
+-- pom.xml                              # Configuracao Maven
+-- tailwind.config.ts                   # Configuracao Tailwind CSS
+-- README.md                            # Este ficheiro
```

---

## Instalacao e Configuracao

### Pre-requisitos

| Software | Versao Minima | Obrigatorio |
|---------|---------------|-------------|
| Java JDK | 21 | Sim |
| Maven | 3.8+ | Sim |
| Node.js | 18+ | Sim |
| npm ou Bun | npm 9+ / Bun 1+ | Sim |
| MySQL | 8.0+ | Sim |
| Git | 2.x | Sim |

### 1. Clonar o Repositorio

```bash
git clone https://github.com/HenriqueLondon/dormitory-companion.git
cd dormitory-companion
```

### 2. Configurar a Base de Dados

```bash
# Criar a base de dados
mysql -u root -p -e "CREATE DATABASE sigac_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Importar o schema e dados iniciais
mysql -u root -p sigac_db < database/endpointing10790.sql
```

### 3. Configurar o Backend

Editar o ficheiro `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/sigac_db?useSSL=false&allowPublicKeyRetrieval=true
    username: SEU_USERNAME
    password: SUA_PASSWORD
    driver-class-name: com.mysql.cj.jdbc.Driver
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true

server:
  port: 8080

sigac:
  jwt:
    secret: ALTERAR-PARA-UMA-CHAVE-SECRETA-SEGURA-EM-PRODUCAO
    expiration: 86400000  # 24 horas em milissegundos

cors:
  allowed-origins: http://localhost:3000,http://localhost:5173
```

> **IMPORTANTE:** Alterar o `jwt.secret` para uma chave segura antes de colocar em producao.

### 4. Executar o Backend

```bash
# Compilar e executar
mvn clean install
mvn spring-boot:run

# Ou em alternativa
./mvnw spring-boot:run
```

O backend ficara disponivel em `http://localhost:8080`

### 5. Configurar e Executar o Frontend

```bash
# Navegar para a pasta frontend
cd frontend

# Instalar dependencias
npm install
# ou
bun install

# Iniciar em modo de desenvolvimento
npm run dev
# ou
bun run dev
```

O frontend ficara disponivel em `http://localhost:5173`

### 6. Verificar a Instalacao

| Verificacao | URL | Resultado Esperado |
|------------|-----|-------------------|
| Backend ativo | `http://localhost:8080/api/payments/health` | Response 200 OK |
| Swagger UI | `http://localhost:8080/swagger-ui.html` | Documentacao da API |
| Frontend ativo | `http://localhost:5173` | Pagina de login |

### Credenciais Iniciais

| Campo | Valor |
|-------|-------|
| Email | `admin.cencal@cencal.pt` |
| Role | ADMIN |
| Password | Definida no seed da base de dados |

---

## Documentacao da API

### Autenticacao

Todas as rotas protegidas requerem um token JWT no header:

```
Authorization: Bearer <token>
```

#### Endpoints Publicos (sem autenticacao)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| POST | `/api/auth/login` | Login com email e password |
| GET | `/api/payments/health` | Health check do sistema |
| GET | `/api/payments/tipos-curso` | Listar tipos de curso |

#### Login - Request/Response

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin.cencal@cencal.pt",
  "password": "password123"
}
```

```json
// Response 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "email": "admin.cencal@cencal.pt",
  "name": "Admin CENCAL",
  "role": "ADMIN",
  "userId": 1,
  "expiresIn": 86400000
}
```

---

### Alunos (`/api/students`)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/students` | Listar todos os alunos |
| POST | `/api/students` | Criar novo aluno |
| POST | `/api/students/simple` | Criar aluno (campos minimos) |
| GET | `/api/students/{id}` | Obter aluno por ID |
| PUT | `/api/students/{id}` | Atualizar aluno |
| DELETE | `/api/students/{id}` | Remover aluno |
| GET | `/api/students/search/nome?nome={nome}` | Pesquisar por nome |
| GET | `/api/students/search/curso?curso={curso}` | Pesquisar por curso |
| GET | `/api/students/search/nif?nif={nif}` | Pesquisar por NIF |

---

### Utilizadores (`/api/users`)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/users` | Listar todos os utilizadores |
| GET | `/api/users/{id}` | Obter utilizador por ID |
| POST | `/api/users` | Criar utilizador |
| PUT | `/api/users/{id}` | Atualizar utilizador |
| DELETE | `/api/users/{id}` | Remover utilizador |
| PATCH | `/api/users/{id}/status` | Ativar/desativar utilizador |
| GET | `/api/users/role/{role}` | Filtrar por role |
| GET | `/api/users/email/{email}` | Obter por email |
| GET | `/api/users/active` | Listar utilizadores ativos |
| GET | `/api/users/search` | Pesquisa avancada (nome, email, role) |
| GET | `/api/users/check-admin/{id}` | Verificar se e admin |

---

### Quartos (`/api/room`)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/room/rooms` | Listar todos os quartos |
| GET | `/api/room/room/{id}` | Obter quarto por ID |
| POST | `/api/room/createRoom` | Criar novo quarto |
| PUT | `/api/room/editRoom/{id}` | Editar quarto |
| DELETE | `/api/room/deleteRoom/{id}` | Remover quarto |

---

### Camas (`/api/bed`)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/bed/beds` | Listar todas as camas |
| GET | `/api/bed/bed/{id}` | Obter cama por ID |
| GET | `/api/bed/available` | Listar camas disponiveis |
| GET | `/api/bed/occupied` | Listar camas ocupadas |
| GET | `/api/bed/room/{roomId}` | Camas de um quarto |
| GET | `/api/bed/room/{roomId}/available` | Camas disponiveis num quarto |
| POST | `/api/bed/createBed` | Criar cama |
| PUT | `/api/bed/editBed/{id}` | Editar cama |
| DELETE | `/api/bed/deleteBed/{id}` | Remover cama |
| PUT | `/api/bed/occupy/{id}` | Marcar como ocupada |
| PUT | `/api/bed/release/{id}` | Libertar cama |

---

### Alocacoes (`/api/allocation`)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/allocation/allocations` | Listar todas as alocacoes |
| GET | `/api/allocation/allocation/{id}` | Obter alocacao por ID |
| GET | `/api/allocation/active` | Listar alocacoes ativas |
| GET | `/api/allocation/inactive` | Listar historico (inativas) |
| GET | `/api/allocation/student/{studentId}` | Alocacoes de um aluno |
| GET | `/api/allocation/student/{studentId}/active` | Alocacao ativa de um aluno |
| GET | `/api/allocation/room/{roomId}` | Alocacoes de um quarto |
| GET | `/api/allocation/room/{roomId}/active` | Alocacoes ativas de um quarto |
| POST | `/api/allocation/createAllocation` | Criar alocacao (check-in) |
| PUT | `/api/allocation/editAllocation/{id}` | Editar alocacao |
| POST | `/api/allocation/deactivate/{id}` | Desativar alocacao (check-out) |
| DELETE | `/api/allocation/deleteAllocation/{id}` | Remover alocacao |

---

### Pagamentos (`/api/payments`)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/payments` | Listar todos os pagamentos |
| GET | `/api/payments/{id}` | Obter pagamento por ID |
| POST | `/api/payments` | Criar pagamento |
| PUT | `/api/payments/{id}` | Atualizar pagamento |
| DELETE | `/api/payments/{id}` | Remover pagamento |
| POST | `/api/payments/{id}/confirm` | Confirmar pagamento |
| GET | `/api/payments/student/{studentId}` | Pagamentos de um aluno |
| GET | `/api/payments/status/{status}` | Filtrar por estado |
| GET | `/api/payments/received-by/{userId}` | Pagamentos recebidos por utilizador |
| GET | `/api/payments/chave-entregue/{chaveEntregue}` | Filtrar por entrega de chave |
| GET | `/api/payments/course-type/{tipoCurso}` | Filtrar por tipo de curso |

---

### Dados de Rececao (`/api/reception`)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/reception/data` | Listar todos os dados |
| GET | `/api/reception/data/{id}` | Obter por ID |
| GET | `/api/reception/student/{studentId}` | Dados de rececao de um aluno |
| POST | `/api/reception/createData` | Criar dados de rececao |
| PUT | `/api/reception/editData/{id}` | Editar dados |
| DELETE | `/api/reception/deleteData/{id}` | Remover por ID |
| DELETE | `/api/reception/student/{studentId}` | Remover por aluno |

---

### Auditoria (`/api/audit`)

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| GET | `/api/audit` | Listar todos os logs de auditoria |
| GET | `/api/audit/pdf` | Exportar logs em PDF |

---

## Base de Dados

### Diagrama Entidade-Relacionamento

```
+-------------+       +----------------+       +------------+
|   users     |       |   students     |       |   rooms    |
+-------------+       +----------------+       +------------+
| id (PK)     |       | id (PK)        |       | id (PK)    |
| name        |       | nome           |       | numero     |
| email (UQ)  |       | nif (UQ)       |       | genero     |
| password    |       | telefone       |       | estado     |
| role        |       | email          |       | capacidade |
| ativo       |       | curso          |       | observacoes|
| created_at  |       | check_in       |       +-----+------+
| updated_at  |       | check_out      |             |
+------+------+       | observacoes    |             |
       |              | tipo_curso     |             |
       |              | status         |             |
       |              +-------+--------+             |
       |                      |                      |
       |         +------------+----------+           |
       |         |                       |           |
       |    +----+--------+    +--------++-----------+----+
       |    | payments    |    | room_allocation           |
       |    +-------------+    +---------------------------+
       +--->| recebido_por|    | id (PK)                   |
            | student_id  +<---+ room_id (FK)              |
            | valor       |    | bed_id (FK)               |
            | data_pagam. |    | student_id (FK)           |
            | confirmado  |    | criado_por (FK) ----------+---> users
            | tipo_curso  |    | data_inicio               |
            | chave_entr. |    | data_fim                  |
            | descricao   |    | ativo                     |
            +-------------+    +---------------------------+

+------------------+    +-------------------+    +-------------+
| reception_data   |    | cleaning_reports  |    | audit_logs  |
+------------------+    +-------------------+    +-------------+
| id (PK)          |    | id (PK)           |    | id (PK)     |
| student_id (FK,UQ|    | room_id (FK)      |    | user_id(FK) |
| telefone         |    | descricao         |    | acao        |
| nif_aluno        |    | alteracao_detectada|    | tabela      |
| morada_aluno     |    | pdf_gerado        |    | registo_id  |
| nif_faturacao    |    | data_limpeza      |    | detalhes    |
| nome_faturacao   |    +-------------------+    | created_at  |
| morada_faturacao |                             +-------------+
| observacoes      |         +------------+
+------------------+         |   beds     |
                             +------------+
                             | id (PK)    |
                             | room_id(FK)|
                             | identific. |
                             | ocupada    |
                             +------------+
```

### Tabelas

#### `users` - Utilizadores do sistema
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| name | VARCHAR(100) | NOT NULL, 2-100 chars | Nome completo |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Email de login |
| password | VARCHAR(255) | NOT NULL | Password encriptada (BCrypt) |
| role | ENUM | NOT NULL | ADMIN, ADMINISTRACAO, RECECAO, CONTABILIDADE, LIMPEZA |
| ativo | BOOLEAN | DEFAULT true | Estado do utilizador |
| created_at | DATETIME | AUTO | Data de criacao |
| updated_at | DATETIME | AUTO | Data de atualizacao |

#### `students` - Alunos/Formandos
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| nome | VARCHAR(255) | NOT NULL | Nome completo |
| nif | VARCHAR(20) | NOT NULL, UNIQUE | Numero de Identificacao Fiscal |
| telefone | VARCHAR(20) | NOT NULL | Contacto telefonico |
| email | VARCHAR(255) | NOT NULL | Email |
| curso | VARCHAR(255) | NOT NULL | Nome do curso |
| check_in | DATETIME | NOT NULL | Data de entrada |
| check_out | DATETIME | NOT NULL | Data de saida |
| observacoes | TEXT | NULLABLE | Notas adicionais |
| tipo_curso | ENUM | NOT NULL | LONGA, CURTA |
| status | ENUM | DEFAULT ATIVO | ATIVO, INATIVO, CONCLUIDO, DESISTENTE |

#### `rooms` - Quartos
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| numero | VARCHAR(10) | NOT NULL | Numero do quarto |
| genero | ENUM | NOT NULL | M (Masculino), F (Feminino) |
| estado | ENUM | NOT NULL | DISPONIVEL, INDISPONIVEL, MANUTENCAO |
| capacidade | INT | DEFAULT 2 | Numero maximo de camas |
| observacoes | TEXT | NULLABLE | Notas |

#### `beds` - Camas
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| room_id | INT | FK -> rooms.id | Quarto associado |
| identificacao | VARCHAR(20) | NOT NULL | Codigo da cama (ex: "101A-A") |
| ocupada | BOOLEAN | DEFAULT false | Estado de ocupacao |

#### `room_allocation` - Alocacoes
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| room_id | INT | FK -> rooms.id | Quarto |
| bed_id | INT | FK -> beds.id | Cama |
| student_id | INT | FK -> students.id | Aluno |
| criado_por | BIGINT | FK -> users.id | Utilizador que criou |
| data_inicio | DATETIME | NOT NULL | Data de inicio |
| data_fim | DATETIME | NOT NULL | Data de fim |
| ativo | BOOLEAN | DEFAULT true | Alocacao ativa |

#### `payments` - Pagamentos
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| student_id | INT | FK -> students.id, NOT NULL | Aluno |
| recebido_por | INT | FK -> users.id, NOT NULL | Quem recebeu |
| valor | DOUBLE | NOT NULL | Valor do pagamento |
| data_pagamento | DATETIME | NOT NULL | Data |
| pagamento_confirmado | BOOLEAN | NOT NULL | Confirmacao |
| chave_entregue | BOOLEAN | NOT NULL | Chave do quarto entregue |
| tipo_curso | ENUM | NOT NULL | LONGA, CURTA |
| descricao | TEXT | NULLABLE | Descricao do pagamento |

#### `reception_data` - Dados de Rececao
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| student_id | INT | FK -> students.id, UNIQUE | Aluno (1:1) |
| telefone | VARCHAR(20) | NULLABLE | Contacto |
| nif_aluno | VARCHAR(20) | NULLABLE | NIF do aluno |
| morada_aluno | TEXT | NULLABLE | Morada |
| nif_faturacao | VARCHAR(20) | NULLABLE | NIF para faturacao |
| nome_faturacao | VARCHAR(255) | NULLABLE | Nome para faturacao |
| morada_faturacao | TEXT | NULLABLE | Morada para faturacao |
| observacoes | TEXT | NULLABLE | Notas |

#### `cleaning_reports` - Relatorios de Limpeza
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| room_id | INT | FK -> rooms.id | Quarto |
| descricao | TEXT | NOT NULL | Descricao da limpeza |
| alteracao_detectada | BOOLEAN | DEFAULT false | Alteracao detetada |
| pdf_gerado | BOOLEAN | DEFAULT false | PDF foi gerado |
| data_limpeza | DATETIME | DEFAULT NOW() | Data da limpeza |

#### `audit_logs` - Logs de Auditoria
| Campo | Tipo | Restricoes | Descricao |
|-------|------|-----------|-----------|
| id | INT | PK, AUTO_INCREMENT | Identificador unico |
| user_id | INT | FK -> users.id | Utilizador que executou a acao |
| acao | VARCHAR(100) | NOT NULL | Tipo de acao |
| tabela | VARCHAR(100) | NOT NULL | Tabela afetada |
| registo_id | INT | - | ID do registo afetado |
| detalhes | TEXT | - | Detalhes adicionais |
| created_at | DATETIME | AUTO | Timestamp |

### Triggers

| Trigger | Tabela | Evento | Descricao |
|---------|--------|--------|-----------|
| `trg_users_block_admin_delete` | users | BEFORE DELETE | Impede a eliminacao de utilizadores com role ADMIN |

### Enumeracoes

```
Role:          ADMIN | ADMINISTRACAO | RECECAO | CONTABILIDADE | LIMPEZA
TipoCurso:     LONGA | CURTA
EstadoQuarto:  DISPONIVEL | INDISPONIVEL | MANUTENCAO
Genero:        M | F
StatusAluno:   ATIVO | INATIVO | CONCLUIDO | DESISTENTE
```

---

## Seguranca

### Autenticacao JWT

O sistema utiliza JSON Web Tokens para autenticacao stateless:

```
1. Cliente envia POST /api/auth/login { email, password }
2. Backend valida credenciais contra a BD (BCrypt)
3. Se valido, gera JWT com role do utilizador (expira em 24h)
4. Cliente armazena token em localStorage
5. Todos os pedidos seguintes incluem header: Authorization: Bearer <token>
6. JwtAuthenticationFilter valida o token em cada request
7. Spring Security aplica regras de acesso baseadas na role
```

### Configuracao de Seguranca

| Configuracao | Valor |
|-------------|-------|
| Algoritmo de Hash | BCrypt |
| Tipo de Token | JWT (HS256) |
| Expiracao | 24 horas (86400000 ms) |
| Gestao de Sessao | Stateless |
| CSRF | Desativado (API REST stateless) |
| CORS | Ativado para origens configuradas |

### Endpoints por Nivel de Acesso

| Nivel | Endpoints |
|-------|-----------|
| **Publico** | `/api/auth/**`, `/api/payments/health`, `/api/payments/tipos-curso` |
| **Autenticado** | Todos os restantes endpoints requerem JWT valido |

---

## Scripts Disponiveis

### Backend (Maven)

```bash
# Compilar o projeto
mvn clean install

# Executar em modo de desenvolvimento
mvn spring-boot:run

# Executar testes
mvn test

# Gerar package (JAR)
mvn clean package

# Executar o JAR gerado
java -jar target/sigac-1.jar
```

### Frontend (npm/Bun)

```bash
# Instalar dependencias
npm install

# Servidor de desenvolvimento (hot reload)
npm run dev

# Build de producao
npm run build

# Build de desenvolvimento
npm run build:dev

# Preview do build
npm run preview

# Linting
npm run lint
```

---

## Variaveis de Configuracao

### application.yml (Backend)

| Variavel | Descricao | Valor Default | Obrigatorio Alterar |
|----------|-----------|---------------|-------------------|
| `spring.datasource.url` | URL da base de dados MySQL | `jdbc:mysql://...` | Sim (producao) |
| `spring.datasource.username` | Username da BD | `SIGAC` | Sim (producao) |
| `spring.datasource.password` | Password da BD | `SIGAC` | Sim (producao) |
| `spring.jpa.hibernate.ddl-auto` | Estrategia DDL | `update` | Sim (usar `validate` em prod) |
| `server.port` | Porta do servidor | `8080` | Nao |
| `sigac.jwt.secret` | Chave secreta JWT | `your-jwt-secret...` | **SIM (CRITICO)** |
| `sigac.jwt.expiration` | Tempo de expiracao JWT (ms) | `86400000` (24h) | Nao |
| `cors.allowed-origins` | Origens CORS permitidas | `localhost:3000,5173` | Sim (producao) |

---

## Equipa

| Nome | Funcao | Area Principal |
|------|--------|----------------|
| **Paulo Silva** | Gestor de Projeto | Coordenacao, Configuracao, Apoio Geral |
| **Marco Nunes** | Programador Frontend | UI/UX, Layout, Responsividade |
| **Alexandre Silva** | Programador Frontend | Estilizacao, Componentes |
| **Katherine Silvestre** | Programadora Backend | Java/Spring Boot, Seguranca |
| **Miguel Nicolau** | Programador Backend | API REST, Integracao |
| **Afonso Quaresma** | Programador Base de Dados | MySQL, Modelacao, JPA |

---

## Checklist de Producao

Antes de fazer deploy em producao, verificar:

- [ ] Alterar `sigac.jwt.secret` para uma chave segura e longa
- [ ] Atualizar credenciais da base de dados
- [ ] Alterar `spring.jpa.hibernate.ddl-auto` para `validate`
- [ ] Configurar origens CORS para o dominio de producao
- [ ] Desativar `spring.jpa.show-sql`
- [ ] Configurar HTTPS/SSL
- [ ] Garantir que a base de dados MySQL esta acessivel e segura
- [ ] Executar o schema SQL com dados iniciais
- [ ] Criar utilizador ADMIN com password segura
- [ ] Testar todos os endpoints com token JWT valido
- [ ] Verificar logs de auditoria a funcionar
- [ ] Configurar backups automaticos da base de dados
- [ ] Build do frontend: `npm run build`
- [ ] Build do backend: `mvn clean package`

---

<div align="center">

**Desenvolvido para o CENCAL** | 2025/2026

</div>
