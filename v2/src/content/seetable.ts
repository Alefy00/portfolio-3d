import type { LocalizedCaseStudy } from './types'

export const content: LocalizedCaseStudy = {
  pt: {
    lead: 'O cardápio em PDF informa, mas não desperta vontade. O Seetable troca a lista por vídeo e 3D, e cada restaurante continua parecendo ele mesmo.',
    role: 'Produto, arquitetura e desenvolvimento',
    summary: {
      problem: 'Um cardápio em PDF não desperta vontade, e um sistema por restaurante não se sustenta.',
      solution: 'Uma plataforma única com vídeo, pratos em 3D e identidade própria para cada restaurante.',
      result: '373 testes aprovados, com 23 cenários de isolamento e ataque ao banco.',
    },
    context: {
      title: 'O mesmo sistema precisa parecer três restaurantes diferentes',
      paragraphs: [
        'Uma hamburgueria, uma trattoria e um bar de coquetéis não podem ter o mesmo rosto. Ao mesmo tempo, manter um código por cliente inviabiliza o produto.',
        'O Seetable é uma plataforma B2B: o restaurante administra catálogo, vídeos, modelos 3D e identidade em um painel, e o público abre o cardápio pelo navegador, sem cadastro.',
      ],
    },
    contribution: {
      product: 'A proposta, a experiência do cardápio e o que o restaurante controla sozinho.',
      technical: 'Um banco para todos os clientes, com isolamento por RLS e temas validados antes de publicar.',
      development: 'Aplicação em Next.js e Supabase, com ferramentas de IA como apoio.',
      validation: 'Revisão, testes e critérios de aceite definidos por mim em cada etapa.',
    },
    chapters: [
      {
        title: 'O desejo começa no feed',
        paragraphs: [
          'O cardápio abre como um feed vertical de vídeos. Só os vídeos próximos são montados, para não gastar dados nem memória com o que a pessoa ainda não viu.',
          'Do vídeo, ela chega ao prato e gira o modelo em 3D antes de pedir.',
        ],
        frame: 'phone',
        shots: [
          { capture: 'seetable-3d', alt: 'Torta de chocolate com morangos em 3D, com orientação para girar e aproximar' },
        ],
      },
      {
        title: 'O restaurante escolhe as cores, e o sistema garante a leitura',
        paragraphs: [
          'No Brand Studio, cores, tipografia e capa mudam com prévia imediata. O motor de temas valida o contraste e corrige combinações ilegíveis antes de publicar.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'seetable-brand',
            alt: 'Brand Studio com paletas, controles de cor e tipografia e a prévia do cardápio no celular',
          },
        ],
      },
      {
        title: 'Catálogo e resultado no mesmo painel',
        paragraphs: [
          'Disponibilidade, publicação e mídia são independentes: dá para tirar um prato do ar sem apagar nada. As métricas contam apenas visitantes que aceitaram a medição.',
        ],
        frame: 'window',
        shots: [
          { capture: 'seetable-studio', alt: 'Lista de pratos no Restaurant Studio, com disponibilidade, situação e mídias de cada um' },
          { capture: 'seetable-analytics', alt: 'Métricas do cardápio com visualizações por dia e funil por sessão, usando dados sintéticos de demonstração' },
        ],
      },
    ],
    architecture: {
      title: 'Um banco compartilhado, nenhum dado cruzado',
      intro: 'Todos os restaurantes usam a mesma aplicação. A separação é garantida pelo banco, e não só pela interface.',
      stages: [
        {
          title: 'Acesso',
          nodes: [
            { name: 'Cardápio público', note: 'anônimo e em cache' },
            { name: 'Restaurant Studio', note: 'proprietário e equipe' },
            { name: 'Administração' },
          ],
        },
        { title: 'Aplicação', nodes: [{ name: 'Next.js', note: 'motor de temas e validação com Zod' }] },
        {
          title: 'Dados',
          nodes: [
            { name: 'PostgreSQL com RLS', note: 'em todas as tabelas de negócio' },
            { name: 'Arquivos privados', note: 'endereços assinados por 15 min' },
          ],
        },
        { title: 'Experiência', nodes: [{ name: 'Feed de vídeo' }, { name: 'Pratos em 3D' }] },
      ],
      notes: [
        'Chaves compostas impedem vincular registros de restaurantes diferentes.',
        'Modelos 3D passam por validação, otimização e calibração de tamanho antes de publicar.',
      ],
    },
    decisions: [
      {
        challenge: 'Um erro de código poderia expor dados de outro restaurante.',
        decision: 'RLS em todas as tabelas, chaves estrangeiras compostas e testes que simulam ataques entre clientes.',
      },
      {
        challenge: 'Temas livres geram cardápios bonitos e ilegíveis.',
        decision: 'O tema é validado e convertido em variáveis CSS. Valores inválidos caem em padrões seguros.',
      },
      {
        challenge: 'Modelos 3D são pesados e de qualidade irregular.',
        decision: 'O arquivo só é entregue quando a pessoa pede para ver, e a revisão fica ligada ao conteúdo exato do arquivo.',
      },
      {
        challenge: 'Realidade aumentada depende de cada aparelho.',
        decision: 'O recurso foi preparado, mas permanece desligado para o público até a homologação física.',
      },
    ],
    evidence: {
      title: 'Testado como sistema de vários clientes',
      intro: 'Os testes rodam regras de negócio, componentes e o próprio banco com as políticas de acesso ligadas.',
      facts: [
        { value: '373', label: 'testes automatizados aprovados com Vitest' },
        { value: '23', label: 'cenários de isolamento e ataque ao banco, incluídos nesse total' },
      ],
      source: 'Relatório da quinta etapa do projeto. Não houve teste de intrusão externo.',
    },
    works: [
      'Cardápio público com feed de vídeo, busca, favoritos e pratos em 3D.',
      'Painel do restaurante, identidade visual, publicação e métricas.',
      'Três restaurantes fictícios sobre a mesma base.',
    ],
    pending: [
      'Não foi lançado. Condições comerciais e documentos jurídicos ainda não foram definidos.',
      'A realidade aumentada não foi homologada em aparelhos físicos e está desligada para o público.',
      'As métricas exibidas são eventos sintéticos de demonstração.',
    ],
  },
  en: {
    lead: 'A PDF menu informs, but it doesn’t make anyone hungry. Seetable replaces the list with video and 3D, and every restaurant still looks like itself.',
    role: 'Product, architecture, and development',
    summary: {
      problem: 'A PDF menu doesn’t make anyone hungry, and one system per restaurant can’t be sustained.',
      solution: 'A single platform with video, dishes in 3D, and a distinct identity for every restaurant.',
      result: '373 tests passing, including 23 isolation and database attack scenarios.',
    },
    context: {
      title: 'One system has to look like three different restaurants',
      paragraphs: [
        'A burger house, a trattoria, and a cocktail bar can’t share the same face. At the same time, keeping one codebase per client would make the product unworkable.',
        'Seetable is a B2B platform: the restaurant manages its catalog, videos, 3D models, and identity in a dashboard, and guests open the menu in the browser with no sign-up.',
      ],
    },
    contribution: {
      product: 'The concept, the menu experience, and what the restaurant controls on its own.',
      technical: 'One database for every client, with RLS isolation and themes validated before publishing.',
      development: 'A Next.js and Supabase application, with AI tools as support.',
      validation: 'Review, tests, and acceptance criteria defined by me at each stage.',
    },
    chapters: [
      {
        title: 'Appetite starts in the feed',
        paragraphs: [
          'The menu opens as a vertical video feed. Only nearby videos are mounted, so no data or memory is spent on what the guest hasn’t reached yet.',
          'From the video, they get to the dish and can rotate its 3D model before ordering.',
        ],
        frame: 'phone',
        shots: [
          { capture: 'seetable-3d', alt: 'Chocolate cake with strawberries in 3D, with instructions to rotate and zoom' },
        ],
      },
      {
        title: 'The restaurant picks the colors, the system keeps them readable',
        paragraphs: [
          'In Brand Studio, colors, typography, and cover change with an immediate preview. The theme engine checks contrast and corrects unreadable combinations before anything is published.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'seetable-brand',
            alt: 'Brand Studio with palettes, color and typography controls, and the menu preview on a phone',
          },
        ],
      },
      {
        title: 'Catalog and results in one dashboard',
        paragraphs: [
          'Availability, publishing, and media are independent, so a dish can go offline without deleting anything. Metrics only count visitors who accepted measurement.',
        ],
        frame: 'window',
        shots: [
          { capture: 'seetable-studio', alt: 'Dish list in Restaurant Studio, with the availability, status, and media of each dish' },
          { capture: 'seetable-analytics', alt: 'Menu metrics with daily views and a session funnel, using synthetic demo data' },
        ],
      },
    ],
    architecture: {
      title: 'One shared database, no shared data',
      intro: 'Every restaurant uses the same application. The separation is enforced by the database, not only by the interface.',
      stages: [
        {
          title: 'Access',
          nodes: [
            { name: 'Public menu', note: 'anonymous and cached' },
            { name: 'Restaurant Studio', note: 'owner and staff' },
            { name: 'Administration' },
          ],
        },
        { title: 'Application', nodes: [{ name: 'Next.js', note: 'theme engine and Zod validation' }] },
        {
          title: 'Data',
          nodes: [
            { name: 'PostgreSQL with RLS', note: 'on every business table' },
            { name: 'Private files', note: 'URLs signed for 15 min' },
          ],
        },
        { title: 'Experience', nodes: [{ name: 'Video feed' }, { name: 'Dishes in 3D' }] },
      ],
      notes: [
        'Composite keys prevent linking records from different restaurants.',
        '3D models are validated, optimized, and calibrated to size before publishing.',
      ],
    },
    decisions: [
      {
        challenge: 'A bug in the code could expose another restaurant’s data.',
        decision: 'RLS on every table, composite foreign keys, and tests that simulate attacks between tenants.',
      },
      {
        challenge: 'Free-form themes produce menus that look good and can’t be read.',
        decision: 'The theme is validated and turned into CSS variables. Invalid values fall back to safe defaults.',
      },
      {
        challenge: '3D models are heavy and uneven in quality.',
        decision: 'The file is only delivered when someone asks to see it, and its review is tied to the file’s exact contents.',
      },
      {
        challenge: 'Augmented reality depends on each device.',
        decision: 'The feature is prepared but stays off for the public until it’s validated on physical devices.',
      },
    ],
    evidence: {
      title: 'Tested as a multi-tenant system',
      intro: 'The tests cover business rules, components, and the database itself with its access policies on.',
      facts: [
        { value: '373', label: 'automated tests passing with Vitest' },
        { value: '23', label: 'isolation and database attack scenarios, included in that total' },
      ],
      source: 'Report from the project’s fifth stage. There was no external penetration test.',
    },
    works: [
      'Public menu with a video feed, search, favorites, and dishes in 3D.',
      'Restaurant dashboard, visual identity, publishing, and metrics.',
      'Three fictional restaurants on the same foundation.',
    ],
    pending: [
      'It hasn’t been launched. Commercial terms and legal documents are still to be defined.',
      'Augmented reality hasn’t been validated on physical devices and is off for the public.',
      'The metrics shown are synthetic demo events.',
    ],
  },
}
