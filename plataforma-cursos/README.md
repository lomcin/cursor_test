# Plataforma de Cursos Online

Uma plataforma moderna de cursos online desenvolvida com Next.js 15, Shadcn/ui e Tailwind CSS.

## 🚀 Tecnologias

- **Framework**: Next.js 15 (App Router)
- **UI**: Shadcn/ui + Tailwind CSS
- **Banco de Dados**: SQLite + Prisma
- **Autenticação**: NextAuth.js v5
- **Linguagem**: TypeScript

## 🛠️ Desenvolvimento

### Pré-requisitos

- Node.js 18+ 
- npm ou yarn

### Instalação

```bash
# Clonar o repositório
git clone <repository-url>
cd plataforma-cursos

# Instalar dependências
npm install

# Configurar banco de dados
npm run db:setup

# Executar em modo desenvolvimento
npm run dev
```

### Scripts Disponíveis

- `npm run dev` - Executa o projeto em modo desenvolvimento
- `npm run build` - Gera build de produção
- `npm run start` - Executa o build de produção
- `npm run lint` - Executa linting
- `npm run lint:fix` - Corrige problemas de linting automaticamente
- `npm run format` - Formata código com Prettier

## 📁 Estrutura do Projeto

```
src/
├── app/                 # App Router (Next.js 15)
│   ├── (auth)/         # Rotas de autenticação
│   ├── (dashboard)/    # Dashboards (admin/student)
│   ├── api/            # API Routes
│   └── globals.css     # Estilos globais
├── components/         # Componentes React
│   ├── ui/            # Componentes Shadcn/ui
│   ├── course/        # Componentes relacionados a cursos
│   └── layout/        # Componentes de layout
├── lib/               # Utilitários e configurações
└── types/             # Definições de tipos TypeScript
```

## 🎯 Funcionalidades

### Landing Page
- Página inicial com destaque para cursos
- Sistema de busca e filtros
- FAQ e página de contato

### Área do Aluno
- Dashboard personalizado
- Progresso dos cursos
- Player de vídeo integrado

### Back-office
- Gestão de cursos e usuários
- Analytics e relatórios
- Upload de conteúdo

## 📝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.