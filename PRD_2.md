# Plataforma de Cursos Online - PRD Detalhado (Product Requirements Document)

## 1. Visão Geral do Produto

### 1.1 Objetivo
Desenvolver uma plataforma de cursos online moderna e completa que oferece uma experiência educacional de qualidade para estudantes, com ferramentas robustas de gestão para administradores e uma interface intuitiva para todos os usuários.

### 1.2 Stack Tecnológico
- **Framework**: Next.js 15 (versão mais recente)
- **UI Library**: Shadcn/ui (componentes)
- **Estilização**: Tailwind CSS (versão estável)
- **Banco de Dados**: SQLite
- **Autenticação**: NextAuth.js v5
- **Validação**: Zod
- **ORM**: Prisma

---

## 2. Funcionalidades da Landing Page

### 2.1 Header/Navegação
- **Logo da plataforma**
- **Menu principal**: Cursos, Sobre, Contato
- **Barra de pesquisa** com filtros avançados
- **Botões CTA**: Login/Entrar e Cadastrar-se
- **Indicador de carrinho** (cursos selecionados)

### 2.2 Seção Hero
- **Banner principal** com value proposition
- **Vídeo promocional** da plataforma
- **Call-to-action** para explorar cursos
- **Contador de estatísticas**: alunos, cursos, horas de conteúdo

### 2.3 Seção de Cursos Ativos/Existentes
- **Grid responsivo** de cards de cursos
- **Filtros por**:
  - Categoria (Programação, Design, Marketing, etc.)
  - Nível (Iniciante, Intermediário, Avançado)
  - Preço (Gratuito, Pago)
  - Duração
  - Instrutor
- **Informações do card**:
  - Thumbnail do curso
  - Título e descrição breve
  - Instrutor
  - Preço (com desconto se aplicável)
  - Rating e número de avaliações
  - Duração total
  - Número de alunos matriculados
  - Badge de "Mais Vendido" ou "Novo"

### 2.4 Seção de Cursos Mais Assistidos
- **Top 10 cursos** com maior engajamento
- **Métricas exibidas**:
  - Número de alunos ativos
  - Taxa de conclusão
  - Horas assistidas totais
  - Rating médio
- **Filtro por período**: última semana, mês, trimestre, ano

### 2.5 Página de Detalhes dos Cursos
- **Informações principais**:
  - Título e descrição completa
  - Vídeo preview do curso
  - Preço atual e preço original (se houver desconto)
  - Duração total e número de aulas
  - Nível do curso
  - Idioma
  - Data de criação e última atualização
  
- **Sobre o instrutor**:
  - Foto e biografia
  - Experiência profissional
  - Outros cursos do instrutor
  - Avaliações do instrutor

- **Conteúdo programático**:
  - Lista detalhada de módulos
  - Aulas por módulo com duração
  - Recursos downloadáveis
  - Pré-requisitos
  - Objetivos de aprendizagem

- **Avaliações e reviews**:
  - Rating geral (estrelas)
  - Distribuição de notas
  - Comentários dos alunos
  - Filtros por rating
  - Possibilidade de marcar reviews como úteis

- **Seção de FAQ do curso**
- **Cursos relacionados/similares**

### 2.6 Sistema de Login/Autenticação
- **Modal de login** responsivo
- **Campos**: Email/Username e Senha
- **Opções**: Lembrar-me, Esqueci minha senha
- **Login social**: Google, GitHub (opcional)
- **Link para cadastro** de novos usuários

### 2.7 FAQ (Perguntas Frequentes)
- **Categorias**:
  - Sobre a plataforma
  - Pagamentos e reembolsos
  - Acesso aos cursos
  - Certificados
  - Suporte técnico
- **Funcionalidades**:
  - Accordion interativo
  - Busca por palavra-chave
  - Sistema de votação (útil/não útil)
  - Formulário para sugerir novas perguntas

### 2.8 Página de Contato
- **Formulário de contato**:
  - Nome completo
  - Email
  - Assunto (dropdown com categorias)
  - Mensagem
  - Anexos (opcional)
