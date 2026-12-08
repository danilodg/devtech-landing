import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { AlertCircle, AppWindow, ArrowRight, Bot, Building2, CheckCircle2, Clock3, Code2, Cpu, Headset, LifeBuoy, MonitorCog, ServerCog, ShieldCheck, Sparkles, UserRoundCog, Workflow, Wrench } from 'lucide-react'
import { Button, Card, GlassPanel, Input, SectionLabel, SiteBackground, Tag, Textarea } from 'auralith-ui'

import { SiteHeader } from './components/SiteHeader'
import { MailIcon, WhatsAppIcon } from './components/icons'
import { buildWhatsAppUrl, publicEmail, whatsappDisplay } from './contact'
import { enableSpotlight, observeReveals } from './motion'

type Language = 'en' | 'pt'
type ThemeMode = 'dark' | 'light' | 'system'
type FormStatus = { type: 'idle' | 'sending' | 'success' | 'error'; message: string }

const LANGUAGE_STORAGE_KEY = 'devtech:language'
const THEME_STORAGE_KEY = 'devtech:theme'
const SECTION_IDS = ['home', 'services', 'support-ti', 'method', 'contact'] as const
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() || ''
const formSubmitToken = import.meta.env.VITE_FORMSUBMIT_TOKEN?.trim()
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
const supabaseContactFunction = import.meta.env.VITE_SUPABASE_CONTACT_FUNCTION?.trim() || 'contact-lead'
const isContactConfigured = Boolean(contactEmail || formSubmitToken || (supabaseUrl && supabasePublishableKey))

function formatPhoneMask(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)

  if (digits.length <= 2) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

