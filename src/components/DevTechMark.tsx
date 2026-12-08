import { useId } from 'react'

type DevTechMarkProps = {
  className?: string
  title?: string
  strokeWidth?: number
}

/** Marca da DevTech: escudo de colchetes com o prompt ">_" (mesmo desenho de public/devtech-mark.svg). */
export function DevTechMark({ className = 'h-8 w-8', title, strokeWidth = 5 }: DevTechMarkProps) {
  const gradientId = `devtech-mark-${useId().replace(/:/g, '')}`
  const stroke = `url(#${gradientId})`

  return (
    <svg
      aria-hidden={title ? undefined : true}
      className={className}
      fill="none"
      role={title ? 'img' : undefined}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <linearGradient gradientUnits="userSpaceOnUse" id={gradientId} x1="8" x2="56" y1="8" y2="56">
          <stop offset="0" stopColor="#6fe0ff" />
          <stop offset=".5" stopColor="#687eff" />
          <stop offset="1" stopColor="#8b66ff" />
        </linearGradient>
      </defs>
      <g stroke={stroke} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth}>
        <path d="M27 8.5 L11 14.5 V30 C11 42 18.5 50.5 27 55.5" />
        <path d="M37 8.5 L53 14.5 V30 C53 42 45.5 50.5 37 55.5" />
        <path d="M23 25 L30 31.5 L23 38 M33 38 H41" />
      </g>
    </svg>
  )
}

/** "Dev" na cor do texto + "Tech" no gradiente da marca, em Space Grotesk. */
export function DevTechWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-[Space_Grotesk,Trebuchet_MS,sans-serif] font-bold tracking-[-0.04em] ${className}`}>
      Dev<span className="bg-[linear-gradient(90deg,#6fe0ff_0%,#687eff_50%,#8b66ff_100%)] bg-clip-text text-transparent">Tech</span>
    </span>
  )
}
