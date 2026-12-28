/** Âncoras do header, na ordem. Um trecho da página informa a sua com data-nav. */
export const navSections = ['home', 'projects', 'experience', 'about', 'contact'] as const
export type SectionId = (typeof navSections)[number]