const dictionary = {
  pt: {
    brandRole: 'Suporte de TI e Software',
    menu: {
      home: 'Início',
      services: 'Serviços',
      supportTi: 'Suporte',
      method: 'Método',
      contact: 'Contato',
    },
    hero: {
      eyebrow: 'Suporte de TI + software sob medida',
      title: 'A tecnologia da sua empresa funcionando, para você focar no negócio',
      subtitle:
        'A DevTech cuida dos computadores, da rede e dos sistemas da sua empresa e desenvolve as ferramentas que faltam no seu dia a dia. Um só parceiro para resolver o problema de hoje e organizar o crescimento de amanhã.',
      ctaPrimary: 'Solicitar diagnóstico',
      ctaWhatsapp: 'Falar no WhatsApp',
      logoAlt: 'Logotipo da DevTech',
    },
    highlights: [
      ['resposta rápida', 'Até 30 min', 'Para chamados urgentes de suporte remoto, em horário comercial.'],
      ['no local', 'Até 24h', 'Para agendar uma visita técnica presencial quando o problema exige.'],
      ['um só parceiro', 'TI + software', 'Suporte, infraestrutura e desenvolvimento conversando entre si.'],
    ],
    solutions: {
      eyebrow: 'o que fazemos',
      title: 'Software e informática para o seu negócio',
      subtitle: 'Duas frentes que se complementam: desenvolver as ferramentas certas e manter a operação estável no dia a dia.',
    },
    development: {
      eyebrow: 'desenvolvimento',
      title: 'Sistemas e ferramentas feitos para a sua rotina',
      cards: [
        {
          title: 'Sistemas web sob medida',
          description: 'Plataformas e sistemas internos com interface moderna, API organizada e fluxo pensado para quem usa todo dia.',
          bullets: ['Arquitetura escalável', 'Fluxos claros', 'Funciona no celular'],
        },
        {
          title: 'Dados e automação',
          description: 'Painéis, formulários inteligentes e integrações que transformam tarefas manuais em processos simples.',
          bullets: ['Visão da operação', 'Integrações', 'Menos retrabalho'],
        },
        {
          title: 'Interfaces e sites',
          description: 'Telas rápidas e consistentes no computador e no celular, com navegação objetiva para seus clientes e sua equipe.',
          bullets: ['Desempenho', 'Responsivo', 'Navegação objetiva'],
        },
      ],
    },
    support: {
      eyebrow: 'informática',
      title: 'Serviços de TI para a operação não parar',
      cards: [
        {
          title: 'Suporte técnico recorrente',
          description: 'Atendimento remoto e presencial para usuários, computadores, impressoras e periféricos da rotina.',
          bullets: ['Help desk', 'Atendimento rápido', 'Padrão de uso'],
        },
        {
          title: 'Infraestrutura e redes',
          description: 'Configuração e manutenção de rede, Wi-Fi e servidores para reduzir quedas e lentidão no dia a dia.',
          bullets: ['Rede organizada', 'Servidores cuidados', 'Capacidade planejada'],
        },
        {
          title: 'Segurança e continuidade',
          description: 'Backup, controle de acesso e manutenção preventiva para proteger os dados e manter tudo disponível.',
          bullets: ['Backup', 'Acesso seguro', 'Prevenção'],
        },
      ],
    },
    supportSection: {
      eyebrow: 'suporte de ti',
      title: 'Suporte remoto e presencial para sua equipe',
      subtitle: 'Dois formatos de atendimento: remoto para resolver rápido o que dá para resolver à distância, presencial para o que precisa de alguém no local.',
      remote: {
        title: 'Suporte remoto',
        description: 'Ajuda rápida com problemas no computador, sistemas, acessos e dúvidas dos usuários, sem esperar deslocamento.',
        bullets: ['Resposta ágil', 'Acesso remoto seguro', 'Acompanhamento'],
        sla: 'Resposta remota: até 30 min',
        window: 'Seg. a sex., 8h às 18h',
      },
      onsite: {
        title: 'Suporte presencial',
        description: 'Visitas técnicas para rede local, estações de trabalho, servidores e ajustes físicos que exigem alguém no local.',
        bullets: ['Visita planejada', 'Infraestrutura local', 'Ambiente padronizado'],
        sla: 'Agendamento: até 24h',
        window: 'Horário comercial ou plantão sob demanda',
      },
      ctaPrimary: 'Abrir chamado',
      ctaSecondary: 'Agendar visita técnica',
    },
    method: {
      eyebrow: 'como atuamos',
      title: 'Um caminho claro, do diagnóstico ao acompanhamento',
      steps: [
        ['Diagnóstico técnico', 'Entendemos o seu ambiente, os gargalos e os pontos de risco.'],
        ['Plano de ação', 'Você recebe as prioridades, os prazos de atendimento e o que melhorar primeiro.'],
        ['Execução e acompanhamento', 'Suporte contínuo, manutenção e evolução dos seus sistemas.'],
      ],
    },
    contact: {
      eyebrow: 'contato',
      title: 'Conte o que sua empresa precisa',
      intro: 'Descreva o problema ou a ideia. Respondemos pelo e-mail ou telefone informado com os próximos passos.',
      name: 'Nome',
      namePlaceholder: 'Seu nome',
      email: 'E-mail',
      emailPlaceholder: 'voce@empresa.com.br',
      phone: 'Telefone / WhatsApp',
      phonePlaceholder: '(11) 99999-9999',
      phoneHint: 'Com DDD, só números.',
      subject: 'Assunto',
      subjectPlaceholder: 'Ex.: suporte mensal',
      message: 'Como podemos ajudar?',
      messagePlaceholder: 'Ex.: a rede cai toda semana; preciso de um sistema para controlar pedidos...',
      send: 'Enviar mensagem',
      submitting: 'Enviando...',
      success: 'Mensagem enviada! Vamos retornar em breve pelo contato informado.',
      error: 'Não foi possível enviar agora. Confira sua conexão e tente novamente em instantes.',
      missing: 'O formulário está temporariamente indisponível. Tente novamente mais tarde.',
      emailSubject: '[DevTech] Novo contato do site',
      directTitle: 'Canal direto',
      directText: 'Prefere conversar agora? Fale direto pelo WhatsApp ou por e-mail.',
      whatsappCta: 'Falar no WhatsApp',
      whatsappMessage: 'Olá! Vim pelo site da DevTech e quero falar sobre suporte de TI ou um projeto.',
      formTitle: 'Ou deixe sua mensagem',
    },
    footer: 'DevTech · Suporte de TI e desenvolvimento de software',
    badges: ['suporte confiável', 'software sob medida', 'melhoria contínua'],
  },
  en: {
    brandRole: 'IT Support & Software',
    menu: {
      home: 'Home',
      services: 'Services',
      supportTi: 'Support',
      method: 'Method',
      contact: 'Contact',
    },
    hero: {
      eyebrow: 'IT support + custom software',
      title: 'Technology that just works, so you can focus on your business',
      subtitle:
        'DevTech takes care of your computers, network and systems, and builds the tools your daily operation is missing. One partner to fix today’s problem and organize tomorrow’s growth.',
      ctaPrimary: 'Request an assessment',
      ctaWhatsapp: 'Chat on WhatsApp',
      logoAlt: 'DevTech logo',
    },
    highlights: [
      ['fast response', 'Up to 30 min', 'For urgent remote support tickets during business hours.'],
      ['on site', 'Up to 24h', 'To schedule an on-site technical visit when the issue requires it.'],
      ['one partner', 'IT + software', 'Support, infrastructure and development working together.'],
    ],
    solutions: {
      eyebrow: 'what we do',
      title: 'Software and IT services for your business',
      subtitle: 'Two complementary fronts: building the right tools and keeping daily operations stable.',
    },
    development: {
      eyebrow: 'development',
      title: 'Systems and tools built for your routine',
      cards: [
        {
          title: 'Custom web systems',
          description: 'Platforms and internal systems with a modern interface, organized APIs and flows designed for daily use.',
          bullets: ['Scalable architecture', 'Clear flows', 'Mobile friendly'],
        },
        {
          title: 'Data and automation',
          description: 'Dashboards, smart forms and integrations that turn manual tasks into simple processes.',
          bullets: ['Operational visibility', 'Integrations', 'Less rework'],
        },
        {
          title: 'Interfaces and websites',
          description: 'Fast, consistent screens on desktop and mobile, with straightforward navigation for clients and staff.',
          bullets: ['Performance', 'Responsive', 'Clear navigation'],
        },
      ],
    },
    support: {
      eyebrow: 'it services',
      title: 'IT services to keep your operation running',
      cards: [
        {
          title: 'Recurring technical support',
          description: 'Remote and on-site support for users, computers, printers and everyday peripherals.',
          bullets: ['Help desk', 'Fast response', 'Usage standards'],
        },
        {
          title: 'Infrastructure and network',
          description: 'Network, Wi-Fi and server setup and maintenance to reduce downtime and slowness.',
          bullets: ['Organized network', 'Maintained servers', 'Planned capacity'],
        },
        {
          title: 'Security and continuity',
          description: 'Backups, access control and preventive maintenance to protect data and keep systems available.',
          bullets: ['Backup', 'Secure access', 'Prevention'],
        },
      ],
    },
    supportSection: {
      eyebrow: 'it support',
      title: 'Remote and on-site support for your team',
      subtitle: 'Two service formats: remote to quickly solve what can be solved from afar, on-site for what needs someone there.',
      remote: {
        title: 'Remote support',
        description: 'Quick help with computer issues, systems, access and user questions, with no travel wait.',
        bullets: ['Fast response', 'Secure remote access', 'Follow-up'],
        sla: 'Remote response: up to 30 min',
        window: 'Mon–Fri, 8am to 6pm',
      },
      onsite: {
        title: 'On-site support',
        description: 'Technical visits for local network, workstations, servers and physical setup that needs someone on site.',
        bullets: ['Planned visit', 'Local infrastructure', 'Standardized setup'],
        sla: 'Scheduling: up to 24h',
        window: 'Business hours or on-demand duty',
      },
      ctaPrimary: 'Open a ticket',
      ctaSecondary: 'Schedule a visit',
    },
    method: {
      eyebrow: 'how we work',
      title: 'A clear path, from assessment to follow-up',
      steps: [
        ['Technical assessment', 'We map your environment, bottlenecks and risk points.'],
        ['Action plan', 'You get priorities, response times and what to improve first.'],
        ['Execution and follow-up', 'Ongoing support, maintenance and evolution of your systems.'],
      ],
    },
    contact: {
      eyebrow: 'contact',
      title: 'Tell us what your business needs',
      intro: 'Describe the problem or the idea. We reply by the email or phone you provide with next steps.',
      name: 'Name',
      namePlaceholder: 'Your name',
      email: 'Email',
      emailPlaceholder: 'you@company.com',
      phone: 'Phone / WhatsApp',
      phonePlaceholder: '(11) 99999-9999',
      phoneHint: 'Brazilian number with area code.',
      subject: 'Subject',
      subjectPlaceholder: 'e.g. monthly support',
      message: 'How can we help?',
      messagePlaceholder: 'e.g. the network drops every week; I need a system to track orders...',
      send: 'Send message',
      submitting: 'Sending...',
      success: 'Message sent! We will get back to you soon.',
      error: 'Unable to send right now. Check your connection and try again shortly.',
      missing: 'The form is temporarily unavailable. Please try again later.',
      emailSubject: '[DevTech] New website contact',
      directTitle: 'Direct channel',
      directText: 'Prefer to talk now? Reach out directly on WhatsApp or by email.',
      whatsappCta: 'Chat on WhatsApp',
      whatsappMessage: 'Hi! I found the DevTech website and would like to talk about IT support or a project.',
      formTitle: 'Or leave a message',
    },
    footer: 'DevTech · IT support and software development',
    badges: ['reliable support', 'custom software', 'continuous improvement'],
  },
} as const