- **Informações de contato**:
  - Email de suporte
  - Horário de atendimento
  - Tempo médio de resposta
- **Links para redes sociais**
- **Mapa de localização** (se aplicável)

### 2.9 Página de Compra
- **Resumo do pedido**:
  - Lista de cursos selecionados
  - Subtotal por curso
  - Descontos aplicados
  - Valor total
- **Formulário de pagamento** (mock):
  - Dados pessoais de cobrança
  - Informações do cartão
  - Opções de parcelamento
  - Aplicação de cupons de desconto
- **Termos e condições**
- **Política de reembolso**
- **Confirmação de compra**

---

## 3. Back-office (Área Administrativa)

### 3.1 Dashboard Principal
- **KPIs principais**:
  - Total de usuários ativos (últimos 30 dias)
  - Receita total (mensal/anual)
  - Número de cursos publicados
  - Taxa média de conclusão
  - Avaliação média da plataforma
  - Número de novos registros (diário/semanal)

- **Gráficos e métricas**:
  - Evolução de vendas (linha temporal)
  - Distribuição de usuários por curso
  - Taxa de conversão (visitantes → cadastros → compras)
  - Heatmap de atividade por horário/dia
  - Top 10 cursos mais assistidos

### 3.2 Gestão de Cursos
- **Lista de cursos**:
  - Visualização em tabela ou cards
  - Filtros por status, categoria, instrutor
  - Busca por nome/ID
  - Ações em massa (ativar/desativar)

- **Cadastro de cursos**:
  - Informações básicas (título, descrição, categoria)
  - Configuração de preço e promoções
  - Upload de thumbnail
  - Definição de nível e pré-requisitos
  - Status (rascunho, publicado, arquivado)

- **Detalhes do curso**:
  - Edição completa de informações
  - Gestão de módulos e aulas
  - Upload de vídeos
  - Adição de materiais complementares
  - Configuração de ordem das aulas

- **Conteúdo programático**:
  - Estrutura hierárquica (curso → módulos → aulas)
  - Drag & drop para reordenação
  - Preview de conteúdo
  - Definição de aulas gratuitas (preview)

### 3.3 Upload e Gestão de Vídeos
- **Upload de vídeos**:
  - Upload múltiplo de arquivos
  - Progress bar do upload
  - Validação de formato e tamanho
  - Geração automática de thumbnails
  - Processamento de diferentes qualidades

- **Biblioteca de mídia**:
  - Galeria de todos os vídeos
  - Organização por pastas/cursos
  - Busca por nome/tags
  - Estatísticas de uso
  - Otimização de armazenamento

### 3.4 Gerenciamento de Usuários/Alunos
- **Lista de usuários**:
  - Informações básicas (nome, email, data de cadastro)
  - Status da conta (ativo, inativo, suspenso)
  - Cursos matriculados
  - Histórico de atividades

- **Perfil do usuário**:
  - Dados pessoais completos
  - Histórico de compras
  - Progresso em cursos
  - Avaliações deixadas
  - Certificados obtidos

- **Ações administrativas**:
  - Ativar/desativar contas
  - Resetar senhas
  - Enviar emails personalizados
  - Aplicar descontos especiais
  - Gerar relatórios individuais

### 3.5 Analytics e Relatórios
- **Relatórios de engajamento**:
  - Tempo médio por aula
  - Taxa de abandono por módulo
  - Pontos de maior dropout
  - Cursos com melhor retenção

- **Relatórios financeiros**:
  - Receita por período
  - Análise de ROI por curso
  - Efetividade de promoções
  - Lifetime value dos usuários

- **Exportação de dados**:
  - Relatórios em PDF/Excel
  - API para integrações
  - Agendamento de relatórios
  - Dashboards personalizáveis

---

## 4. Área do Usuário/Aluno

### 4.1 Autenticação
- **Cadastro (Signup)**:
  - Nome completo
  - Email
  - Senha (com critérios de segurança)
  - Confirmação de senha
  - Aceitação de termos
  - Verificação de email

- **Login (Signin)**:
  - Email/username
  - Senha
  - Opção "Lembrar-me"
  - Link para recuperação de senha

