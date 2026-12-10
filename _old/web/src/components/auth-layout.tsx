import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { brand } from '../lib/brand'
import { useIsDesktop } from '../lib/layout'
import { BrandMark } from './shell'
import { Icon3D } from './icon3d'
import { FooterBar, Frame, Icon, IconButton, Screen, ThemeToggle, TopBar } from './ui'

/**
 * Frame for the sign-in steps (language, role, number, OTP).
 *   phone:   fixed top bar, scrolling content, main button pinned at the bottom (thumb reach, above the keyboard)
 *   desktop: brand panel on the left, the step in a focused column on the right
 */
export function AuthLayout({ title, back = true, footer, children }: { title: string; back?: boolean; footer?: ReactNode; children: ReactNode }) {
  const desktop = useIsDesktop()
  const { t, i18n } = useTranslation()
  const nav = useNavigate()
  if (!desktop) {
    // top bar and the main button stay put; the step in between scrolls (the button rides above the keyboard)
    return (
      <Frame header={<TopBar title={title} back={back} />} footer={footer && <FooterBar>{footer}</FooterBar>}>
        <Screen>{children}</Screen>
      </Frame>
    )
  }
  const en = i18n.language === 'en'
  return (
    <div className="grid min-h-full grid-cols-[minmax(380px,5fr)_7fr]">
      <aside className="surface-hero sticky top-0 flex h-dvh flex-col justify-between p-10 xl:p-14">
        <div className="flex items-center gap-3">
          <BrandMark size={42} />
          <span className="font-display text-2xl font-bold">{brand.name}</span>
        </div>
        <div className="max-w-md">
          <p className="font-display text-3xl font-bold leading-tight">{en ? brand.taglineEn : brand.taglineHi}</p>
          <ul className="mt-7 space-y-3">
            {([['free', 'gift'], ['direct', 'phone'], ['checked', 'check']] as const).map(([k, ic]) => (
              <li key={k} className="flex items-center gap-3 text-lg">
                <span className="icon-tile size-12 rounded-lg bg-white/15"><Icon3D name={ic} size="sm" eager /></span>
                <span>{t(`auth.point.${k}`)}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm opacity-80">{brand.nameHi} · {en ? brand.taglineHi : brand.taglineEn}</p>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex h-header items-center gap-2 px-8">
          {back && <IconButton tone="outline" label={t('back')} onClick={() => nav(-1)}>{Icon.back}</IconButton>}
          <span className="flex-1 text-sm font-medium text-text-2">{title}</span>
          <ThemeToggle />
        </header>
        <main id="main" className="flex flex-1 items-center justify-center px-8 pb-16">
          <div className="anim-rise w-full max-w-md rounded-lg border border-border bg-surface p-8 shadow-sm">
            {children}
            {footer && <div className="mt-8">{footer}</div>}
          </div>
        </main>
      </div>
    </div>
  )
}