function getLanguageFromUrl(): Language | null {
  const queryLanguage = new URL(window.location.href).searchParams.get('lang')
  return queryLanguage === 'pt' || queryLanguage === 'en' ? queryLanguage : null
}

function buildLanguageUrl(language: Language) {
  const url = new URL(window.location.href)
  url.searchParams.set('lang', language)
  return `${url.pathname}${url.search}${url.hash}`
}

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'pt'
  const fromUrl = getLanguageFromUrl()
  if (fromUrl) return fromUrl
  const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (stored === 'pt' || stored === 'en') return stored
  return window.navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  return 'dark'
}

function getInitialSection() {
  if (typeof window === 'undefined') return 'home'
  return window.location.hash.replace('#', '') || 'home'
}

function applyThemeMode(mode: ThemeMode) {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches

  if (mode === 'light' || (mode === 'system' && prefersLight)) {
    root.setAttribute('data-theme', 'light')
    return
  }

  root.removeAttribute('data-theme')
}

const headingFont = 'font-[Space_Grotesk,Trebuchet_MS,sans-serif]'
const directLinkClass =
  'inline-flex w-fit items-center gap-2 rounded-[12px] border border-[color:var(--card-border)] bg-[rgba(127,140,170,0.08)] px-3 py-2 text-[color:var(--text-main)] transition hover:-translate-y-0.5 hover:border-[color:var(--accent-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0'
