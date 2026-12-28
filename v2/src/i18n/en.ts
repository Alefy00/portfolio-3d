import type { Dictionary } from './pt'

export const en: Dictionary = {
  meta: {
    title: 'Alefy Xavier | Full Stack Software Engineer, front-end focused',
    description:
      'Portfolio of Alefy Xavier, a full stack software engineer focused on front-end. Web and mobile applications, integrations, and four independent case studies.',
    imageAlt: 'AX monogram and the name Alefy Xavier',
  },
  nav: {
    skip: 'Skip to content',
    label: 'Main navigation',
    home: 'Alefy Xavier, home',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    language: 'Language',
    resume: 'Résumé',
    newTab: 'opens in a new tab',
    sections: {
      home: 'Home',
      projects: 'Projects',
      experience: 'Experience',
      about: 'About',
      contact: 'Contact',
    },
  },
  hero: {
    headline: 'Software engineering with a focus on user experience.',
    role: 'Software Engineer & Full Stack Developer',
    intro:
      'I build web and mobile applications that combine technology, performance, and thoughtfully crafted user interfaces.',
    exploreProjects: 'Explore projects',
    resume: 'View résumé',
    companies: 'Companies I’ve worked with',
  },
  projects: {
    title: 'Selected projects',
    intro:
      'Four independent products, shown with real screens and fictional data. Each case study covers the problem, the decisions, and where the product stands today.',
    stack: 'Technologies',
    caseStudy: 'View case study',
    items: {
      'cortes-studio': {
        tagline: 'From a long recording to a Short that’s ready to post.',
        description:
          'An application that analyzes recordings, suggests the best moments, lets you adjust every cut, and renders Shorts and compilations with FFmpeg.',
        status: 'Working independent project',
        metaTitle: 'video editing with suggested cuts',
        stageAlt:
          'Review in Cortes Studio: a suggested moment with start and end controls, next to a rendered vertical Short',
      },
      keenly: {
        tagline: 'Every lead you send has to reach the CRM.',
        description:
          'A SaaS that follows each lead’s journey, compares the source with HubSpot, and opens an incident when the two don’t match.',
        status: 'In development and technical validation',
        metaTitle: 'lead monitoring and reconciliation',
        stageAlt:
          'Keenly overview with lead totals by state and, beside it, the detail of a confirmed lead',
      },
      seetable: {
        tagline: 'A menu for every restaurant, on a single platform.',
        description:
          'A white-label digital menu with a video feed and dishes in 3D. The restaurant controls its catalog, media, and visual identity.',
        status: 'In development',
        metaTitle: 'immersive digital menus',
        stageAlt:
          'Three Seetable menus on phones, each with the identity of a fictional restaurant: Ember Burger House, Oliva Trattoria, and Noir Cocktail Club',
      },
      kaazy: {
        tagline: 'From the need to the delivered service, in one conversation.',
        description:
          'A marketplace for on-demand professionals, covering discovery, chat, proposals, contracts, and delivery tracking.',
        status: 'In development, with a working demo',
        metaTitle: 'on-demand professionals marketplace',
        stageAlt: 'Discovering professionals in Kaazy, with search, categories, and each person’s work',
      },
    },
  },
  caseStudy: {
    back: 'All projects',
    status: 'Status',
    stack: 'Technologies',
    role: 'Role',
    roleTitle: 'My role',
    summary: { title: 'In short', problem: 'Problem', solution: 'Solution', result: 'Verified result' },
    chapters: {
      label: 'In this case study',
      summary: 'Summary',
      role: 'Role',
      product: 'Product',
      architecture: 'Architecture',
      decisions: 'Decisions',
      evidence: 'Results',
      status: 'Status',
    },
    areas: {
      product: 'Product',
      technical: 'Technical decisions',
      development: 'Development',
      validation: 'Validation',
    },
    enlarge: 'Enlarge',
    close: 'Close',
    decisions: 'Challenges and decisions',
    challenge: 'Challenge',
    decision: 'Decision',
    works: 'What works today',
    pending: 'What still needs validation',
    captureNote: 'Real product screens in Portuguese, with fictional data.',
    before: 'Before',
    after: 'After',
    next: 'Next project',
    projects: 'Other projects',
    talk: {
      title: 'Want to look inside?',
      text: 'The code and the demo are private. I can walk you through the project and its decisions in a call.',
      action: 'Set up a conversation',
    },
  },
  experience: {
    title: 'Experience',
    intro: 'Where I’ve worked, what I did in each place, and what changed afterwards.',
    note: 'Percentages as stated in my résumé.',
    before: 'before',
    after: 'after',
    metrics: {
      load: 'load time',
      lighthouse: 'Lighthouse performance scores',
      onboarding: 'time to onboard new users',
      errors: 'recurring errors',
      checkout: 'completed transactions',
    },
    items: {
      freelance: {
        company: 'Freelance',
        role: 'Front-end Developer',
        period: '2026 to present',
        points: [
          'I build responsive screens for different clients’ web applications, following each product’s standards.',
          'I connect the interfaces to client APIs to read and update data.',
        ],
      },
      philips: {
        company: 'Philips',
        role: 'Software Engineer',
        period: 'January to May 2026',
        points: [
          'Refactored components and state management to prevent unnecessary re-renders in applications used across Latin America.',
          'Integrated web applications with REST APIs, working with international Scrum teams.',
        ],
      },
      crosoften: {
        company: 'Crosoften',
        role: 'Software Engineer',
        period: '2024 to 2025',
        points: [
          'Built the app’s sign-up and login flows, backed by an authentication API.',
          'Developed REST APIs and designed the relational schemas.',
          'Refactored the backend to fix data persistence failures.',
        ],
      },
      movely: {
        company: 'Movely',
        role: 'Software Engineer',
        period: '2023 to 2024',
        points: [
          'Optimized an e-commerce checkout and integrated APIs into the purchase flow.',
          'Built lead generation landing pages, designed for phones first.',
        ],
      },
    },
  },
  about: {
    lead: 'Engineering beyond the interface.',
    paragraphs: [
      'I’m a Full Stack Developer with a front-end focus and a degree in Systems Analysis and Development. Since 2023, I’ve been building web and mobile applications, with experience in e-commerce, digital products, and applications used across Latin America.',
      'My work combines technologies such as Angular, React, and TypeScript with back-end development, API integrations, and databases. I approach each product holistically, from its architecture to the final user experience.',
      'I believe great software is built by balancing technical quality, performance, usability, and attention to detail.',
    ],
    focusTitle: 'Focus',
    focus: ['Web and mobile applications', 'Integrations, backend, and data'],
    locationTitle: 'Location',
    location: 'Brasília, Brazil',
    educationTitle: 'Education',
    education: {
      course: 'Systems Analysis and Development',
      school: 'Centro Universitário de Brasília (CEUB)',
      period: '2021 to 2023',
    },
    photoAlt:
      'Black and white portrait of Alefy Xavier in thin-framed glasses, a short beard, and a dark sweater, looking at the camera',
  },
  specialties: {
    title: 'What I work with',
    intro: 'Each area lists its tools and where I’ve actually used them.',
    applied: 'Used at',
    items: {
      frontend: {
        title: 'Web interfaces',
        text: 'Screens with many states and changing data, used at every screen size.',
      },
      backend: {
        title: 'APIs and integrations',
        text: 'Business rules, and data exchange between systems that each fail in their own way.',
      },
      mobile: { title: 'Mobile apps', text: 'Sign-up, login, and authentication in React Native.' },
      data: { title: 'Data and architecture', text: 'Relational modeling, access isolation, and deployment.' },
      performance: { title: 'Performance', text: 'Measure, find the bottleneck, and measure again.' },
      quality: { title: 'Quality and product', text: 'Scope, acceptance criteria, and tests that prove each stage.' },
    },
  },
  lab: {
    title: 'In the lab: Rallyward',
    text: 'An experimental action and strategy game for mobile, built with Unity and C#. The commander moves forward and the army follows.',
    systems: 'Systems in development: movement, troop formation, combat, progression, and optimization for mobile devices.',
    status: 'Experiment in development',
    caption: 'AI-generated concept art. Not a game screenshot.',
    alt: 'Concept illustration: a commander leading small soldiers along a stone path in the forest',
  },
  contact: {
    title: 'Let’s build something together.',
    intro: 'I’m open to new opportunities, projects, and collaborations. Get in touch and let’s start a conversation.',
    email: 'Email',
    formTitle: 'Send a message',
    name: 'Name',
    message: 'Message',
    send: 'Send message',
    sending: 'Sending message',
    sentTitle: 'Message sent',
    sentText: 'I’ll reply to the email address you provided.',
    again: 'Write another message',
    failed: 'Your message wasn’t sent. The text is still here: try again or write to',
    resumeNote: 'PDF in English',
    unavailable: 'The form is unavailable right now. Write directly to',
    errors: {
      name: 'Enter your name.',
      email: 'Enter your email.',
      emailFormat: 'Check the email address. Example: name@company.com',
      message: 'Write your message.',
    },
  },
  footer: { label: 'Footer', top: 'Back to top', rights: 'All rights reserved.' },
  notFound: {
    title: 'Page not found',
    text: 'The address may have changed or been typed incorrectly.',
    action: 'Go to the home page',
  },
}
