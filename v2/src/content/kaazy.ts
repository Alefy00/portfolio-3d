import type { LocalizedCaseStudy } from './types'

export const content: LocalizedCaseStudy = {
  pt: {
    lead: 'Contratar um freelancer costuma começar em um aplicativo de mensagens e terminar sem registro do combinado. O Kaazy leva o serviço inteiro para um lugar só.',
    role: 'Produto, regras de negócio e arquitetura',
    summary: {
      problem: 'O combinado de um serviço se perde entre mensagens, e cada lado fica com uma versão.',
      solution: 'Conversa, proposta, contrato e entrega no mesmo lugar, com versões que não podem ser alteradas.',
      result: '63 testes de navegador percorrem a jornada do convite à avaliação, com pagamento simulado.',
    },
    context: {
      title: 'O combinado se perde entre a conversa e a entrega',
      paragraphs: [
        'Quem contrata não sabe se a proposta mudou. Quem trabalha não sabe se a entrega foi aceita. Quando algo dá errado, cada lado tem uma versão da história.',
        'O Kaazy conecta pessoas que precisam de um serviço pontual a profissionais de design, vídeo, sites e conteúdo, e registra cada acordo do convite à avaliação.',
      ],
    },
    contribution: {
      product: 'Fundei o projeto e defini o produto, as regras de negócio e os limites financeiros.',
      technical: 'Monólito modular, regras no servidor e no banco, e pagamento isolado por um adaptador.',
      development: 'Implementação feita em grande parte com um agente de IA, a partir das minhas especificações.',
      validation: 'Prioridades, revisão das entregas e aprovação ou recusa de cada etapa.',
    },
    chapters: [
      {
        title: 'Descobrir pelo trabalho, e não por uma nota inventada',
        paragraphs: [
          'O portfólio aparece primeiro, ao lado de agenda, preço inicial e histórico dentro da plataforma. Não existe porcentagem de compatibilidade, porque ela não teria como ser verdadeira.',
          'Quem ainda não concluiu nenhum serviço aparece assim, sem ser tratado como ruim.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'kaazy-profile',
            alt: 'Perfil de uma profissional fictícia, com trabalhos em destaque, agenda, valor inicial e histórico na plataforma',
          },
        ],
      },
      {
        title: 'A conversa leva ao acordo',
        paragraphs: [
          'Convite e interesse abrem a conversa. A proposta nasce ali, com versões que não podem ser alteradas depois de enviadas. O aceite gera um contrato com a cópia exata do que foi combinado.',
        ],
        frame: 'phones',
        shots: [
          { capture: 'kaazy-mobile-chat', alt: 'Conversa no celular com o aviso de que um serviço foi fechado' },
          { capture: 'kaazy-mobile-service', alt: 'Serviço no celular com a entrega em análise e as ações de aprovar ou pedir ajuste' },
        ],
      },
      {
        title: 'Trabalho e dinheiro andam em trilhas separadas',
        paragraphs: [
          'A tela do serviço mostra a etapa do trabalho e a etapa do pagamento lado a lado. Uma entrega pode ser contestada sem que o valor mude de estado por engano.',
          'O pagamento é simulado e identificado como tal em toda a interface.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'kaazy-service',
            alt: 'Página do serviço com a entrega em análise, etapas do trabalho e do dinheiro simulado e composição do valor',
          },
        ],
      },
    ],
    architecture: {
      title: 'Um só sistema, com fronteiras claras',
      intro: 'Uma pessoa mantém o produto. Por isso ele é um monólito modular, com um repositório e um deploy.',
      stages: [
        { title: 'Interface', nodes: [{ name: 'Next.js', note: 'site, aplicativo e administração' }] },
        {
          title: 'Domínio',
          nodes: [
            { name: 'Descoberta e conversa' },
            { name: 'Propostas e contratos' },
            { name: 'Entrega e contestação' },
          ],
        },
        {
          title: 'Base',
          nodes: [
            { name: 'PostgreSQL com RLS' },
            { name: 'Tempo real e arquivos', note: 'Supabase' },
            { name: 'Tarefas duráveis', note: 'no próprio banco' },
          ],
        },
        { title: 'Pagamento', nodes: [{ name: 'Adaptador', note: 'provedor de demonstração' }] },
      ],
      notes: [
        'As regras ficam no servidor e no banco. A interface só reflete o que é permitido.',
        'Dinheiro real está bloqueado nas duas camadas até a homologação de um provedor.',
      ],
    },
    decisions: [
      {
        challenge: 'Editar uma proposta enviada muda o acordo sem a outra parte notar.',
        decision: 'Versões enviadas são imutáveis. Um ajuste cria outra versão e invalida a anterior.',
      },
      {
        challenge: 'Dois cliques em “aceitar” poderiam criar dois contratos.',
        decision: 'Aceite e contrato acontecem na mesma transação, e repetir a ação não tem efeito.',
      },
      {
        challenge: 'Avaliações viram retaliação quando uma parte vê a nota da outra.',
        decision: 'As duas ficam ocultas até ambas enviarem ou o prazo acabar.',
      },
      {
        challenge: 'Um protótipo de pagamento pode ser confundido com um real.',
        decision: 'O provedor é trocável por um adaptador, e a demonstração avisa em todas as telas que nenhum valor é real.',
      },
    ],
    evidence: {
      title: 'Jornada completa, verificada em várias camadas',
      intro: 'As jornadas usam banco, permissões, arquivos e tempo real de verdade, só com pessoas fictícias.',
      facts: [
        { value: '110', label: 'testes de regras aprovados' },
        { value: '99', label: 'testes de banco, estados financeiros e concorrência' },
        { value: '63', label: 'jornadas no navegador, em computador e celular emulado' },
      ],
      source: 'Relatório da terceira etapa do projeto. Nenhum aparelho físico foi usado.',
    },
    works: [
      'Descoberta, convite, conversa, proposta, contrato, entrega, contestação e avaliação.',
      'Administração da operação, com registro das ações.',
      'Demonstração funcional com contas fictícias, protegida por código de acesso.',
    ],
    pending: [
      'Nenhum pagamento real foi processado e nenhum provedor foi homologado.',
      'A entrega de e-mails até a caixa de entrada não foi testada.',
      'Não existe ambiente de produção.',
    ],
  },
  en: {
    lead: 'Hiring a freelancer usually starts in a messaging app and ends with no record of what was agreed. Kaazy moves the entire service to one place.',
    role: 'Product, business rules, and architecture',
    summary: {
      problem: 'The terms of a service get lost between messages, and each side keeps its own version.',
      solution: 'Chat, proposal, contract, and delivery in the same place, with versions that can’t be changed.',
      result: '63 browser tests walk the journey from invitation to review, with simulated payment.',
    },
    context: {
      title: 'The agreement gets lost between the chat and the delivery',
      paragraphs: [
        'The client doesn’t know whether the proposal changed. The professional doesn’t know whether the work was accepted. When something goes wrong, each side has its own version of the story.',
        'Kaazy connects people who need a one-off service with professionals in design, video, websites, and content, and records each agreement from the invitation to the review.',
      ],
    },
    contribution: {
      product: 'I founded the project and defined the product, the business rules, and the financial limits.',
      technical: 'A modular monolith, rules on the server and in the database, and payment isolated behind an adapter.',
      development: 'Much of the implementation was done by an AI agent working from my specifications.',
      validation: 'Priorities, review of the work, and approval or rejection of each stage.',
    },
    chapters: [
      {
        title: 'Discovery through the work, not an invented score',
        paragraphs: [
          'The portfolio comes first, next to availability, starting price, and history on the platform. There’s no compatibility percentage, because there’d be no honest way to calculate one.',
          'Someone who hasn’t completed a service yet is shown exactly that way, without being ranked as bad.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'kaazy-profile',
            alt: 'Profile of a fictional professional, with featured work, availability, starting price, and history on the platform',
          },
        ],
      },
      {
        title: 'The conversation leads to the agreement',
        paragraphs: [
          'Invitations and interest open the chat. The proposal starts there, in versions that can’t be changed once sent. Accepting one creates a contract with an exact copy of what was agreed.',
        ],
        frame: 'phones',
        shots: [
          { capture: 'kaazy-mobile-chat', alt: 'Chat on a phone with a notice that a service was agreed' },
          { capture: 'kaazy-mobile-service', alt: 'Service on a phone with a delivery under review and actions to approve or request changes' },
        ],
      },
      {
        title: 'Work and money move on separate tracks',
        paragraphs: [
          'The service screen shows the stage of the work and the stage of the payment side by side. A delivery can be disputed without the amount changing state by mistake.',
          'Payment is simulated, and labeled that way across the interface.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'kaazy-service',
            alt: 'Service page with a delivery under review, the stages of the work and of the simulated money, and the price breakdown',
          },
        ],
      },
    ],
    architecture: {
      title: 'A single system with clear boundaries',
      intro: 'One person maintains the product, so it’s a modular monolith with one repository and one deployment.',
      stages: [
        { title: 'Interface', nodes: [{ name: 'Next.js', note: 'website, app, and administration' }] },
        {
          title: 'Domain',
          nodes: [
            { name: 'Discovery and chat' },
            { name: 'Proposals and contracts' },
            { name: 'Delivery and disputes' },
          ],
        },
        {
          title: 'Foundation',
          nodes: [
            { name: 'PostgreSQL with RLS' },
            { name: 'Real time and files', note: 'Supabase' },
            { name: 'Durable jobs', note: 'in the database itself' },
          ],
        },
        { title: 'Payment', nodes: [{ name: 'Adapter', note: 'demo provider' }] },
      ],
      notes: [
        'The rules live on the server and in the database. The interface only reflects what’s allowed.',
        'Real money is blocked in both layers until a provider is approved.',
      ],
    },
    decisions: [
      {
        challenge: 'Editing a sent proposal changes the deal without the other side noticing.',
        decision: 'Sent versions are immutable. An adjustment creates another version and invalidates the previous one.',
      },
      {
        challenge: 'Clicking “accept” twice could create two contracts.',
        decision: 'Acceptance and contract happen in the same transaction, and repeating the action has no effect.',
      },
      {
        challenge: 'Reviews turn into retaliation when one side sees the other’s rating.',
        decision: 'Both stay hidden until both are sent or the deadline passes.',
      },
      {
        challenge: 'A payment prototype can be mistaken for a real one.',
        decision: 'The provider sits behind an adapter, and the demo states on every screen that no amount is real.',
      },
    ],
    evidence: {
      title: 'A complete journey, checked at several layers',
      intro: 'The journeys use a real database, permissions, files, and real-time updates, with fictional people only.',
      facts: [
        { value: '110', label: 'business rule tests passing' },
        { value: '99', label: 'database, financial state, and concurrency tests' },
        { value: '63', label: 'browser journeys, on desktop and an emulated phone' },
      ],
      source: 'Report from the project’s third stage. No physical devices were used.',
    },
    works: [
      'Discovery, invitation, chat, proposal, contract, delivery, dispute, and review.',
      'Operations administration, with a log of actions.',
      'A working demo with fictional accounts, protected by an access code.',
    ],
    pending: [
      'No real payment has been processed and no provider has been approved.',
      'Email delivery to an inbox hasn’t been tested.',
      'There’s no production environment.',
    ],
  },
}