const chipClass = 'border-[color:var(--card-border)] bg-[rgba(127,140,170,0.08)] text-[0.65rem]'

function App() {
  const [language, setLanguage] = useState<Language>(() => getInitialLanguage())
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => getInitialTheme())
  const [activeSection, setActiveSection] = useState(() => getInitialSection())
  const [contactStatus, setContactStatus] = useState<FormStatus>({ type: 'idle', message: '' })
  const text = dictionary[language]
  const isSubmittingContact = contactStatus.type === 'sending'

  useEffect(() => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en'
  }, [language])

  useEffect(() => {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeMode)
    applyThemeMode(themeMode)

    if (themeMode !== 'system') return

    const media = window.matchMedia('(prefers-color-scheme: light)')
    const handleChange = () => applyThemeMode('system')
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [themeMode])

  // Revelação ao rolar (re-observa quando o idioma muda e algum nó é recriado)
  useEffect(() => observeReveals(), [language])

  useEffect(() => enableSpotlight(), [])

  // ?lang= na URL (mesmo comportamento do portfólio): voltar/avançar troca o idioma
  useEffect(() => {
    function syncLanguageFromUrl() {
      const next = getLanguageFromUrl()
      if (next) setLanguage(next)
    }
    window.addEventListener('popstate', syncLanguageFromUrl)
    return () => window.removeEventListener('popstate', syncLanguageFromUrl)
  }, [])

  function handleLanguageChange(next: Language) {
    if (next === language) return
    setLanguage(next)
    window.history.pushState({}, '', buildLanguageUrl(next))
  }

  function openWhatsApp() {
    window.open(buildWhatsAppUrl(text.contact.whatsappMessage), '_blank', 'noopener,noreferrer')
  }

  // Destaca no menu a seção que está na tela
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActiveSection(visible.target.id)
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.25, 0.5] },
    )
    SECTION_IDS.forEach((id) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [])

  async function submitViaSupabase(formData: FormData) {
    if (!supabaseUrl || !supabasePublishableKey) return false

    const payload = {
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || ''),
      phone: String(formData.get('phone') || ''),
      subject: String(formData.get('subject') || ''),
      message: String(formData.get('message') || ''),
      source: 'devtech',
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/${supabaseContactFunction}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${supabasePublishableKey}`,
        apikey: supabasePublishableKey,
      },
      body: JSON.stringify(payload),
    })

    return response.ok
  }

  async function submitViaFormSubmit(formData: FormData) {
    const formSubmitEndpoint = formSubmitToken
      ? `https://formsubmit.co/ajax/${formSubmitToken}`
      : contactEmail
        ? `https://formsubmit.co/ajax/${contactEmail}`
        : ''

    if (!formSubmitEndpoint) return false

    const response = await fetch(formSubmitEndpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    })

    return response.ok
  }

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isContactConfigured) {
      setContactStatus({ type: 'error', message: text.contact.missing })
      return
    }

    const form = event.currentTarget
    const formData = new FormData(form)
    setContactStatus({ type: 'sending', message: text.contact.submitting })

    try {
      const sentViaSupabase = await submitViaSupabase(formData).catch(() => false)
      const sentViaFormSubmit = (contactEmail || formSubmitToken) ? await submitViaFormSubmit(formData).catch(() => false) : false

      if (!sentViaSupabase && !sentViaFormSubmit) {
        throw new Error('submit-failed')
      }

      form.reset()
      setContactStatus({ type: 'success', message: text.contact.success })
    } catch {
      setContactStatus({ type: 'error', message: text.contact.error })
    }
  }

  function navigateToHash(nextHash: string) {
    const hash = nextHash.startsWith('#') ? nextHash : `#${nextHash}`
    const id = hash.replace('#', '')
    const element = document.getElementById(id)
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', hash)
    }
    setActiveSection(id)
    if (element) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }
  }

  function goToContact(subject?: string) {
    navigateToHash('#contact')
    const subjectInput = document.querySelector<HTMLInputElement>('#contact input[name="subject"]')
    if (subject && subjectInput && !subjectInput.value) {
      subjectInput.value = subject
    }
  }

  const headerLinks = useMemo(
    () => [
      { id: 'home', label: text.menu.home, icon: <Cpu size={16} />, href: '#home' },
      { id: 'services', label: text.menu.services, icon: <Workflow size={16} />, href: '#services' },
      { id: 'support-ti', label: text.menu.supportTi, icon: <Headset size={16} />, href: '#support-ti' },
      { id: 'method', label: text.menu.method, icon: <UserRoundCog size={16} />, href: '#method' },
      { id: 'contact', label: text.menu.contact, icon: <LifeBuoy size={16} />, href: '#contact' },
    ],
    [text],
  )

  const heroWords = text.hero.title.split(' ')
  const highlightIcons = [Clock3, Wrench, Sparkles]

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[var(--bg-base)] text-[color:var(--text-main)]">
      <SiteBackground
        settings={{
          showDiffuse: true,
          showGrid: true,
          intensity: 'soft',
          gridStyle: 'orthogonal',
        }}
      />

      <SiteHeader
        activeSection={activeSection}
        brandName="DevTech"
        brandRole={text.brandRole}
        language={language}
        links={headerLinks}
        onNavigate={navigateToHash}
        onSelectLanguage={handleLanguageChange}
        onSelectTheme={setThemeMode}
        themeMode={themeMode}
      />

      <div className="relative min-h-screen w-full">
        <div className="relative mx-auto flex w-full max-w-[1100px] flex-col items-center gap-14 px-4 pb-32 pt-24 sm:px-6 sm:pb-32 sm:pt-24 lg:pb-10 lg:pt-8 lg:pl-28 xl:pl-6">
          {/* HERO */}
          <GlassPanel className="relative w-full max-w-[980px] overflow-hidden border border-[color:var(--card-border)] bg-[color:var(--surface-panel-1)] p-6 sm:p-10" id="home">
            <div aria-hidden="true" className="float-glow pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[rgba(111,224,255,0.16)] blur-3xl" />
            <div aria-hidden="true" className="float-glow float-glow--slow pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-[rgba(139,102,255,0.16)] blur-3xl" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="hero-enter" style={{ '--d': '80ms' } as CSSProperties}>
                <Card className="spotlight mx-auto flex w-full max-w-[280px] items-center justify-center border-[rgba(111,224,255,0.22)] bg-[#070d22] p-5 pb-12 sm:max-w-[420px] sm:p-6 sm:pb-14" variant="elevated">
                  <div className="relative flex w-full max-w-[340px] items-center justify-center">
                    <img
                      alt={text.hero.logoAlt}
                      className="logo-float h-auto w-full object-contain drop-shadow-[0_0_24px_rgba(111,224,255,0.3)]"
                      fetchPriority="high"
                      height={592}
                      src={`${import.meta.env.BASE_URL}logo.png`}
                      width={664}
                    />
                    <div className="absolute bottom-[-38px] left-1/2 w-max -translate-x-1/2">
                      <p className={`${headingFont} text-center text-[2.4rem] font-bold tracking-[-0.04em] text-white`}>
                        Dev<span className="bg-[linear-gradient(90deg,#22d6ff_0%,#4a86ff_45%,#d45cff_100%)] bg-clip-text text-transparent">Tech</span>
                      </p>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="text-center lg:text-left">
                <div className="hero-enter" style={{ '--d': '0ms' } as CSSProperties}>
                  <Tag className="border-[rgba(111,224,255,0.25)] bg-[rgba(111,224,255,0.08)] text-[color:var(--accent-line)]">{text.hero.eyebrow}</Tag>
                </div>
                <h1 className={`${headingFont} mt-4 text-[clamp(2rem,4.6vw,3.3rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[color:var(--text-main)]`} key={language}>
                  {heroWords.map((word, index) => (
                    <span key={`${word}-${index}`}>
                      <span className="hero-word" style={{ '--i': index } as CSSProperties}>{word}</span>
                      {index < heroWords.length - 1 ? ' ' : ''}
                    </span>
                  ))}
                </h1>
                <p className="hero-enter mx-auto mt-5 max-w-[620px] text-[1rem] leading-7 text-[color:var(--text-soft)] sm:text-[1.08rem] lg:mx-0" style={{ '--d': `${heroWords.length * 70 + 150}ms` } as CSSProperties}>
                  {text.hero.subtitle}
                </p>
                <div className="hero-enter mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start" style={{ '--d': `${heroWords.length * 70 + 300}ms` } as CSSProperties}>
                  <span className="glow-border glow-cta">
                    <Button className="btn-shine" onClick={() => goToContact()}>
                      {text.hero.ctaPrimary} <ArrowRight aria-hidden="true" className="ml-1 inline h-4 w-4" />
                    </Button>
                  </span>
                  <Button className="btn-shine [&>span]:inline-flex [&>span]:items-center [&>span]:gap-2" onClick={openWhatsApp} type="button" variant="secondary">
                    <WhatsAppIcon />
                    {text.hero.ctaWhatsapp}
                  </Button>
                </div>
              </div>
            </div>
          </GlassPanel>

          {/* DESTAQUES */}
          <section aria-label={text.highlights.map((item) => item[1]).join(', ')} className="grid w-full max-w-[980px] gap-4 sm:grid-cols-3">
            {text.highlights.map((item, index) => {
              const Icon = highlightIcons[index]
              return (
                <Card className="spotlight reveal p-5" key={index} style={{ '--d': `${index * 90}ms` } as CSSProperties} variant="subtle">
                  <div className="flex items-center justify-between gap-2">
                    <SectionLabel>{item[0]}</SectionLabel>
                    <Icon aria-hidden="true" className="h-4 w-4 text-[color:var(--accent-line)]" />
                  </div>
                  <p className={`${headingFont} mt-2 text-[1.9rem] font-semibold tracking-[-0.02em] text-[color:var(--text-main)]`}>{item[1]}</p>
                  <p className="mt-1 text-sm leading-6 text-[color:var(--text-soft)]">{item[2]}</p>
                </Card>
              )
            })}
          </section>

          {/* SERVIÇOS */}
          <section className="grid w-full max-w-[980px] gap-5" id="services">
            <div className="reveal text-center lg:text-left">
              <SectionLabel>{text.solutions.eyebrow}</SectionLabel>
              <h2 className={`${headingFont} mt-2 text-[clamp(1.8rem,3.3vw,2.4rem)] font-semibold tracking-[-0.03em] text-[color:var(--text-main)]`}>
                {text.solutions.title}
              </h2>
              <p className="mt-3 max-w-[720px] text-[0.98rem] leading-7 text-[color:var(--text-soft)] max-lg:mx-auto">{text.solutions.subtitle}</p>
            </div>

            {[
              { group: text.development, icons: [Code2, AppWindow, Bot], tone: 'violet' as const },
              { group: text.support, icons: [MonitorCog, ServerCog, ShieldCheck], tone: 'cyan' as const },
            ].map(({ group, icons, tone }) => (
              <GlassPanel className="reveal border border-[color:var(--card-border)] bg-[color:var(--surface-panel-1)] p-5 sm:p-6" key={tone}>
                <Tag
                  className={
                    tone === 'violet'
                      ? 'border-[rgba(139,102,255,0.3)] bg-[rgba(139,102,255,0.1)] text-[color:var(--text-main)]'
                      : 'border-[rgba(111,224,255,0.25)] bg-[rgba(111,224,255,0.08)] text-[color:var(--accent-line)]'
                  }
                >
                  {group.eyebrow}
                </Tag>
                <h3 className={`${headingFont} mb-4 mt-3 text-[1.35rem] font-semibold tracking-[-0.02em] text-[color:var(--text-main)]`}>{group.title}</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  {icons.map((Icon, index) => (
                    <Card className="spotlight reveal h-full p-4 transition-transform duration-300 hover:-translate-y-1" key={index} style={{ '--d': `${index * 90}ms` } as CSSProperties} variant="subtle">
                      <span
                        className={[
                          'inline-flex h-9 w-9 items-center justify-center rounded-[8px] border',
                          tone === 'violet'
                            ? 'border-[rgba(139,102,255,0.3)] bg-[rgba(139,102,255,0.09)] text-[color:var(--text-main)]'
                            : 'border-[rgba(111,224,255,0.25)] bg-[rgba(111,224,255,0.08)] text-[color:var(--accent-line)]',
                        ].join(' ')}
                      >
                        <Icon aria-hidden="true" size={17} />
                      </span>
                      <h4 className="mt-3 text-[1rem] font-semibold text-[color:var(--text-main)]">{group.cards[index].title}</h4>
                      <p className="mt-1.5 text-[0.88rem] leading-6 text-[color:var(--text-soft)]">{group.cards[index].description}</p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {group.cards[index].bullets.map((bullet) => (
                          <li key={bullet}><Tag className={chipClass}>{bullet}</Tag></li>
                        ))}
                      </ul>
                    </Card>
                  ))}
                </div>
              </GlassPanel>
            ))}
          </section>

          {/* SUPORTE */}
          <section className="grid w-full max-w-[980px] gap-5" id="support-ti">
            <div className="reveal text-center lg:text-left">
              <SectionLabel>{text.supportSection.eyebrow}</SectionLabel>
              <h2 className={`${headingFont} mt-2 text-[clamp(1.8rem,3.3vw,2.4rem)] font-semibold tracking-[-0.03em] text-[color:var(--text-main)]`}>
                {text.supportSection.title}
              </h2>
              <p className="mt-3 max-w-[720px] text-[0.98rem] leading-7 text-[color:var(--text-soft)] max-lg:mx-auto">{text.supportSection.subtitle}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                { item: text.supportSection.remote, Icon: Headset, tone: 'cyan' },
                { item: text.supportSection.onsite, Icon: Building2, tone: 'violet' },
              ].map(({ item, Icon, tone }, index) => (
                <Card className="spotlight reveal h-full p-5 sm:p-6" key={tone} style={{ '--d': `${index * 110}ms` } as CSSProperties} variant="elevated">
                  <span
                    className={[
                      'inline-flex h-10 w-10 items-center justify-center rounded-[10px] border',
                      tone === 'cyan'
                        ? 'border-[rgba(111,224,255,0.25)] bg-[rgba(111,224,255,0.08)] text-[color:var(--accent-line)]'
                        : 'border-[rgba(139,102,255,0.28)] bg-[rgba(139,102,255,0.09)] text-[color:var(--text-main)]',
                    ].join(' ')}
                  >
                    <Icon aria-hidden="true" size={18} />
                  </span>
                  <h3 className="mt-4 text-[1.15rem] font-semibold text-[color:var(--text-main)]">{item.title}</h3>
                  <p className="mt-2 text-[0.92rem] leading-6 text-[color:var(--text-soft)]">{item.description}</p>
                  <dl className="mt-4 grid gap-2 text-[0.85rem]">
                    <div className="flex items-center gap-2 text-[color:var(--text-main)]">
                      <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-[color:var(--status-success)]" />
                      <dt className="sr-only">SLA</dt>
                      <dd className="font-medium">{item.sla}</dd>
                    </div>
                    <div className="flex items-center gap-2 text-[color:var(--text-soft)]">
                      <Headset aria-hidden="true" className="h-4 w-4 shrink-0 text-[color:var(--accent-line)]" />
                      <dt className="sr-only">{language === 'pt' ? 'Horário' : 'Hours'}</dt>
                      <dd>{item.window}</dd>
                    </div>
                  </dl>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {item.bullets.map((bullet) => (
                      <li key={bullet}><Tag className={chipClass}>{bullet}</Tag></li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>

            <div className="reveal flex flex-wrap justify-center gap-3 lg:justify-start">
              <Button className="btn-shine" onClick={() => goToContact(text.supportSection.ctaPrimary)}>{text.supportSection.ctaPrimary}</Button>
              <Button className="btn-shine" onClick={() => goToContact(text.supportSection.ctaSecondary)} variant="secondary">{text.supportSection.ctaSecondary}</Button>
            </div>
          </section>

          {/* MÉTODO + CONTATO */}
          <div className="grid w-full max-w-[980px] items-start gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <section className="reveal" id="method">
              <GlassPanel className="h-full border border-[color:var(--card-border)] bg-[color:var(--surface-panel-1)] p-6">
                <SectionLabel>{text.method.eyebrow}</SectionLabel>
                <h2 className={`${headingFont} mt-2 text-2xl font-semibold tracking-[-0.02em] text-[color:var(--text-main)]`}>{text.method.title}</h2>
                <ol className="mt-5 grid gap-3">
                  {text.method.steps.map((step, index) => (
                    <li className="reveal" key={index} style={{ '--d': `${index * 110}ms` } as CSSProperties}>
                      <Card className="spotlight flex gap-3 p-4" variant="subtle">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--accent-start),var(--accent-end))] text-sm font-semibold text-white">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-[color:var(--text-main)]">{step[0]}</p>
                          <p className="mt-1 text-sm leading-6 text-[color:var(--text-soft)]">{step[1]}</p>
                        </div>
                      </Card>
                    </li>
                  ))}
                </ol>
              </GlassPanel>
            </section>

            <section className="reveal glow-border rounded-[var(--radius-panel,24px)]" id="contact">
              <GlassPanel className="border border-[color:var(--card-border)] bg-[color:var(--surface-panel-1)] p-6">
                <SectionLabel>{text.contact.eyebrow}</SectionLabel>
                <h2 className={`${headingFont} mt-2 text-2xl font-semibold tracking-[-0.02em] text-[color:var(--text-main)]`}>{text.contact.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[color:var(--text-soft)]">{text.contact.intro}</p>

                <div className="mt-5 rounded-[16px] border border-[color:var(--card-border)] bg-[rgba(127,140,170,0.06)] p-4">
                  <span className="block text-sm font-semibold text-[color:var(--text-main)]">{text.contact.directTitle}</span>
                  <p className="mt-1 text-sm leading-6 text-[color:var(--text-soft)]">{text.contact.directText}</p>
                  <div className="mt-3 flex flex-col gap-2 text-sm">
                    <a className={directLinkClass} href={buildWhatsAppUrl(text.contact.whatsappMessage)} rel="noreferrer" target="_blank">
                      <span className="text-[color:var(--accent-line)]"><WhatsAppIcon /></span>
                      <span>{text.contact.whatsappCta}</span>
                      <span className="text-[color:var(--text-muted)]">{whatsappDisplay}</span>
                    </a>
                    <a className={directLinkClass} href={`mailto:${publicEmail}`}>
                      <span className="text-[color:var(--text-muted)]"><MailIcon /></span>
                      <span className="break-all">{publicEmail}</span>
                    </a>
                  </div>
                </div>

                <p className="mt-6 text-sm font-semibold text-[color:var(--text-main)]">{text.contact.formTitle}</p>
                <form aria-describedby="contact-status" className="mt-3 grid gap-4" onSubmit={handleContactSubmit}>
                  <input name="_subject" type="hidden" value={text.contact.emailSubject} />
                  <input name="_captcha" type="hidden" value="false" />
                  <input name="_template" type="hidden" value="table" />

                  <div className="grid items-start gap-4 sm:grid-cols-2">
                    <Input autoComplete="name" label={text.contact.name} maxLength={120} name="name" placeholder={text.contact.namePlaceholder} required />
                    <Input autoComplete="email" label={text.contact.email} maxLength={160} name="email" placeholder={text.contact.emailPlaceholder} required type="email" />
                  </div>
                  <div className="grid items-start gap-4 sm:grid-cols-2">
                    <Input
                      autoComplete="tel-national"
                      hint={text.contact.phoneHint}
                      inputMode="tel"
                      label={text.contact.phone}
                      name="phone"
                      onInput={(event) => {
                        const input = event.currentTarget
                        input.value = formatPhoneMask(input.value)
                      }}
                      pattern="\(\d{2}\)\s\d{4,5}-\d{4}"
                      placeholder={text.contact.phonePlaceholder}
                      required
                      title={text.contact.phoneHint}
                      type="tel"
                    />
                    <Input label={text.contact.subject} maxLength={160} name="subject" placeholder={text.contact.subjectPlaceholder} required />
                  </div>
                  <Textarea label={text.contact.message} maxLength={3000} name="message" placeholder={text.contact.messagePlaceholder} required rows={4} />

                  <div className="flex flex-wrap items-center gap-3">
                    <Button aria-busy={isSubmittingContact} className="btn-shine" disabled={isSubmittingContact} type="submit">
                      {isSubmittingContact ? (
                        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="spinner" /> {text.contact.submitting}</span>
                      ) : (
                        <span className="inline-flex items-center gap-2">{text.contact.send} <ArrowRight aria-hidden="true" className="h-4 w-4" /></span>
                      )}
                    </Button>
                  </div>

                  <p
                    aria-live="polite"
                    className={[
                      'flex min-h-[1.5rem] items-start gap-2 text-sm leading-6',
                      contactStatus.type === 'success' ? 'form-status--success' : contactStatus.type === 'error' ? 'form-status--error' : 'text-[color:var(--text-muted)]',
                    ].join(' ')}
                    id="contact-status"
                    role="status"
                  >
                    {contactStatus.type === 'success' ? <CheckCircle2 aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" /> : null}
                    {contactStatus.type === 'error' ? <AlertCircle aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" /> : null}
                    <span>{contactStatus.type === 'sending' ? '' : contactStatus.message}</span>
                  </p>
                </form>
              </GlassPanel>
            </section>
          </div>

          <footer className="flex w-full max-w-[980px] flex-wrap items-center justify-between gap-3 border-t border-[color:var(--card-border)] pt-6 text-sm text-[color:var(--text-muted)]">
            <div className="grid gap-2">
              <span>{text.footer}</span>
              <div className="flex flex-wrap gap-2">
                <a className={directLinkClass} href={buildWhatsAppUrl(text.contact.whatsappMessage)} rel="noreferrer" target="_blank">
                  <span className="text-[color:var(--accent-line)]"><WhatsAppIcon /></span>
                  <span>WhatsApp</span>
                </a>
                <a aria-label={publicEmail} className={directLinkClass} href={`mailto:${publicEmail}`}>
                  <MailIcon />
                  <span className="break-all">{publicEmail}</span>
                </a>
              </div>
            </div>
            <ul className="flex flex-wrap items-center gap-2">
              {[ShieldCheck, Cpu, Sparkles].map((Icon, index) => (
                <li key={index}><Tag className="border-[color:var(--card-border)] bg-[rgba(127,140,170,0.06)]"><Icon aria-hidden="true" size={13} /> {text.badges[index]}</Tag></li>
              ))}
            </ul>
          </footer>
        </div>
      </div>
    </main>
  )
}

export default App
