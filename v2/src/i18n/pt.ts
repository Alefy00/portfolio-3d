import type { ProjectId } from '../data/projects'
import type { SectionId } from '../data/sections'

export type MetricId = 'load' | 'lighthouse' | 'onboarding' | 'errors' | 'checkout'
export type SpecialtyId = 'frontend' | 'backend' | 'mobile' | 'data' | 'performance' | 'quality'
export type ChapterId = 'summary' | 'role' | 'product' | 'architecture' | 'decisions' | 'evidence' | 'status'
export type RoleArea = 'product' | 'technical' | 'development' | 'validation'
export type JobId = 'freelance' | 'philips' | 'crosoften' | 'movely'

export interface Dictionary {
  meta: { title: string; description: string; imageAlt: string }
  nav: {
    skip: string
    label: string
    home: string
    openMenu: string
    closeMenu: string
    language: string
    resume: string
    newTab: string
    sections: Record<SectionId, string>
  }
  hero: { role: string; headline: string; intro: string; exploreProjects: string; resume: string; companies: string }
  projects: {
    title: string
    intro: string
    stack: string
    caseStudy: string
    items: Record<
      ProjectId,
      { tagline: string; description: string; status: string; metaTitle: string; stageAlt: string }
    >
  }
  caseStudy: {
    back: string
    status: string
    stack: string
    role: string
    roleTitle: string
    summary: { title: string; problem: string; solution: string; result: string }
    chapters: { label: string } & Record<ChapterId, string>
    areas: Record<RoleArea, string>
    enlarge: string
    close: string
    decisions: string
    challenge: string
    decision: string
    works: string
    pending: string
    captureNote: string
    before: string
    after: string
    next: string
    projects: string
    talk: { title: string; text: string; action: string }
  }
  experience: {
    title: string
    intro: string
    note: string
    before: string
    after: string
    metrics: Record<MetricId, string>
    items: Record<JobId, { company: string; role: string; period: string; points: string[] }>
  }
  about: {
    lead: string
    paragraphs: string[]
    focusTitle: string
    focus: string[]
    locationTitle: string
    location: string
    educationTitle: string
    education: { course: string; school: string; period: string }
    photoAlt: string
  }
  specialties: { title: string; intro: string; applied: string; items: Record<SpecialtyId, { title: string; text: string }> }
  lab: { title: string; text: string; systems: string; status: string; caption: string; alt: string }
  contact: {
    title: string
    intro: string
    email: string
    formTitle: string
    name: string
    message: string
    send: string
    sending: string
    sentTitle: string
    sentText: string
    again: string
    failed: string
    unavailable: string
    resumeNote: string
    errors: { name: string; email: string; emailFormat: string; message: string }
  }
  footer: { label: string; top: string; rights: string }
  notFound: { title: string; text: string; action: string }
}

