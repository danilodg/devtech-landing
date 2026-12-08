import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { Monitor, MoonStar, SunMedium } from 'lucide-react'

import { DevTechMark, DevTechWordmark } from './DevTechMark'

type Theme = 'dark' | 'light'
type ThemeMode = Theme | 'system'
type Language = 'en' | 'pt'

type NavItem = {
  href: string
  icon: ReactNode
  id: string
  label: string
}

type SiteHeaderProps = {
  activeSection: string
  brandName: string
  brandRole: string
  language: Language
  links: NavItem[]
  onNavigate: (href: string) => void
  onSelectLanguage: (language: Language) => void
  onSelectTheme: (themeMode: ThemeMode) => void
  themeMode: ThemeMode
}

const ui = {
  pt: { nav: 'Navegação principal', languageLabel: 'Idioma', themeLabels: { system: 'Sistema', light: 'Claro', dark: 'Escuro' } },
  en: { nav: 'Main navigation', languageLabel: 'Language', themeLabels: { system: 'System', light: 'Light', dark: 'Dark' } },
} as const

function getEffectiveTheme(themeMode: ThemeMode): Theme {
  if (themeMode !== 'system') return themeMode
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

function getNextThemeMode(themeMode: ThemeMode): ThemeMode {
  return themeMode === 'system' ? 'light' : themeMode === 'light' ? 'dark' : 'system'
}

function BrandMark({ sizeClass }: { sizeClass: string }) {
  return (
    <span className={[sizeClass, 'inline-flex items-center justify-center rounded-[12px] border border-[color:var(--card-border)] bg-[rgba(111,224,255,0.06)] shadow-[0_0_18px_rgba(104,126,255,0.18)]'].join(' ')}>
      <DevTechMark className="h-[70%] w-[70%]" />
    </span>
  )
}

function ThemeIcon({ themeMode, className = 'h-5 w-5' }: { themeMode: ThemeMode; className?: string }) {
  if (themeMode === 'system') return <Monitor className={className} strokeWidth={1.8} />
  if (getEffectiveTheme(themeMode) === 'dark') return <MoonStar className={className} strokeWidth={1.8} />
  return <SunMedium className={className} strokeWidth={1.8} />
}

function LanguageSelect({ compact = false, label, language, onSelectLanguage }: { compact?: boolean; label: string; language: Language; onSelectLanguage: (language: Language) => void }) {
  return (
    <div
      className={[
        'inline-flex items-center gap-2 rounded-[20px] border border-[color:var(--nav-border)] bg-[var(--nav-bg)] text-[color:var(--text-main)] shadow-[0_18px_46px_rgba(0,0,0,0.16)] backdrop-blur-md',
        compact ? 'h-11 px-1.5' : 'h-14 px-3',
      ].join(' ')}
      role="group"
      aria-label={label}
    >
      {compact ? null : (
        <span className="pl-1 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-[color:var(--text-muted)]">{label}</span>
      )}

      <div className="relative grid grid-cols-2 items-center rounded-[16px] border border-[color:var(--card-border)] bg-[rgba(127,140,170,0.08)] p-1">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 top-1 w-[calc(50%-0.125rem)] rounded-[12px] bg-[linear-gradient(135deg,var(--accent-start),var(--accent-mid)_55%,var(--accent-end))] shadow-[0_0_18px_var(--accent-shadow)] transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${language === 'pt' ? '0%' : '100%'})` }}
        />
        {(['pt', 'en'] as const).map((option) => {
          const active = language === option
          return (
            <button
              aria-pressed={active}
              className={[
                'relative z-10 inline-flex h-8 min-w-11 items-center justify-center rounded-[12px] px-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-line)]/55',
                active ? 'text-white' : 'text-[color:var(--text-soft)] hover:text-[color:var(--text-main)]',
              ].join(' ')}
              key={option}
              onClick={() => onSelectLanguage(option)}
              type="button"
            >
              {option.toUpperCase()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DesktopRailButton({
  ariaLabel,
  expanded,
  href,
  icon,
  isActive,
  label,
  onClick,
  onExpand,
  onCollapse,
}: {
  ariaLabel?: string
  expanded: boolean
  href?: string
  icon: ReactNode
  isActive: boolean
  label: string
  onClick: () => void
  onExpand: () => void
  onCollapse: () => void
}) {
  const Component = href ? 'a' : 'button'

  return (
    <Component
      {...(href ? { href, onClick } : { onClick, type: 'button' as const })}
      aria-current={href && isActive ? 'location' : undefined}
      aria-label={ariaLabel}
      className={[
        'group relative flex h-14 items-center overflow-hidden rounded-[20px] border border-[color:var(--nav-border)] bg-[var(--nav-bg)] text-[color:var(--text-main)] shadow-[0_14px_40px_rgba(0,0,0,0.16)] backdrop-blur-md transition-[width,background-color,color] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-line)]/55',
        expanded ? 'w-48' : 'w-14',
        isActive ? 'bg-[linear-gradient(135deg,var(--accent-start),var(--accent-mid)_55%,var(--accent-end))] text-white shadow-[0_0_28px_var(--accent-shadow)]' : '',
      ].join(' ')}
      onBlur={onCollapse}
      onFocus={onExpand}
      onMouseEnter={onExpand}
      onMouseLeave={onCollapse}
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center">{icon}</span>
      <span className={['min-w-max whitespace-nowrap pr-5 text-sm font-medium tracking-[0.08em] uppercase transition-opacity duration-200', expanded ? 'opacity-100' : 'opacity-0'].join(' ')}>
        {label}
      </span>
    </Component>
  )
}

export function SiteHeader({
  activeSection,
  brandName,
  brandRole,
  language,
  links,
  onNavigate,
  onSelectLanguage,
  onSelectTheme,
  themeMode,
}: SiteHeaderProps) {
  const [expandedItem, setExpandedItem] = useState<string | null>(null)
  const t = ui[language]
  const nextThemeMode = getNextThemeMode(themeMode)
  const themeLabel = t.themeLabels[themeMode]
  const themeLockRef = useRef<number | null>(null)

  useEffect(() => () => {
    if (themeLockRef.current !== null) window.clearTimeout(themeLockRef.current)
  }, [])

  // Igual ao portfolio: o botao de tema fica aberto um instante depois do clique
  function keepThemeButtonExpanded() {
    setExpandedItem('theme')
    if (themeLockRef.current !== null) window.clearTimeout(themeLockRef.current)
    themeLockRef.current = window.setTimeout(() => {
      themeLockRef.current = null
      setExpandedItem((current) => (current === 'theme' ? null : current))
    }, 520)
  }

  const expand = (id: string) => () => setExpandedItem(id)
  const collapse = (id: string) => () => setExpandedItem((current) => (current === id ? null : current))

  return (
    <>
      {/* Desktop: trilho lateral */}
      <header className="hidden lg:block">
        <div className="fixed left-6 top-6 z-30 flex h-[calc(100vh-3rem)] flex-col justify-between py-2">
          <a
            aria-label={`${brandName} - ${brandRole}`}
            className={[
              'flex h-16 items-center overflow-hidden rounded-[24px] border border-[color:var(--nav-border)] bg-[var(--nav-bg)] text-[color:var(--text-main)] shadow-[0_20px_48px_rgba(0,0,0,0.18)] backdrop-blur-md transition-[width] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-line)]/55',
              expandedItem === 'brand' ? 'w-72' : 'w-16',
            ].join(' ')}
            href="#home"
            onBlur={collapse('brand')}
            onClick={() => onNavigate('#home')}
            onFocus={expand('brand')}
            onMouseEnter={expand('brand')}
            onMouseLeave={collapse('brand')}
          >
            <span className="flex h-16 w-16 shrink-0 items-center justify-center">
              <BrandMark sizeClass="h-[3.15rem] w-[3.15rem]" />
            </span>
            <span className={['min-w-max whitespace-nowrap pr-6 transition-opacity duration-200', expandedItem === 'brand' ? 'opacity-100' : 'opacity-0'].join(' ')}>
              <strong className="block whitespace-nowrap text-[1rem]"><DevTechWordmark /></strong>
              <span className="block text-[0.72rem] uppercase tracking-[0.14em] text-[color:var(--text-muted)]">{brandRole}</span>
            </span>
          </a>

          <nav aria-label={t.nav} className="flex flex-col gap-3">
            {links.map((item) => (
              <DesktopRailButton
                expanded={expandedItem === item.id || activeSection === item.id}
                href={item.href}
                icon={item.icon}
                isActive={activeSection === item.id}
                key={item.id}
                label={item.label}
                onClick={() => onNavigate(item.href)}
                onCollapse={collapse(item.id)}
                onExpand={expand(item.id)}
              />
            ))}
          </nav>

          <DesktopRailButton
            ariaLabel={themeLabel}
            expanded={expandedItem === 'theme'}
            icon={<ThemeIcon themeMode={themeMode} />}
            isActive
            label={themeLabel}
            onClick={() => {
              keepThemeButtonExpanded()
              onSelectTheme(nextThemeMode)
            }}
            onCollapse={() => {
              if (themeLockRef.current === null) collapse('theme')()
            }}
            onExpand={expand('theme')}
          />
        </div>

        <div className="fixed bottom-8 right-6 z-30">
          <LanguageSelect label={t.languageLabel} language={language} onSelectLanguage={onSelectLanguage} />
        </div>
      </header>

      {/* Mobile/tablet: barra superior fixa com marca, idioma e tema (mesmo padrão do portfólio) */}
      <div className="pointer-events-none fixed left-1/2 top-3 z-30 w-[calc(100%-1.5rem)] max-w-[980px] -translate-x-1/2 lg:hidden">
        <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-[26px] border border-[color:var(--nav-border)] bg-[var(--nav-bg)] px-3 py-2.5 shadow-[0_18px_46px_rgba(0,0,0,0.16)] backdrop-blur-md sm:px-4">
          <a className="inline-flex min-w-0 flex-1 items-center gap-2.5 text-[color:var(--text-main)]" href="#home" onClick={() => onNavigate('#home')}>
            <BrandMark sizeClass="h-10 w-10 shrink-0" />
            <span className="min-w-0 pr-1 leading-tight">
              <strong className="block text-[0.98rem]"><DevTechWordmark /></strong>
              <span className="block truncate text-[0.62rem] uppercase tracking-[0.14em] text-[color:var(--text-muted)]">{brandRole}</span>
            </span>
          </a>
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSelect compact label={t.languageLabel} language={language} onSelectLanguage={onSelectLanguage} />
            <button
              aria-label={themeLabel}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[color:var(--nav-border)] bg-[linear-gradient(135deg,var(--accent-start),var(--accent-mid)_55%,var(--accent-end))] text-white shadow-[0_0_22px_var(--accent-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-line)]/55"
              onClick={() => onSelectTheme(nextThemeMode)}
              title={themeLabel}
              type="button"
            >
              <ThemeIcon themeMode={themeMode} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile/tablet: navegação fixa no rodapé */}
      <nav
        aria-label={t.nav}
        className="fixed inset-x-3 bottom-3 z-30 flex items-stretch justify-between gap-1 rounded-[22px] border border-[color:var(--nav-border)] bg-[var(--nav-bg)] p-1.5 shadow-[0_18px_46px_rgba(0,0,0,0.25)] backdrop-blur-md lg:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        {links.map((item) => {
          const isActive = activeSection === item.id
          return (
            <a
              aria-current={isActive ? 'location' : undefined}
              className={[
                'flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[16px] px-1 py-1.5 text-[0.62rem] font-medium leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-line)]/55',
                isActive
                  ? 'bg-[linear-gradient(135deg,var(--accent-start),var(--accent-mid)_55%,var(--accent-end))] text-white'
                  : 'text-[color:var(--text-soft)]',
              ].join(' ')}
              href={item.href}
              key={item.id}
              onClick={(event) => {
                event.preventDefault()
                onNavigate(item.href)
              }}
            >
              {item.icon}
              <span className="w-full truncate text-center">{item.label}</span>
            </a>
          )
        })}
      </nav>
    </>
  )
}
