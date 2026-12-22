💰 FINANÇAS PRO

Finanças Pro é uma aplicação web de gestão financeira pessoal, desenvolvida em português (pt-BR), com o objetivo de ajudar usuários a organizar suas finanças, acompanhar receitas e despesas, controlar orçamentos e alcançar objetivos financeiros.

A plataforma oferece uma interface moderna, intuitiva e responsiva, permitindo o gerenciamento completo da vida financeira em um único lugar.

---

📌 Sobre o projeto

O Finanças Pro permite que cada usuário crie sua própria conta, realize autenticação por e-mail e senha e gerencie suas informações financeiras de maneira segura e organizada.

A aplicação foi projetada para funcionar tanto em computadores quanto em dispositivos móveis, priorizando usabilidade, acessibilidade e facilidade de navegação.

🚀 Funcionalidades

1. Dashboard

Painel principal com uma visão geral da situação financeira do usuário.

- Visualização do saldo atual.
- Resumo de receitas, despesas e economia do mês.
- Gráfico de evolução do saldo dos últimos 6 meses.
- Gráfico de despesas por categoria (rosca).
- Exibição das últimas 5 transações.
- Filtros por mês e ano.

2. Transações

Gerenciamento completo de movimentações financeiras.

- Cadastro, edição e exclusão de transações.
- Busca por título.
- Filtros por:
  - Tipo (receita ou despesa).
  - Recorrência.
  - Categoria.
  - Mês.
  - Ano.
- Resumo de receitas, despesas e saldo.
- Exportação de transações em CSV.
- Suporte a transações fixas e recorrentes.
- Replicação automática de transações recorrentes mensais por até 12 meses.

3. Categorias

Organização das movimentações financeiras por categorias.

- Categorias predefinidas.
- Criação de categorias personalizadas.
- Escolha de cores e ícones.
- Definição do tipo:
  - Receita.
  - Despesa.
  - Ambos.
- Edição e exclusão de categorias personalizadas.

4. Orçamentos

Controle dos limites de gastos mensais.

- Definição de limites por categoria.
- Acompanhamento dos gastos através de barras de progresso.
- Indicadores visuais por cores.
- Alertas ao atingir 80% do orçamento.
- Alertas quando o limite for ultrapassado.
- Controle individual por mês e ano.

5. Metas financeiras

Ferramenta para planejamento e acompanhamento de objetivos financeiros.

- Criação de metas personalizadas.
- Definição de valor alvo.
- Acompanhamento do valor acumulado.
- Definição de data limite.
- Barra de progresso.
- Botão para adicionar valores à meta.
- Possibilidade de concluir ou reabrir metas.
- Personalização de cores e ícones.

6. Contas

Gerenciamento de contas e saldos financeiros.

- Cadastro de contas bancárias.
- Carteiras.
- Contas de crédito.
- Contas poupança.
- Contas de investimento.
- Definição de saldo inicial.
- Personalização por cores.
- Transferências entre contas.
- Débito automático na conta de origem e crédito na conta de destino.
- Histórico de transferências realizadas.

7. Relatórios

Análise detalhada da movimentação financeira.

- Seleção de períodos personalizados.
- Gráfico de barras comparando receitas e despesas por mês.
- Gráfico de evolução financeira em linha.
- Gráfico de distribuição de despesas por categoria.
- Resumo financeiro do período.
- Tabela detalhada de movimentações por categoria.
- Exportação de relatórios em CSV.

---

📱 Responsividade e experiência mobile

O Finanças Pro foi desenvolvido com abordagem responsiva, garantindo uma experiência consistente em computadores, tablets e smartphones.

#Desktop:
- Menu lateral para navegação.
- Layout organizado e adaptável.
- Visualização otimizada de gráficos e tabelas.

#Mobile:
- Cabeçalho fixo.
- Menu lateral em formato Drawer.
- Barra de navegação inferior com 5 itens.
- Botões de edição e exclusão sempre visíveis ao toque.
- Filtros organizados em múltiplas linhas.
- Modais adaptados para Bottom Sheets.
- Inputs com tamanho mínimo de fonte de 16px para evitar zoom automático no iOS.
- Barra de navegação respeitando a área segura dos dispositivos Apple (`safe-area-inset`).
- Interface otimizada para utilização com apenas uma mão.

---

🛠️ Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| Vite | Ferramenta de build e desenvolvimento |
| React | Construção da interface |
| TypeScript | Tipagem estática e segurança do código |
| Tailwind CSS | Estilização e responsividade |
| Supabase | Banco de dados e autenticação |
| PostgreSQL | Armazenamento de dados |
| lucide-react | Biblioteca de ícones |
| SVG | Construção dos gráficos personalizados |

---

🔐 Autenticação e segurança

A aplicação utiliza o Supabase para gerenciamento de usuários e armazenamento de dados.

- Cadastro de usuários por e-mail e senha.
- Login e autenticação.
- Gerenciamento de sessão.
- Dados financeiros individualizados por usuário.
- Políticas de segurança com Row Level Security (RLS).
- Proteção contra acesso não autorizado aos dados financeiros.

---

📂 Organização do projeto

Estrutura sugerida para organização dos componentes e funcionalidades:

```text
financas-pro/
│
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── transactions/
│   │   ├── categories/
│   │   ├── budgets/
│   │   ├── goals/
│   │   ├── accounts/
│   │   ├── reports/
│   │   └── ui/
│   │
│   ├── pages/
│   ├── hooks/
│   ├── contexts/
│   ├── services/
│   ├── lib/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
│
├── supabase/
│   └── migrations/
│
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

⚙️ Instalação e execução

# Pré-requisitos

- Node.js.
- npm ou outro gerenciador de pacotes.
- Conta no [Supabase](https://supabase.com/).

1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/financas-pro.git
```

2. Acesse a pasta

```bash
cd financas-pro
```

### 3. Instale as dependências

```bash
npm install
```

4. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=sua_url_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_publica_supabase
```

5. Execute o projeto

```bash
npm run dev
```

A aplicação estará disponível no endereço local informado pelo Vite, normalmente:

```text
http://localhost:5173
```

---

🎯 Objetivo do projeto

O objetivo do Finanças Pro é oferecer uma solução completa e acessível para gestão financeira pessoal, permitindo que os usuários tenham maior controle sobre seu dinheiro, identifiquem padrões de consumo, planejem seus gastos e acompanhem sua evolução financeira.

Mais do que registrar receitas e despesas, a proposta é transformar dados financeiros em informações úteis para decisões melhores.

---

**Finanças Pro** — Organize seu dinheiro. Planeje seu futuro. Controle suas finanças.
