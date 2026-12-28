import { Button } from '@/components/ui/Button'
import { useTranslation } from '@/translations'

export const Home = () => {
  const { t } = useTranslation()

  return (
    <section
      id="home"
      className="home-section relative flex flex-col items-center justify-center min-h-screen text-center w-full px-5 sm:px-8"
      aria-label="Home section"
    >
      <div
        className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 size-150 pointer-events-none bg-[radial-gradient(circle,rgb(var(--accent-rgb)/0.08)_0%,transparent_70%)]"
        aria-hidden="true"
      />

      <div className="animate-enter [--enter-y:12px] [animation-duration:var(--duration-slow)] relative z-10 flex flex-col items-center justify-center w-full max-w-187.5">
        <span className="animate-enter-fade [animation-delay:100ms] inline-block text-[0.72rem] font-bold tracking-[0.15em] uppercase rounded-full border leading-none py-[0.3rem] px-4 mb-[1.8rem] bg-accent-dim text-accent border-accent/30">
          {t('home.heroTag')}
        </span>

        <h1 className="animate-enter [animation-delay:200ms] home-title max-w-187.5 flex flex-col items-center text-center">
          <span className="whitespace-normal md:whitespace-nowrap">
            {t('home.titleLine1a')}
            <span className="font-['DM_Serif_Display'] italic text-accent">
              {t('home.titleLine1b')} {t('home.titleLine1b2')}
            </span>
          </span>
          <span className="whitespace-normal md:whitespace-nowrap">
            {t('home.titleLine1c')} {t('home.titleLine2')}
          </span>
        </h1>

        <p className="animate-enter-fade [animation-delay:300ms] text-gray max-w-105 mx-auto text-center text-sm md:text-base leading-relaxed mb-10">
          {t('home.subtitle')}
        </p>

        <div className="animate-enter-fade [animation-delay:400ms] flex justify-center items-center flex-wrap gap-4">
          <Button href="#projects">{t('home.viewProjects')}</Button>
          <Button href="#contact" variant="outline">
            {t('home.contactMe')}
          </Button>
        </div>
      </div>
    </section>
  )
}
