import * as m from 'motion/react-m'
import { STAGGER, TRANSITIONS, VIEWPORT_NEAR } from '@/constants/motion'
import { SERVICES } from '@/data/services'
import { useTranslation } from '@/translations'

export const WhatIDo = () => {
  const { t } = useTranslation()

  return (
    <section
      id="what-i-do"
      className="py-24 px-8 max-w-240 mx-auto text-center bg-dark"
      aria-label="Services section"
    >
      <h2 className="mb-12">{t('whatIDo.title')}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {SERVICES.map(({ key, icon }, index) => (
          <m.div
            key={key}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={VIEWPORT_NEAR}
            transition={{ ...TRANSITIONS.slow, delay: index * STAGGER.services }}
            className="hover-card bg-card rounded-2xl p-6 text-center sm:text-left flex flex-col sm:flex-row sm:items-center gap-5"
          >
            <div className="w-16 shrink-0 self-center sm:self-stretch flex items-center justify-center">
              <img src={icon} alt="" width={64} height={64} loading="lazy" className="size-16" />
            </div>
            <div className="min-w-0 flex flex-col items-center sm:items-start text-center sm:text-left">
              <h3 className="section-title">{t(`whatIDo.services.${key}.title`)}</h3>
              <p className="text-gray text-base leading-relaxed">
                {t(`whatIDo.services.${key}.description`)}
              </p>
            </div>
          </m.div>
        ))}
      </div>
    </section>
  )
}
