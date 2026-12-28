import type { LocalizedCaseStudy } from './types'

export const content: LocalizedCaseStudy = {
  pt: {
    lead: 'Uma live de horas rende poucos minutos que valem publicar. O Cortes Studio encontra esses minutos, deixa a pessoa decidir e entrega o vídeo pronto.',
    role: 'Produto, arquitetura e desenvolvimento',
    summary: {
      problem: 'Aproveitar uma live em vídeos curtos exige rever horas de gravação antes de começar a editar.',
      solution: 'A aplicação transcreve, sugere momentos com justificativa e gera os vídeos depois que a pessoa aprova.',
      result: 'No pior caso medido, gerar um Short caiu de 112 para 43 segundos.',
    },
    context: {
      title: 'Achar o momento custa mais do que editar',
      paragraphs: [
        'Transformar uma live em Shorts exige assistir à gravação inteira, marcar os trechos, reenquadrar para vertical, legendar e exportar cada um. A maior parte do tempo vai embora antes da edição.',
        'A aplicação roda no próprio computador e cobre o caminho inteiro: importa a gravação, transcreve o áudio, sugere momentos com uma justificativa e gera os vídeos. Nada é publicado sozinho, porque a decisão final é de quem edita.',
      ],
    },
    contribution: {
      product: 'O problema, o fluxo de revisão e a regra de que nada é publicado sem uma decisão humana.',
      technical: 'Processamento local em blocos, fila que retoma de onde parou e renderização em uma única passada.',
      development: 'Interface em React e backend em Python, com ferramentas de IA como apoio em parte da implementação.',
      validation: 'Critérios de aceite, revisão dos vídeos gerados e leitura das medições da otimização.',
    },
    chapters: [
      {
        title: 'Cada sugestão explica por que foi escolhida',
        paragraphs: [
          'A análise combina transcrição, picos de áudio e reações para pontuar os trechos. O cartão mostra a nota, o motivo e a frase de abertura, então dá para aceitar ou descartar sem assistir a tudo.',
          'Início e fim mudam em passos de um segundo ou pela posição do player. Também é possível criar um corte do zero.',
        ],
        frame: 'card',
        shots: [
          {
            capture: 'cortes-card',
            alt: 'Cartão de um momento sugerido, com nota 71, motivo da escolha, frase de abertura, ajustes de início e fim e opções do Short',
          },
        ],
      },
      {
        title: 'O enquadramento vertical é ajustado antes de renderizar',
        paragraphs: [
          'No formato 9:16, a webcam vai para cima e o conteúdo para baixo. Quando a detecção automática não acerta, basta arrastar a região da câmera e conferir a prévia ao lado.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'cortes-framing',
            alt: 'Editor de enquadramento com a região da webcam marcada sobre o vídeo e a prévia vertical ao lado',
          },
        ],
      },
      {
        title: 'O resultado sai com a identidade do canal',
        paragraphs: [
          'Legendas, marca d’água e encerramento seguem a marca escolhida para o projeto. A mesma análise também gera um compilado horizontal, sem transcrever de novo.',
        ],
        frame: 'shorts',
        shots: [
          { capture: 'cortes-short-1', alt: 'Short vertical com a legenda “Meu Deus, ele apareceu do nada”' },
          { capture: 'cortes-short-2', alt: 'Short vertical com a legenda “chefe levanta o escudo, você não ataca”' },
          { capture: 'cortes-short-3', alt: 'Short vertical do momento em que o personagem cai da ponte' },
        ],
      },
    ],
    architecture: {
      title: 'Um processamento longo que pode parar e continuar',
      intro: 'Uma live leva muito tempo para processar. Por isso a análise é dividida em blocos, e cada bloco concluído fica salvo.',
      stages: [
        { title: 'Entrada', nodes: [{ name: 'Arquivo ou link', note: 'sem cópia quando está no mesmo disco' }] },
        {
          title: 'Análise',
          nodes: [
            { name: 'whisper.cpp', note: 'transcrição local em blocos de 5 min' },
            { name: 'Sinais de áudio', note: 'energia, risadas e silêncio' },
            { name: 'Seleção', note: 'regras locais, com IA opcional' },
          ],
        },
        { title: 'Revisão', nodes: [{ name: 'React', note: 'player, cortes e enquadramento' }] },
        { title: 'Saída', nodes: [{ name: 'FFmpeg', note: 'Shorts 9:16 e compilados 16:9' }] },
      ],
      notes: ['FastAPI expõe a API local e coordena uma fila persistente.', 'SQLite guarda projetos, sugestões e tarefas.'],
    },
    decisions: [
      {
        challenge: 'Interromper o processamento de uma gravação longa fazia perder o trabalho já feito.',
        decision: 'Fila persistente e análise por blocos. Ao reabrir, o que já foi transcrito é reaproveitado.',
      },
      {
        challenge: 'Um Short era recodificado de três a cinco vezes até ficar pronto.',
        decision: 'Renderização em uma única passada do FFmpeg, com volta ao caminho completo quando ela não se aplica.',
      },
      {
        challenge: 'Um trecho sem áudio podia virar vídeo sem ninguém notar.',
        decision: 'O áudio é conferido antes e depois de gerar. Silêncio longo bloqueia a geração até alguém confirmar que é intencional.',
      },
      {
        challenge: 'Gerar de novo podia substituir um vídeo bom por um com defeito.',
        decision: 'O arquivo novo só entra no lugar do anterior depois de validado.',
      },
    ],
    evidence: {
      title: 'Quanto tempo a otimização economizou',
      intro: 'Medições feitas com uma live de 100 minutos em 1080p60, em um Ryzen 7 5700U sem placa de vídeo dedicada.',
      comparisons: [
        { label: 'Gerar um Short, no pior caso', before: 112, after: 43, beforeText: '112 s', afterText: '43 s' },
        { label: 'Gerar um compilado de 60 minutos', before: 1769, after: 1099, beforeText: '1.769 s', afterText: '1.099 s' },
        { label: 'Pico de memória no compilado', before: 4.3, after: 1.2, beforeText: '4,3 GB', afterText: '1,2 GB' },
      ],
      facts: [{ value: '448', label: 'testes de backend aprovados nessa rodada' }],
      source: 'Relatório de otimização do projeto, 4 de novembro de 2026.',
    },
    works: [
      'Importação, transcrição, sugestões, revisão e geração de Shorts e compilados.',
      'Retomada do processamento depois de fechar o aplicativo.',
      'Mais de uma identidade visual, escolhida por projeto.',
    ],
    pending: [
      'Aplicação local para Windows, sem versão hospedada.',
      'Em trechos com música, a transcrição ainda pode inventar letra.',
      'A rodada completa de 100 minutos com a última correção de transcrição não foi repetida.',
    ],
  },
  en: {
    lead: 'A stream that runs for hours holds a few minutes worth posting. Cortes Studio finds those minutes, leaves the decision to the editor, and delivers the finished video.',
    role: 'Product, architecture, and development',
    summary: {
      problem: 'Turning a stream into short videos means rewatching hours of footage before any editing starts.',
      solution: 'The application transcribes, suggests moments with a reason for each, and renders the videos once the editor approves.',
      result: 'In the worst case measured, rendering a Short dropped from 112 to 43 seconds.',
    },
    context: {
      title: 'Finding the moment costs more than editing it',
      paragraphs: [
        'Turning a stream into Shorts means watching the entire recording, marking the good parts, reframing to vertical, adding captions, and exporting each one. Most of the time is gone before the editing starts.',
        'The application runs on the editor’s own computer and covers the whole path: it imports the recording, transcribes the audio, suggests moments with a reason for each, and renders the videos. Nothing is published automatically, because the final call belongs to the editor.',
      ],
    },
    contribution: {
      product: 'The problem, the review flow, and the rule that nothing is published without a human decision.',
      technical: 'Local processing in blocks, a queue that resumes where it stopped, and single-pass rendering.',
      development: 'React interface and Python backend, with AI tools supporting part of the implementation.',
      validation: 'Acceptance criteria, review of the rendered videos, and reading of the optimization measurements.',
    },
    chapters: [
      {
        title: 'Every suggestion explains why it was picked',
        paragraphs: [
          'The analysis combines the transcript, audio peaks, and reactions to score each passage. The card shows the score, the reason, and the opening line, so you can accept or discard it without watching everything.',
          'Start and end move in one-second steps or snap to the player position. You can also create a cut from scratch.',
        ],
        frame: 'card',
        shots: [
          {
            capture: 'cortes-card',
            alt: 'Card for a suggested moment, with a score of 71, the reason it was picked, its opening line, start and end controls, and Short options',
          },
        ],
      },
      {
        title: 'Vertical framing is adjusted before rendering',
        paragraphs: [
          'In 9:16, the webcam goes on top and the content goes below. When automatic detection misses, you drag the camera region and check the preview next to it.',
        ],
        frame: 'window',
        shots: [
          {
            capture: 'cortes-framing',
            alt: 'Framing editor with the webcam region marked over the video and the vertical preview beside it',
          },
        ],
      },
      {
        title: 'The output carries the channel’s identity',
        paragraphs: [
          'Captions, watermark, and closing card follow the brand chosen for the project. The same analysis also produces a horizontal compilation, with no second transcription.',
        ],
        frame: 'shorts',
        shots: [
          { capture: 'cortes-short-1', alt: 'Vertical Short with a Portuguese caption, from the scene at night' },
          { capture: 'cortes-short-2', alt: 'Vertical Short with a Portuguese caption about the boss raising its shield' },
          { capture: 'cortes-short-3', alt: 'Vertical Short of the moment the character falls off the bridge' },
        ],
      },
    ],
    architecture: {
      title: 'Long processing that can stop and resume',
      intro: 'A stream takes a long time to process, so the analysis is split into blocks and every finished block is saved.',
      stages: [
        { title: 'Input', nodes: [{ name: 'File or link', note: 'not copied when it’s on the same drive' }] },
        {
          title: 'Analysis',
          nodes: [
            { name: 'whisper.cpp', note: 'local transcription in 5-minute blocks' },
            { name: 'Audio signals', note: 'energy, laughter, and silence' },
            { name: 'Selection', note: 'local rules, with optional AI' },
          ],
        },
        { title: 'Review', nodes: [{ name: 'React', note: 'player, cuts, and framing' }] },
        { title: 'Output', nodes: [{ name: 'FFmpeg', note: '9:16 Shorts and 16:9 compilations' }] },
      ],
      notes: ['FastAPI exposes the local API and runs a persistent queue.', 'SQLite stores projects, suggestions, and jobs.'],
    },
    decisions: [
      {
        challenge: 'Interrupting a long recording threw away the work already done.',
        decision: 'A persistent queue and block-by-block analysis. On reopening, whatever was transcribed is reused.',
      },
      {
        challenge: 'A Short was re-encoded three to five times before it was done.',
        decision: 'Rendering in a single FFmpeg pass, falling back to the full path when that doesn’t apply.',
      },
      {
        challenge: 'A passage with no audio could become a video without anyone noticing.',
        decision: 'Audio is checked before and after rendering. Long silence blocks the render until someone confirms it’s intentional.',
      },
      {
        challenge: 'Rendering again could replace a good video with a broken one.',
        decision: 'The new file only takes the old one’s place after it passes validation.',
      },
    ],
    evidence: {
      title: 'How much time the optimization saved',
      intro: 'Measured with a 100-minute stream in 1080p60, on a Ryzen 7 5700U with no dedicated graphics card.',
      comparisons: [
        { label: 'Rendering a Short, worst case', before: 112, after: 43, beforeText: '112 s', afterText: '43 s' },
        { label: 'Rendering a 60-minute compilation', before: 1769, after: 1099, beforeText: '1,769 s', afterText: '1,099 s' },
        { label: 'Peak memory for the compilation', before: 4.3, after: 1.2, beforeText: '4.3 GB', afterText: '1.2 GB' },
      ],
      facts: [{ value: '448', label: 'backend tests passing in that round' }],
      source: 'Project optimization report, November 4, 2026.',
    },
    works: [
      'Import, transcription, suggestions, review, and rendering of Shorts and compilations.',
      'Processing resumes after the application is closed.',
      'More than one visual identity, chosen per project.',
    ],
    pending: [
      'It’s a local Windows application, with no hosted version.',
      'Over music, the transcription can still make up lyrics.',
      'The full 100-minute round hasn’t been repeated with the latest transcription fix.',
    ],
  },
}