- **Recuperação de senha**:
  - Email para reset
  - Token de segurança
  - Definição de nova senha
  - Confirmação de alteração

### 4.2 Perfil do Usuário
- **Informações pessoais**:
  - Foto de perfil
  - Nome, email, telefone
  - Data de nascimento
  - Localização
  - Bio/descrição

- **Configurações de conta**:
  - Alteração de senha
  - Preferências de notificação
  - Configurações de privacidade
  - Tema (claro/escuro)
  - Idioma da interface

### 4.3 Dashboard do Aluno
- **Cursos em andamento**:
  - Lista com progresso visual
  - Última aula assistida
  - Tempo restante estimado
  - Próxima aula recomendada

- **Estatísticas pessoais**:
  - Total de horas estudadas
  - Cursos concluídos
  - Certificados obtidos
  - Streak de estudos

- **Atividade recente**:
  - Últimas aulas assistidas
  - Avaliações deixadas
  - Comentários em aulas
  - Downloads realizados

---

## 5. Arquitetura do Banco de Dados (SQLite)

### 5.1 Estrutura de Tabelas

```sql
-- Usuários
Users {
  id: string (uuid)
  email: string (unique)
  password: string (hashed)
  name: string
  avatar: string?
  role: enum (student, admin, instructor)
  email_verified: boolean
  created_at: datetime
  updated_at: datetime
}

-- Cursos
Courses {
  id: string (uuid)
  title: string
  description: text
  short_description: string
  thumbnail: string
  price: decimal
  original_price: decimal?
  category_id: string
  instructor_id: string
  level: enum (beginner, intermediate, advanced)
  duration_minutes: integer
  language: string
  status: enum (draft, published, archived)
  created_at: datetime
  updated_at: datetime
}

-- Módulos dos cursos
Modules {
  id: string (uuid)
  course_id: string
  title: string
  description: text?
  order: integer
  created_at: datetime
  updated_at: datetime
}

-- Aulas
Lessons {
  id: string (uuid)
  module_id: string
  title: string
  description: text?
  video_url: string
  duration_minutes: integer
  order: integer
  is_preview: boolean
  resources: json?
  created_at: datetime
  updated_at: datetime
}

-- Matrículas
Enrollments {
  id: string (uuid)
  user_id: string
  course_id: string
  enrolled_at: datetime
  completed_at: datetime?
  progress_percentage: decimal
  last_accessed: datetime?
}

-- Progresso das aulas
LessonProgress {
  id: string (uuid)
  user_id: string
  lesson_id: string
  completed: boolean
  watched_percentage: decimal
  last_position: integer
  completed_at: datetime?
  created_at: datetime
  updated_at: datetime
}

-- Categorias
Categories {
  id: string (uuid)
  name: string
  slug: string (unique)
  description: string?
  icon: string?
  created_at: datetime
}

-- Avaliações
Reviews {
  id: string (uuid)
  user_id: string
  course_id: string
  rating: integer (1-5)
  comment: text?
  helpful_count: integer
  created_at: datetime
  updated_at: datetime
}

-- Compras
Purchases {
  id: string (uuid)
  user_id: string
  course_id: string
  amount: decimal
  status: enum (pending, completed, failed, refunded)
  payment_method: string
  transaction_id: string?
  purchased_at: datetime
}
```

---

## 6. Requisitos Técnicos

### 6.1 Performance
- **Lazy loading** para imagens e vídeos
- **Progressive Web App** (PWA)
- **Caching** de dados estáticos
- **Otimização de imagens** automática
- **Code splitting** por rotas

### 6.2 Segurança
- **Autenticação JWT** com refresh tokens
- **Rate limiting** para APIs
- **Validação** de dados com Zod
- **Sanitização** de inputs
- **HTTPS** obrigatório

### 6.3 Responsividade
- **Mobile-first** design
- **Breakpoints** para tablet e desktop
- **Touch-friendly** interfaces
- **Navegação otimizada** para mobile

