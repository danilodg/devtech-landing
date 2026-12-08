import { useState } from 'react'
import type { ReactNode } from 'react'

import { Languages, Monitor, MoonStar, SunMedium } from 'lucide-react'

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
  pt: { nav: 'Navegação principal', system: 'Tema do sistema', light: 'Tema claro', dark: 'Tema escuro', language: 'English version', languageShort: 'EN' },
  en: { nav: 'Main navigation', system: 'System theme', light: 'Light theme', dark: 'Dark theme', language: 'Versão em português', languageShort: 'PT' },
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
    <span className={[sizeClass, 'inline-flex items-center justify-center overflow-hidden rounded-[12px]'].join(' ')}>
      <img alt="" aria-hidden="true" className="h-[145%] w-[145%] object-contain" src={`${import.meta.env.BASE_URL}logo.png`} />
    </span>
  )
}

function ThemeIcon({ themeMode, className = 'h-5 w-5' }: { themeMode: ThemeMode; className?: string }) {
  if (themeMode === 'system') return <Monitor className={className} strokeWidth={1.8} />
  if (getEffectiveTheme(themeMode) === 'dark') return <MoonStar className={className} strokeWidth={1.8} />
  return <SunMedium className={className} strokeWidth={1.8} />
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
  const themeLabel = t[themeMode]
  const otherLanguage: Language = language === 'pt' ? 'en' : 'pt'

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
              <strong className="block whitespace-nowrap text-[0.95rem] font-semibold">{brandName}</strong>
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

          <div className="flex flex-col gap-3">
            <DesktopRailButton
              ariaLabel={t.language}
              expanded={expandedItem === 'language'}
              icon={<Languages className="h-5 w-5" strokeWidth={1.8} />}
              isActive={false}
              label={t.language}
              onClick={() => onSelectLanguage(otherLanguage)}
              onCollapse={collapse('language')}
              onExpand={expand('language')}
            />
            <DesktopRailButton
              ariaLabel={themeLabel}
              expanded={expandedItem === 'theme'}
              icon={<ThemeIcon themeMode={themeMode} />}
              isActive
              label={themeLabel}
              onClick={() => onSelectTheme(nextThemeMode)}
              onCollapse={collapse('theme')}
              onExpand={expand('theme')}
            />
          </div>
        </div>
      </header>

      {/* Mobile/tablet: barra superior com marca, idioma e tema */}
      <div className="relative z-20 mx-auto flex w-full max-w-[980px] items-center justify-between gap-3 px-4 pt-4 sm:px-6 lg:hidden">
        <a className="flex items-center gap-2 text-[color:var(--text-main)]" href="#home" onClick={() => onNavigate('#home')}>
          <BrandMark sizeClass="h-10 w-10" />
          <span className="leading-tight">
            <strong className="block text-[0.95rem] font-semibold">{brandName}</strong>
            <span className="block text-[0.62rem] uppercase tracking-[0.14em] text-[color:var(--text-muted)]">{brandRole}</span>
          </span>
        </a>
        <div className="flex items-center gap-2">
          <button
            aria-label={t.language}
            className="inline-flex h-10 items-center gap-1.5 rounded-[14px] border border-[color:var(--nav-border)] bg-[var(--nav-bg)] px-3 text-xs font-semibold text-[color:var(--text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-line)]/55"
            onClick={() => onSelectLanguage(otherLanguage)}
            type="button"
          >
            <Languages size={14} /> {t.languageShort}
          </button>
          <button
            aria-label={themeLabel}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[14px] border border-[color:var(--nav-border)] bg-[var(--nav-bg)] text-[color:var(--text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-line)]/55"
            onClick={() => onSelectTheme(nextThemeMode)}
            title={themeLabel}
            type="button"
          >
            <ThemeIcon className="h-[18px] w-[18px]" themeMode={themeMode} />
          </button>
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
