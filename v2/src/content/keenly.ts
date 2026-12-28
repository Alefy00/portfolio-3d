import type { LocalizedCaseStudy } from './types'

export const content: LocalizedCaseStudy = {
  pt: {
    lead: 'O formulário diz “enviado”, mas ninguém garante que o contato chegou ao CRM. O Keenly confere cada lead na origem e no destino, e avisa quando os dois não batem.',
    role: 'Produto, regras de negócio e arquitetura',
    summary: {
      problem: 'Um formulário pode dizer “enviado” sem que o contato chegue ao CRM, e ninguém percebe.',
      solution: 'Cada lead é conferido na origem e no destino. Divergências viram um incidente com a evidência.',
      result: '8 de 8 cenários reais de conciliação confirmados com uma conta de teste do HubSpot.',
    },
    context: {
      title: 'O erro que ninguém vê até faltar uma venda',
      paragraphs: [
        'Entre o formulário do site e o CRM existem integrações, automações e limites de API. Quando uma dessas partes falha, o visitante vê a mensagem de sucesso e o time comercial não vê nada.',
        'O Keenly é uma camada de observação entre a origem e o CRM, e não um substituto dele. Hoje o destino integrado é o HubSpot, com acesso somente de leitura.',
      ],
    },
    contribution: {
      product: 'Os estados possíveis de um lead, as regras de conciliação e o que conta como prova.',
      technical: 'Recebimento separado do processamento, deduplicação no banco e acesso somente de leitura ao CRM.',
      development: 'Implementação feita com ferramentas de IA, sob minha direção técnica.',
      validation: 'Critérios para avançar cada etapa e cenários de integração com o HubSpot de teste.',
    },
    chapters: [
      {
        title: 'Ausência de prova não é prova de ausência',
        paragraphs: [
          'Um lead só é dado como divergente depois que a janela de entrega termina e a consulta ao CRM funciona. Se a API do destino está fora do ar, o estado é inconclusivo, e não uma falha inventada.',
          'Cada decisão guarda horário, evidência e versão da regra que a produziu.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'keenly-lead-light',
            alt: 'Detalhe de um lead confirmado, com fatos da verificação à esquerda e linha do tempo à direita. O e-mail aparece mascarado',
          },
        ],
      },
      {
        title: 'Falhas repetidas viram um incidente, e não cem alertas',
        paragraphs: [
          'Ocorrências com a mesma causa são agrupadas. O incidente traz a causa provável, as verificações recomendadas e o histórico, e reabre sozinho se o problema voltar.',
          'O diagnóstico é determinístico. A análise por IA é opcional e nunca altera um estado.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'keenly-incident',
            alt: 'Incidente resolvido com diagnóstico, verificações recomendadas, ocorrências e histórico de estados',
          },
        ],
      },
      {
        title: 'A mesma leitura no celular',
        paragraphs: ['Totais por estado, filtros e detalhe do lead se reorganizam para uma coluna, sem esconder a evidência.'],
        frame: 'phones',
        shots: [
          { capture: 'keenly-mobile', alt: 'Visão geral do Keenly no celular, com totais por estado' },
          { capture: 'keenly-mobile-lead', alt: 'Detalhe de um lead no celular' },
        ],
      },
    ],
    architecture: {
      title: 'Receber rápido, conciliar depois',
      intro: 'O recebimento valida, grava e responde. Todo o trabalho demorado acontece fora da requisição, em uma fila.',
      stages: [
        {
          title: 'Origem',
          nodes: [
            { name: 'Formulários', note: 'requisição assinada' },
            { name: 'Webhook universal' },
            { name: 'Monitor sintético', note: 'Playwright' },
          ],
        },
        { title: 'Registro', nodes: [{ name: 'Evento normalizado', note: 'chave de idempotência no banco' }] },
        {
          title: 'Processamento',
          nodes: [
            { name: 'Fila e agendamento', note: 'Supabase Cron' },
            { name: 'Conciliação', note: 'consulta o HubSpot, com novas tentativas' },
          ],
        },
        { title: 'Leitura', nodes: [{ name: 'Estados e incidentes' }, { name: 'Alertas e relatórios' }] },
      ],
      notes: [
        'Next.js e TypeScript na aplicação, publicada na Vercel.',
        'PostgreSQL com RLS isola os dados de cada workspace.',
      ],
    },
    decisions: [
      {
        challenge: 'O mesmo evento pode ser entregue mais de uma vez.',
        decision: 'A deduplicação é uma restrição do banco, e não um cache. Reprocessar não conta o lead duas vezes.',
      },
      {
        challenge: 'O contato pode já existir no CRM antes do envio.',
        decision: 'Contato preexistente é um caso próprio. Encontrar o e-mail não basta para confirmar uma entrega nova.',
      },
      {
        challenge: 'O CRM limita requisições e fica indisponível.',
        decision: 'Novas tentativas com espera crescente e tratamento diferente para erro de permissão, limite e tempo esgotado.',
      },
      {
        challenge: 'Testes automáticos poderiam inflar os números do cliente.',
        decision: 'Leads sintéticos são marcados na entrada e ficam fora de todas as taxas.',
      },
    ],
    evidence: {
      title: 'Validado com um CRM de verdade',
      intro: 'A prova técnica rodou contra uma conta de teste do HubSpot, com o processamento feito só pelo agendador.',
      facts: [
        { value: '8 de 8', label: 'cenários reais de conciliação confirmados' },
        { value: '5', label: 'estados possíveis para um lead, cada um com critério próprio' },
      ],
      source: 'Registro da primeira etapa do projeto, 22 de dezembro de 2026.',
    },
    works: [
      'Recebimento, conciliação com HubSpot, incidentes, monitores e relatórios.',
      'Interface em português e inglês, nos temas claro e escuro.',
      'Isolamento de dados por workspace.',
    ],
    pending: [
      'Não foi lançado comercialmente.',
      'A análise por IA ainda não foi validada com o provedor real.',
      'O envio de alertas para e-mails externos ainda precisa ser validado.',
    ],
  },
  en: {
    lead: 'The form says “sent,” but nobody guarantees the contact reached the CRM. Keenly checks every lead at the source and at the destination, and tells you when they don’t match.',
    role: 'Product, business rules, and architecture',
    summary: {
      problem: 'A form can say “sent” without the contact ever reaching the CRM, and nobody notices.',
      solution: 'Every lead is checked at the source and at the destination. Mismatches become an incident with its evidence.',
      result: '8 of 8 real reconciliation scenarios confirmed with a HubSpot test account.',
    },
    context: {
      title: 'The failure nobody sees until a sale goes missing',
      paragraphs: [
        'Between a website form and the CRM there are integrations, automations, and API limits. When one of them fails, the visitor sees a success message and the sales team sees nothing.',
        'Keenly is an observation layer between the source and the CRM, not a replacement for it. Today the integrated destination is HubSpot, with read-only access.',
      ],
    },
    contribution: {
      product: 'The possible states of a lead, the reconciliation rules, and what counts as proof.',
      technical: 'Ingestion separate from processing, deduplication in the database, and read-only access to the CRM.',
      development: 'Implementation done with AI tools, under my technical direction.',
      validation: 'Criteria for moving each stage forward and integration scenarios with the HubSpot test account.',
    },
    chapters: [
      {
        title: 'No proof of delivery isn’t proof of failure',
        paragraphs: [
          'A lead is only flagged as a discrepancy once the delivery window closes and the CRM lookup works. If the destination API is down, the state is inconclusive instead of a made-up failure.',
          'Every decision keeps its time, its evidence, and the version of the rule behind it.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'keenly-lead-light',
            alt: 'Detail of a confirmed lead, with the check’s facts on the left and the timeline on the right. The email address is masked',
          },
        ],
      },
      {
        title: 'Repeated failures become one incident, not a hundred alerts',
        paragraphs: [
          'Occurrences with the same cause are grouped. The incident shows the probable cause, the recommended checks, and the history, and it reopens on its own if the problem comes back.',
          'The diagnosis is deterministic. AI analysis is optional and never changes a state.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'keenly-incident',
            alt: 'A resolved incident with its diagnosis, recommended checks, occurrences, and state history',
          },
        ],
      },
      {
        title: 'The same reading on a phone',
        paragraphs: ['Totals by state, filters, and lead details rearrange into one column without hiding the evidence.'],
        frame: 'phones',
        shots: [
          { capture: 'keenly-mobile', alt: 'Keenly overview on a phone, with totals by state' },
          { capture: 'keenly-mobile-lead', alt: 'Lead detail on a phone' },
        ],
      },
    ],
    architecture: {
      title: 'Receive fast, reconcile later',
      intro: 'Ingestion validates, stores, and responds. All the slow work happens outside the request, in a queue.',
      stages: [
        {
          title: 'Source',
          nodes: [
            { name: 'Forms', note: 'signed request' },
            { name: 'Universal webhook' },
            { name: 'Synthetic monitor', note: 'Playwright' },
          ],
        },
        { title: 'Record', nodes: [{ name: 'Normalized event', note: 'idempotency key in the database' }] },
        {
          title: 'Processing',
          nodes: [
            { name: 'Queue and schedule', note: 'Supabase Cron' },
            { name: 'Reconciliation', note: 'queries HubSpot, with retries' },
          ],
        },
        { title: 'Reading', nodes: [{ name: 'States and incidents' }, { name: 'Alerts and reports' }] },
      ],
      notes: [
        'The application uses Next.js and TypeScript, deployed on Vercel.',
        'PostgreSQL with RLS isolates each workspace’s data.',
      ],
    },
    decisions: [
      {
        challenge: 'The same event can be delivered more than once.',
        decision: 'Deduplication is a database constraint, not a cache. Reprocessing never counts a lead twice.',
      },
      {
        challenge: 'The contact may already exist in the CRM before the form is sent.',
        decision: 'An existing contact is its own case. Finding the email address isn’t enough to confirm a new delivery.',
      },
      {
        challenge: 'The CRM limits requests and has outages.',
        decision: 'Retries with increasing delays, and different handling for permission errors, rate limits, and timeouts.',
      },
      {
        challenge: 'Automated tests could inflate the client’s numbers.',
        decision: 'Synthetic leads are marked on arrival and left out of every rate.',
      },
    ],
    evidence: {
      title: 'Validated against a real CRM',
      intro: 'The technical proof ran against a HubSpot test account, with all processing done by the scheduler.',
      facts: [
        { value: '8 of 8', label: 'real reconciliation scenarios confirmed' },
        { value: '5', label: 'possible states for a lead, each with its own criteria' },
      ],
      source: 'Record of the project’s first stage, December 22, 2026.',
    },
    works: [
      'Ingestion, HubSpot reconciliation, incidents, monitors, and reports.',
      'Interface in Portuguese and English, with light and dark themes.',
      'Data isolation per workspace.',
    ],
    pending: [
      'It hasn’t been launched commercially.',
      'AI analysis hasn’t been validated with the real provider yet.',
      'Alerts to external email addresses still need to be validated.',
    ],
  },
}