export const pt: Dictionary = {
  meta: {
    title: 'Alefy Xavier | Software Engineer full stack com foco em front-end',
    description:
      'Portfólio de Alefy Xavier, Software Engineer e Desenvolvedor Full Stack com foco em front-end. Aplicações web e mobile, integrações e quatro estudos de caso.',
    imageAlt: 'Monograma AX e o nome Alefy Xavier',
  },
  nav: {
    skip: 'Pular para o conteúdo',
    label: 'Navegação principal',
    home: 'Alefy Xavier, início',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    language: 'Idioma',
    resume: 'Currículo',
    newTab: 'abre em nova aba',
    sections: {
      home: 'Início',
      projects: 'Projetos',
      experience: 'Experiência',
      about: 'Sobre',
      contact: 'Contato',
    },
  },
  hero: {
    headline: 'Engenharia de software com foco na experiência.',
    role: 'Software Engineer & Full Stack Developer',
    intro:
      'Desenvolvo aplicações web e mobile, unindo tecnologia, performance e interfaces que fazem sentido para quem as utiliza.',
    exploreProjects: 'Explorar projetos',
    resume: 'Acessar currículo',
    companies: 'Empresas em que trabalhei',
  },
  projects: {
    title: 'Projetos selecionados',
    intro:
      'Quatro produtos independentes, com telas reais e dados fictícios. Cada estudo de caso conta o problema, as decisões e o estágio atual.',
    stack: 'Tecnologias',
    caseStudy: 'Ver estudo de caso',
    items: {
      'cortes-studio': {
        tagline: 'Da gravação longa ao Short pronto para publicar.',
        description:
          'Aplicação que analisa gravações, sugere os melhores momentos, permite ajustar cada corte e gera Shorts e compilados com FFmpeg.',
        status: 'Projeto independente funcional',
        metaTitle: 'edição de vídeos com cortes sugeridos',
        stageAlt:
          'Revisão no Cortes Studio: um momento sugerido com ajustes de início e fim, ao lado de um Short vertical gerado',
      },
      keenly: {
        tagline: 'Todo lead enviado precisa chegar ao CRM.',
        description:
          'SaaS que acompanha a jornada dos leads, compara a origem com o HubSpot e abre um incidente quando encontra uma divergência.',
        status: 'Produto em desenvolvimento e validação técnica',
        metaTitle: 'monitoramento e conciliação de leads',
        stageAlt:
          'Visão geral do Keenly com totais de leads por estado e, ao lado, o detalhe de um lead confirmado',
      },
      seetable: {
        tagline: 'Um cardápio para cada restaurante, sobre a mesma plataforma.',
        description:
          'Cardápio digital white-label com feed de vídeos e pratos em 3D. O restaurante controla catálogo, mídia e identidade visual.',
        status: 'Produto em desenvolvimento',
        metaTitle: 'cardápios digitais imersivos',
        stageAlt:
          'Três cardápios do Seetable no celular, cada um com a identidade de um restaurante fictício: Ember Burger House, Oliva Trattoria e Noir Cocktail Club',
      },
      kaazy: {
        tagline: 'Da necessidade ao serviço entregue, na mesma conversa.',
        description:
          'Marketplace de profissionais sob demanda, com descoberta, conversa, propostas, contrato e acompanhamento da entrega.',
        status: 'Produto em desenvolvimento com demonstração funcional',
        metaTitle: 'marketplace de profissionais sob demanda',
        stageAlt: 'Descoberta de profissionais no Kaazy, com busca, categorias e trabalhos de cada pessoa',
      },
    },
  },
  caseStudy: {
    back: 'Todos os projetos',
    status: 'Situação',
    stack: 'Tecnologias',
    role: 'Atuação',
    roleTitle: 'Meu papel',
    summary: { title: 'Em resumo', problem: 'Problema', solution: 'Solução', result: 'Resultado verificado' },
    chapters: {
      label: 'Neste estudo',
      summary: 'Resumo',
      role: 'Papel',
      product: 'Produto',
      architecture: 'Arquitetura',
      decisions: 'Decisões',
      evidence: 'Resultados',
      status: 'Situação',
    },
    areas: {
      product: 'Produto',
      technical: 'Decisões técnicas',
      development: 'Desenvolvimento',
      validation: 'Validação',
    },
    enlarge: 'Ampliar',
    close: 'Fechar',
    decisions: 'Desafios e decisões',
    challenge: 'Desafio',
    decision: 'Decisão',
    works: 'O que já funciona',
    pending: 'O que ainda falta validar',
    captureNote: 'Telas reais do produto, com dados fictícios.',
    before: 'Antes',
    after: 'Depois',
    next: 'Próximo projeto',
    projects: 'Outros projetos',
    talk: {
      title: 'Quer ver por dentro?',
      text: 'O código e a demonstração são privados. Posso apresentar o projeto e as decisões em uma conversa.',
      action: 'Combinar uma conversa',
    },
  },
  experience: {
    title: 'Experiência',
    intro: 'Onde trabalhei, o que fiz em cada lugar e o que mudou depois.',
    note: 'Percentuais conforme meu currículo.',
    before: 'antes',
    after: 'depois',
    metrics: {
      load: 'tempo de carregamento',
      lighthouse: 'indicadores de desempenho no Lighthouse',
      onboarding: 'tempo de integração de novos usuários',
      errors: 'erros recorrentes',
      checkout: 'transações concluídas',
    },
    items: {
      freelance: {
        company: 'Freelancer',
        role: 'Desenvolvedor Front-end',
        period: '2026, até o momento',
        points: [
          'Crio telas responsivas para aplicações web de clientes diferentes, seguindo os padrões de cada produto.',
          'Integro as interfaces às APIs dos clientes para consultar e atualizar dados.',
        ],
      },
      philips: {
        company: 'Philips',
        role: 'Software Engineer',
        period: 'janeiro a maio de 2026',
        points: [
          'Refatorei componentes e o gerenciamento de estado para evitar renderizações desnecessárias em aplicações usadas na América Latina.',
          'Integrei aplicações web a APIs REST com equipes internacionais, em Scrum.',
        ],
      },
      crosoften: {
        company: 'Crosoften',
        role: 'Software Engineer',
        period: '2024 a 2025',
        points: [
          'Implementei os fluxos de cadastro e login do aplicativo, com autenticação via API.',
          'Desenvolvi APIs REST e modelei os relacionamentos do banco.',
          'Refatorei o backend para corrigir falhas de persistência.',
        ],
      },
      movely: {
        company: 'Movely',
        role: 'Software Engineer',
        period: '2023 a 2024',
        points: [
          'Otimizei o checkout de um e-commerce e integrei APIs ao fluxo de compra.',
          'Criei landing pages para captação de leads, pensadas primeiro para o celular.',
        ],
      },
    },
  },
  about: {
    lead: 'Engenharia que vai além da interface.',
    paragraphs: [
      'Sou desenvolvedor Full Stack com foco em Front-End, formado em Análise e Desenvolvimento de Sistemas. Desde 2023, atuo no desenvolvimento de aplicações web e mobile, com experiência em e-commerce, produtos digitais e aplicações utilizadas na América Latina.',
      'Minha atuação combina tecnologias como Angular, React e TypeScript com desenvolvimento back-end, integração de APIs e bancos de dados. Busco compreender cada produto como um todo, desde sua arquitetura até a experiência final do usuário.',
      'Acredito que um bom software é resultado do equilíbrio entre qualidade técnica, performance, usabilidade e atenção aos detalhes.',
    ],
    focusTitle: 'Atuação',
    focus: ['Aplicações web e mobile', 'Integrações, backend e dados'],
    locationTitle: 'Localização',
    location: 'Brasília, DF',
    educationTitle: 'Formação',
    education: {
      course: 'Análise e Desenvolvimento de Sistemas',
      school: 'Centro Universitário de Brasília (CEUB)',
      period: '2021 a 2023',
    },
    photoAlt:
      'Retrato em preto e branco de Alefy Xavier, de óculos de aro fino, barba curta e suéter escuro, olhando para a câmera',
  },
  specialties: {
    title: 'Com o que trabalho',
    intro: 'Cada área traz as ferramentas e onde elas foram usadas de verdade.',
    applied: 'Usei em',
    items: {
      frontend: {
        title: 'Interfaces web',
        text: 'Telas com muitos estados e dados que mudam, usadas em qualquer tamanho de tela.',
      },
      backend: {
        title: 'APIs e integrações',
        text: 'Regras de negócio e troca de dados entre sistemas que falham de formas diferentes.',
      },
      mobile: { title: 'Aplicativos móveis', text: 'Cadastro, login e autenticação em React Native.' },
      data: { title: 'Dados e arquitetura', text: 'Modelagem relacional, isolamento de acesso e publicação.' },
      performance: { title: 'Desempenho', text: 'Medir, encontrar o gargalo e medir de novo.' },
      quality: { title: 'Qualidade e produto', text: 'Escopo, critérios de aceite e testes que provam cada etapa.' },
    },
  },
  lab: {
    title: 'No laboratório: Rallyward',
    text: 'Jogo experimental de ação e estratégia para celular, em Unity e C#. O comandante avança e o exército o acompanha.',
    systems: 'Sistemas em desenvolvimento: movimentação, formação de tropas, combate, progressão e otimização para dispositivos móveis.',
    status: 'Experimento em desenvolvimento',
    caption: 'Arte conceitual gerada com IA. Não é uma captura do jogo.',
    alt: 'Ilustração conceitual: um comandante à frente de pequenos soldados em uma trilha de pedra na floresta',
  },
  contact: {
    title: 'Vamos construir algo juntos.',
    intro: 'Estou aberto a novas oportunidades, projetos e colaborações. Entre em contato para conversarmos.',
    email: 'E-mail',
    formTitle: 'Enviar mensagem',
    name: 'Nome',
    message: 'Mensagem',
    send: 'Enviar mensagem',
    sending: 'Enviando mensagem',
    sentTitle: 'Mensagem enviada',
    sentText: 'Vou responder no e-mail que você informou.',
    again: 'Escrever outra mensagem',
    failed: 'A mensagem não foi enviada. O texto continua aqui: tente de novo ou escreva para',
    resumeNote: 'PDF em português',
    unavailable: 'O formulário está indisponível no momento. Escreva direto para',
    errors: {
      name: 'Informe seu nome.',
      email: 'Informe seu e-mail.',
      emailFormat: 'Confira o e-mail. Exemplo: nome@empresa.com',
      message: 'Escreva a mensagem.',
    },
  },
  footer: { label: 'Rodapé', top: 'Voltar ao topo', rights: 'Todos os direitos reservados.' },
  notFound: {
    title: 'Página não encontrada',
    text: 'O endereço pode ter mudado ou ter sido digitado com algum erro.',
    action: 'Ir para o início',
  },
}