### 6.4 Acessibilidade
- **WCAG 2.1 AA** compliance
- **Keyboard navigation**
- **Screen reader** support
- **High contrast** themes
- **Focus indicators**

---

## 7. Fluxos de Usuário Principais

### 7.1 Fluxo de Compra
1. Usuário navega pelos cursos
2. Visualiza detalhes do curso
3. Adiciona ao carrinho
4. Faz login/cadastro (se necessário)
5. Preenche dados de pagamento
6. Confirma compra
7. Recebe acesso ao curso

### 7.2 Fluxo de Estudo
1. Usuário faz login
2. Acessa dashboard
3. Seleciona curso
4. Assiste aulas sequencialmente
5. Marca progresso automaticamente
6. Conclui curso
7. Recebe certificado

### 7.3 Fluxo Administrativo
1. Admin faz login
2. Acessa dashboard
3. Cria novo curso
4. Upload de conteúdo
5. Organiza módulos/aulas
6. Publica curso
7. Monitora métricas

---

## 8. Wireframes e Layout

### 8.1 Landing Page
- **Header**: Logo + Menu + Search + CTA
- **Hero**: Banner + Vídeo + Estatísticas
- **Cursos**: Grid 3x3 (desktop) / 1x1 (mobile)
- **Mais Assistidos**: Carrossel horizontal
- **FAQ**: Accordion de 2 colunas
- **Contato**: Formulário + Info lateral
- **Footer**: Links + Social + Newsletter

### 8.2 Dashboard do Aluno
- **Sidebar**: Menu de navegação
- **Main**: Cursos em progresso (cards)
- **Sidebar direita**: Estatísticas pessoais
- **Bottom**: Atividade recente

### 8.3 Back-office
- **Sidebar**: Menu administrativo
- **Header**: Breadcrumb + User menu
- **Main**: Dashboard com KPIs em cards
- **Charts**: Gráficos responsivos

---

## 9. Métricas de Sucesso

### 9.1 Métricas de Produto
- **Taxa de conversão**: Visitantes → Cadastros → Compras
- **Engajamento**: Tempo médio por sessão
- **Retenção**: Usuários ativos mensais
- **Conclusão**: Taxa de finalização de cursos
- **Satisfação**: NPS e rating médio

### 9.2 Métricas Técnicas
- **Performance**: Core Web Vitals
- **Disponibilidade**: Uptime 99.9%
- **Carregamento**: < 3s primeira tela
- **SEO**: Score > 90 no Lighthouse

---

## 10. Roadmap de Desenvolvimento

### 10.1 MVP (Versão 1.0) - 8 semanas
- ✅ Setup do projeto (Next.js 15 + Shadcn)
- ✅ Design system e componentes base
- ✅ Autenticação de usuários
- ✅ Landing page completa
- ✅ Cadastro e gestão de cursos
- ✅ Player de vídeo básico
- ✅ Sistema de compras (mock)

### 10.2 Versão 1.1 - 4 semanas
- ✅ Dashboard administrativo
- ✅ Analytics básico
- ✅ Sistema de reviews
- ✅ Otimizações de performance
- ✅ Testes automatizados

### 10.3 Versão 1.2 - 6 semanas
- ✅ Sistema de certificados
- ✅ Notificações push
- ✅ Chat de suporte
- ✅ Relatórios avançados
- ✅ Integração com payment gateway

### 10.4 Futuras Versões
- App móvel nativo
- Sistema de afiliados
- Marketplace para instrutores
- Gamificação
- IA para recomendações

---

## 11. Considerações Finais

Este PRD define uma plataforma robusta e escalável para cursos online, com foco na experiência do usuário e ferramentas poderosas para administradores. A arquitetura modular permite expansões futuras e a stack tecnológica moderna garante performance e manutenibilidade.

**Próximos passos:**
1. Aprovação do PRD pela equipe
2. Setup do ambiente de desenvolvimento
3. Criação do design system
4. Desenvolvimento iterativo por sprints
5. Testes contínuos com usuários

---

*Documento criado em: ${new Date().toLocaleDateString('pt-BR')}*
*Versão: 2.0*
*Autor: Equipe de Produto*
