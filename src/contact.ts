/** Canais diretos públicos do Danilo (os mesmos do portfólio danilodg.github.io). */
const whatsappNumber = '91984710999'

/** Número no formato internacional exigido pelo wa.me (Brasil = 55). */
export const whatsappHref = `55${whatsappNumber}`

/** Número como aparece na tela. */
export const whatsappDisplay = '(91) 98471-0999'

export const publicEmail = 'danilo.gomes.dg91@gmail.com'

/** Link do WhatsApp com mensagem pré-preenchida. */
export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${whatsappHref}?text=${encodeURIComponent(message)}`
}
