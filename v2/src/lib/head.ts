import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { dictionaries } from '../i18n/dictionaries'
import { pathFor, siteUrl, type Language, type Route } from './routes'

const documentLang: Record<Language, string> = { pt: 'pt-BR', en: 'en-US' }

export interface Head {
  lang: string
  title: string
  description: string
  canonical: string
  image: string
  imageAlt: string
}

/** Fonte única dos metadados: usada no build (HTML estático) e na troca de idioma. */
export function headFor(language: Language, route: Route): Head {
  const t = dictionaries[language]
  const meta =
    route.page === 'project'
      ? {
          title: `${projects[route.id].name}: ${t.projects.items[route.id].metaTitle} | Alefy Xavier`,
          description: t.projects.items[route.id].description,
        }
      : route.page === 'home'
        ? t.meta
        : { title: `${t.notFound.title} | Alefy Xavier`, description: t.notFound.text }
  return {
    ...meta,
    lang: documentLang[language],
    canonical: siteUrl + pathFor(language, route),
    image: `${siteUrl}/og/${route.page === 'project' ? route.id : 'home'}.png`,
    imageAlt: route.page === 'project' ? projects[route.id].name : t.meta.imageAlt,
  }
}

export function applyHead(language: Language, route: Route): void {
  const head = headFor(language, route)
  document.documentElement.lang = head.lang
  document.title = head.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', head.description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', head.canonical)
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function structuredData(language: Language, route: Route) {
  const t = dictionaries[language]
  const person = {
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: profile.name,
    url: siteUrl,
    jobTitle: 'Software Engineer',
    description: t.meta.description,
    sameAs: [profile.github, profile.linkedin],
    alumniOf: { '@type': 'CollegeOrUniversity', name: t.about.education.school },
  }
  if (route.page === 'home')
    return {
      '@context': 'https://schema.org',
      '@graph': [
        person,
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}/#website`,
          url: siteUrl + pathFor(language, route),
          name: profile.name,
          inLanguage: documentLang[language],
          author: { '@id': person['@id'] },
        },
      ],
    }
  if (route.page !== 'project') return null
  const item = t.projects.items[route.id]
  const url = siteUrl + pathFor(language, route)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      {
        '@type': 'CreativeWork',
        '@id': `${url}#project`,
        url,
        name: projects[route.id].name,
        description: item.description,
        creativeWorkStatus: item.status,
        inLanguage: documentLang[language],
        creator: { '@id': person['@id'] },
        keywords: projects[route.id].stack.join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: t.nav.sections.home,
            item: siteUrl + pathFor(language, { page: 'home' }),
          },
          { '@type': 'ListItem', position: 2, name: projects[route.id].name, item: url },
        ],
      },
    ],
  }
}

/** Marcação do <head> de cada página estática. */
export function renderHead(language: Language, route: Route): string {
  const head = headFor(language, route)
  const other: Language = language === 'pt' ? 'en' : 'pt'
  const tags = [
    `<title>${escape(head.title)}</title>`,
    `<meta name="description" content="${escape(head.description)}" />`,
  ]
  if (route.page === 'not-found') return [...tags, '<meta name="robots" content="noindex" />'].join('\n    ')
  const url = (lang: Language) => siteUrl + pathFor(lang, route)
  const og: Record<string, string> = {
    'og:type': route.page === 'home' ? 'website' : 'article',
    'og:site_name': profile.name,
    'og:locale': documentLang[language].replace('-', '_'),
    'og:locale:alternate': documentLang[other].replace('-', '_'),
    'og:url': head.canonical,
    'og:title': head.title,
    'og:description': head.description,
    'og:image': head.image,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': head.imageAlt,
  }
  const data = JSON.stringify(structuredData(language, route)).replace(/</g, '\\u003c')
  return [
    ...tags,
    `<link rel="canonical" href="${head.canonical}" />`,
    `<link rel="alternate" hreflang="pt-BR" href="${url('pt')}" />`,
    `<link rel="alternate" hreflang="en" href="${url('en')}" />`,
    `<link rel="alternate" hreflang="x-default" href="${url('pt')}" />`,
    ...Object.entries(og).map(([key, value]) => `<meta property="${key}" content="${escape(value)}" />`),
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/ld+json">${data}</script>`,
  ].join('\n    ')
}
