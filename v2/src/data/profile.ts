export const profile = {
  name: 'Alefy Xavier',
  email: 'alefy_sx@hotmail.com',
  github: 'https://github.com/Alefy00',
  /** Endereço que consta no currículo atual. O da V1 era /in/alefy-xavier-developer/. */
  linkedin: 'https://www.linkedin.com/in/alefy-xavier/',
  /** Currículo por idioma. Com null, nenhum link de currículo é exibido. */
  resume: {
    pt: '/curriculo/alefy-xavier-curriculo.pdf',
    en: '/curriculo/alefy-xavier-resume.pdf',
  } as { readonly pt: string; readonly en: string } | null,
  /**
   * Foto real, quando existir: importe o arquivo aqui e preencha as dimensões.
   * Com null, a seção Sobre usa a composição sem foto.
   */
  photo: null as { readonly src: string; readonly width: number; readonly height: number } | null,
} as const
