# Pulse CRM (Angular CRM Dashboard)

Dashboard de CRM feito com **Angular 22** (standalone components, Signals, novo control flow e `inject()`): KPIs e gráficos de vendas, contatos e empresas com tabela (ordenação, busca e paginação), CRUD com formulários reativos, **pipeline de vendas em Kanban com arrastar e soltar** e linha do tempo de atividades por contato. Todos os dados são de exemplo e ficam salvos no `localStorage`.

![Dashboard](docs/screenshot.png)

## Funcionalidades

- **Dashboard** com KPIs (receita ganha, pipeline em aberto, taxa de conversão, ticket médio, contatos) e gráficos com **ng2-charts / Chart.js**: receita por mês, valor por etapa do funil e contatos por origem.
- **Pipeline (Kanban)** com **Angular CDK drag-drop**: arraste os negócios entre as etapas (Prospecção, Qualificação, Proposta, Negociação, Ganho e Perdido) e veja o valor total por etapa atualizar na hora. Também há um seletor "mover para" por cartão, para quem usa teclado.
- **Contatos e empresas** com tabela reutilizável: ordenação por coluna, busca sem distinção de acentos, filtro extra (status/setor) e paginação com tamanho de página configurável.
- **CRUD com formulários reativos** (validações, mensagens de erro acessíveis) para contatos, empresas e negócios (modal com `<dialog>`).
- **Linha do tempo de atividades** por contato (ligação, e-mail, reunião, nota e tarefa), com formulário para registrar novas atividades.
- **Estado com Signals** em um serviço único (`CrmStore`) com seletores `computed` e **persistência em localStorage**. O botão "Restaurar dados de exemplo" volta ao conjunto inicial.
- **Rotas lazy** por funcionalidade (`loadComponent` / `loadChildren`), títulos de página e links de navegação ativos.
- **Layout responsivo** com design system próprio em SCSS (menu lateral que vira menu móvel), foco visível, `skip link`, rótulos e `aria-sort` na tabela.
- Interface em pt-BR e valores em BRL (locale `pt-BR`).

## Stack

- Angular 22 (standalone, Signals, `@if` / `@for`, zoneless), TypeScript estrito
- Angular Router (rotas lazy) e Reactive Forms
- Angular CDK (drag-drop)
- ng2-charts + Chart.js
- SCSS (design system próprio)
- Vitest (via `ng test`) com TestBed
- ESLint com `angular-eslint`
- GitHub Actions (lint, testes e build)

## Estrutura de pastas

```
src/
├── app/
│   ├── core/
│   │   ├── data/         # dados de exemplo (seed)
│   │   ├── models/       # tipos e rótulos do domínio
│   │   ├── services/     # CrmStore (Signals + localStorage)
│   │   └── utils/        # métricas, KPIs e regra de mover negócios
│   ├── features/
│   │   ├── dashboard/    # KPIs e gráficos
│   │   ├── contacts/     # lista, formulário e detalhe com timeline
│   │   ├── companies/    # lista e formulário
│   │   └── pipeline/     # Kanban + modal de negócio
│   └── shared/ui/        # DataTable genérica e FormField
├── testing/              # utilitários de teste (storage falso, locale)
└── styles.scss           # tokens e componentes globais do design system
```

## Como rodar

Requer Node.js 22.22 ou superior (exigência do Angular 22).

```bash
npm install
npm start        # ng serve em http://localhost:4200
npm test         # testes unitários (Vitest), sem modo watch
npm run lint     # ESLint
npm run build    # ng build (saída em dist/)
```

## Mais telas

| Pipeline | Contato com timeline |
| --- | --- |
| ![Pipeline](docs/screenshot-pipeline.png) | ![Contato](docs/screenshot-contato.png) |

![Contatos](docs/screenshot-contatos.png)
