import {
  useEffect,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react'
import './App.css'
import { marqueeItems, site } from './content'
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  CloseIcon,
  HeartIcon,
  InstagramIcon,
  KickIcon,
  MenuIcon,
  StarIcon,
} from './components/Icons'

const externalLinkProps = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const

function useScrollReveal() {
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.reveal, .reveal-stagger, [data-reveal-trigger]',
      ),
    )
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const revealChildren = (group: HTMLElement) => {
      Array.from(group.children).forEach((child) =>
        child.classList.add('is-visible'),
      )
    }

    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => {
        element.classList.add('is-visible')
        if (element.classList.contains('reveal-stagger')) {
          revealChildren(element)
        }
      })
      return
    }

    const timers: number[] = []

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const target = entry.target as HTMLElement

          target.classList.add('is-visible')
          if (target.classList.contains('reveal-stagger')) {
            Array.from(target.children).forEach((child, index) => {
              timers.push(
                window.setTimeout(
                  () => child.classList.add('is-visible'),
                  index * 95,
                ),
              )
            })
          }
          observer.unobserve(target)
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -7% 0px' },
    )

    elements.forEach((element) => observer.observe(element))
    return () => {
      observer.disconnect()
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])
}

function useParallax() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-parallax]'),
    )
    if (!elements.length) return

    let frame = 0

    const update = () => {
      frame = 0
      const vh = window.innerHeight || 1

      elements.forEach((element) => {
        const rect = element.getBoundingClientRect()
        if (rect.bottom < -vh * 0.6 || rect.top > vh * 1.6) return

        const currentY = Number(element.dataset.parallaxCurrentY || 0)
        const baseCenter = rect.top - currentY + rect.height / 2
        const distance = Math.max(
          -1.2,
          Math.min(1.2, (baseCenter - vh / 2) / vh),
        )

        const speed = Number(element.dataset.parallax) || 0
        const speedX = Number(element.dataset.parallaxX) || 0
        const y = -distance * speed * vh
        const x = -distance * speedX * vh

        element.dataset.parallaxCurrentY = String(y)
        element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
      })
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
}

function handleTilt(event: ReactMouseEvent<HTMLDivElement>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const card = event.currentTarget.querySelector<HTMLElement>('.stream-card')
  if (!card) return

  const rect = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width - 0.5
  const y = (event.clientY - rect.top) / rect.height - 0.5

  card.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`)
  card.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`)
}

function resetTilt(event: ReactMouseEvent<HTMLDivElement>) {
  const card = event.currentTarget.querySelector<HTMLElement>('.stream-card')
  card?.style.setProperty('--ry', '0deg')
  card?.style.setProperty('--rx', '0deg')
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <a
      className="brand"
      href="#inicio"
      aria-label="Monkliier, ir al inicio"
      onClick={onClick}
    >
      <svg className="brand__mark" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#53FC18" />
        <path
          d="M24.7 8a13.1 13.1 0 1 0 6.25 21.6 10.9 10.9 0 0 1-6.25-21.6Z"
          fill="#050706"
        />
        <path
          d="m27.25 11.4 1.12 2.9 2.9 1.12-2.9 1.12-1.12 2.9-1.12-2.9-2.9-1.12 2.9-1.12z"
          fill="#050706"
        />
      </svg>
      <span className="brand__word">
        MONK<em>LIIER</em>
      </span>
    </a>
  )
}

function SectionLabel({
  index,
  children,
  center = false,
}: {
  index: string
  children: ReactNode
  center?: boolean
}) {
  return (
    <p
      className={`section-label reveal reveal-label${
        center ? ' section-label--center' : ''
      }`}
    >
      <span className="section-label__index">{index}</span>
      <span className="section-label__line" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

function Header({
  menuOpen,
  scrolled,
  progress,
  onToggleMenu,
  onCloseMenu,
}: {
  menuOpen: boolean
  scrolled: boolean
  progress: number
  onToggleMenu: () => void
  onCloseMenu: () => void
}) {
  return (
    <>
      <header
        className={`site-header${scrolled ? ' is-scrolled' : ''}${
          menuOpen ? ' is-open' : ''
        }`}
      >
        <div className="container header-inner">
          <Brand onClick={onCloseMenu} />

          <nav className="desktop-nav" aria-label="Navegación principal">
            {site.nav.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <a
              className="btn btn--primary btn--sm header-cta"
              href={site.kickUrl}
              {...externalLinkProps}
            >
              <KickIcon />
              Ver en Kick
              <ArrowUpRightIcon className="icon-arrow" />
            </a>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={onToggleMenu}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <span
          className="scroll-progress"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu${menuOpen ? ' is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav className="mobile-nav" aria-label="Navegación móvil">
          {site.nav.map((item, index) => (
            <a key={item.href} href={item.href} onClick={onCloseMenu}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mobile-menu__footer">
          <p>Chile 🇨🇱 → EE. UU. 🇺🇸 · Directo en Kick</p>
          <a
            className="btn btn--primary"
            href={site.kickUrl}
            onClick={onCloseMenu}
            {...externalLinkProps}
          >
            <KickIcon />
            Entrar al directo
            <ArrowUpRightIcon className="icon-arrow" />
          </a>
        </div>
      </div>
    </>
  )
}

function Hero() {
  return (
    <section id="inicio" className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-bg__glow" data-parallax="0.14" />
        <span
          className="hero-bg__glow hero-bg__glow--2"
          data-parallax="-0.1"
        />
        <span className="hero-bg__moon" data-parallax="0.08" />
        <StarIcon className="hero-bg__star hero-bg__star--1" />
        <StarIcon className="hero-bg__star hero-bg__star--2" />
        <StarIcon className="hero-bg__star hero-bg__star--3" />
      </div>

      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker reveal reveal-left">
            <span className="status-pill">
              <span className="status-dot" />
              Streamer chileno
            </span>
            <span className="hero-kicker__text">Chile 🇨🇱 → EE. UU. 🇺🇸</span>
          </div>

          <h1
            id="hero-title"
            className="hero-title reveal reveal-title reveal-delay-1"
            aria-label="Monkliier"
          >
            <span className="hero-title__line" aria-hidden="true">
              MONK
            </span>
            <span
              className="hero-title__line hero-title__line--green"
              aria-hidden="true"
            >
              LIIER<span className="hero-title__dot">.</span>
            </span>
          </h1>

          <p className="hero-tagline reveal reveal-delay-1">
            Chileno en EE. UU. <span>Directo en Kick.</span>
          </p>

          <p className="hero-desc reveal reveal-delay-2">
            <strong>Monkliier</strong> desde el otro
            lado del mundo. Un chileno que se fue a vivir a New York y se hizo streamer gracias a su papá JonGotti un waton, y su madre la Karlita está terrible rica . Bienvenido al show de Monkliier el que se come a la Giraflow y su amante Raelo 33.
          </p>

          <div className="hero-actions reveal reveal-pop reveal-delay-2">
            <a
              className="btn btn--primary"
              href={site.kickUrl}
              {...externalLinkProps}
            >
              <KickIcon />
              Entrar al directo
              <ArrowUpRightIcon className="icon-arrow" />
            </a>
            <a className="btn btn--ghost" href="#sobre-mi">
              Conocer el show
              <ArrowDownIcon />
            </a>
          </div>

          <ul className="hero-facts reveal reveal-delay-3">
            <li>
              <span>01</span> Nacido en Chile
            </li>
            <li>
              <span>02</span> Viviendo en EE. UU.
            </li>
            <li>
              <span>03</span> Directo en Kick
            </li>
          </ul>
        </div>

        <div
          className="hero-stage reveal reveal-tilt reveal-delay-2"
          onMouseMove={handleTilt}
          onMouseLeave={resetTilt}
        >
          <div className="orbit-badge" aria-hidden="true">
            <svg className="orbit-badge__ring" viewBox="0 0 120 120">
              <defs>
                <path
                  id="orbit-path"
                  d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"
                />
              </defs>
              <text>
                <textPath href="#orbit-path" startOffset="0">
                  DIRECTO EN KICK • MONKLIIER •
                </textPath>
              </text>
            </svg>
            <span className="orbit-badge__center">
              <KickIcon />
            </span>
          </div>

          <article
            className="stream-card"
            aria-label="Vista previa del directo de Monkliier en Kick"
          >
            <header className="stream-card__top">
              <div className="stream-card__user">
                <img
                  className="stream-card__avatar"
                  src={site.photos.selfie}
                  alt=""
                  width={594}
                  height={559}
                />
                <div className="stream-card__names">
                  <strong>MONKLIIER</strong>
                  <span>kick.com/monkliier</span>
                </div>
              </div>
              <span className="live-badge">
                <span className="live-badge__dot" />
                Live
              </span>
            </header>

            <div className="stream-card__screen">
              <img
                src={site.photos.stream}
                alt="Monkliier en directo, con gorro negro y polera roja, frente a la cámara en su habitación."
                width={558}
                height={315}
              />
              <span className="stream-card__gradient" aria-hidden="true" />
              <span className="stream-card__scanlines" aria-hidden="true" />
              <span className="screen-tag" aria-hidden="true">
                Kick · En vivo
              </span>
              <span className="talk-pill" aria-hidden="true">
                <span className="talk-bars">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                Hablando en chileno
              </span>
            </div>

            <footer className="stream-card__bottom">
              <span className="stream-card__channel">
                <KickIcon />
                kick.com/monkliier
              </span>
              <span className="stream-card__equalizer" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
            </footer>
          </article>

          <div className="hero-chat" aria-hidden="true">
            <div className="chat-bubble chat-bubble--1">
              <span>fan_chileno</span>
              jajaja el acento es real 😭
            </div>
            <div className="chat-bubble chat-bubble--2">
              <span>team_kick</span>
              grande Monkliier 🇨🇱🔥
            </div>
          </div>

          <figure className="hero-polaroid">
            <span className="hero-polaroid__tape" aria-hidden="true" />
            <img
              src={site.photos.selfie}
              alt="Selfie de Monkliier en un auto junto a Giraflow."
              width={594}
              height={559}
            />
            <figcaption>
              CHILE → EE. UU. <span aria-hidden="true">🇨🇱🇺🇸</span>
            </figcaption>
          </figure>

          <div className="hero-sticker" aria-hidden="true">
            <span>100%</span>
            <strong>CHILENO</strong>
            <StarIcon />
          </div>
        </div>
      </div>
    </section>
  )
}

function Ticker() {
  return (
    <div className="ticker-band" aria-hidden="true">
      <div className="marquee">
        <div className="marquee__track">
          {[0, 1].map((group) => (
            <div className="marquee__group" key={group}>
              {marqueeItems.map((item) => (
                <span className="marquee__item" key={`${group}-${item}`}>
                  {item}
                  <StarIcon className="marquee__star" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function About() {
  return (
    <section id="sobre-mi" className="section about" aria-labelledby="about-title">
      <div className="container about-grid">
        <div className="about-copy">
          <SectionLabel index="01">Sobre mí</SectionLabel>

          <h2
            id="about-title"
            className="section-title reveal reveal-title"
          >
            De Chile a EE. UU.,
            <br />
            sin perder
            <br />
            <span className="text-green">el acento.</span>
          </h2>

          <p className="about-lead reveal reveal-left reveal-delay-1">
            Monkliier nació en Chile, pero su show ya no entiende de fronteras.
            Hoy vive en Estados Unidos y desde ahí prende stream para
            convertir cada directo en un punto de encuentro pa que su comunidad lo agarre pal sendo webeo al papelucho ql…
            y varias tallas.
          </p>

          <p className="about-body reveal reveal-left reveal-delay-2">
            Su casa es <strong>Kick</strong>. Ahí comparte el día a día,
            reacciona, conversa con la comunidad y deja que el caos pase sin
            pedir permiso. Chileno pa&apos; las tallas, estadounidense por
            adopción y streamer por decisión.
          </p>

          <dl className="about-facts reveal-stagger">
            <div className="fact">
              <dt>Origen</dt>
              <dd>
                Chile <span aria-hidden="true">🇨🇱</span>
              </dd>
            </div>
            <div className="fact">
              <dt>Base</dt>
              <dd>
                Estados Unidos <span aria-hidden="true">🇺🇸</span>
              </dd>
            </div>
            <div className="fact">
              <dt>Casa</dt>
              <dd>
                Kick <span aria-hidden="true">💚</span>
              </dd>
            </div>
           
          </dl>

          <div className="reveal reveal-pop reveal-delay-3">
            <a
              className="about-instagram"
              href={site.instagramUrl}
              aria-label="Seguir a Monkliier en Instagram: @monkliier"
              {...externalLinkProps}
            >
              <span className="about-instagram__icon" aria-hidden="true">
                <InstagramIcon />
              </span>
              <span className="about-instagram__text">
                <span className="about-instagram__label">
                  Sígueme en Instagram
                </span>
                <strong>@monkliier</strong>
              </span>
              <span className="about-instagram__arrow" aria-hidden="true">
                <ArrowUpRightIcon />
              </span>
            </a>
          </div>
        </div>

        <div className="about-visual" data-reveal-trigger>
          <figure className="about-photo" data-parallax="0.04">
            <img
              src={site.photos.about}
              alt="Monkliier de cuerpo entero con chaqueta negra de Moncler, gorra negra con rojo y una bolsa de compras, mirando hacia un lado."
              width={610}
              height={894}
              loading="lazy"
              decoding="async"
            />
            <span className="about-photo__tag">
              Chile <span aria-hidden="true">🇨🇱</span> → EE. UU.{' '}
              <span aria-hidden="true">🇺🇸</span>
            </span>
          </figure>

          <blockquote className="about-quote" data-parallax="-0.06">
            <p>
              El acento no se pierde: <em>se exporta.</em>
            </p>
            <cite>— Filosofía Monkliier</cite>
          </blockquote>
        </div>
      </div>
    </section>
  )
}

function Circle() {
  return (
    <section id="circulo" className="section circle" aria-labelledby="circle-title">
      <div className="container">
        <div className="section-head">
          <div>
            <SectionLabel index="02">El círculo</SectionLabel>
            <h2
              id="circle-title"
              className="section-title reveal reveal-title"
            >
              Los que bancan
              <br />
              <span className="text-green">el show.</span>
            </h2>
          </div>
          <p className="section-note reveal reveal-right reveal-delay-1">
            Novia, amante y comunidad. El triángulo amoroso más sano (y
            comentado) de Kick.
          </p>
        </div>

        <div className="circle-grid">
          <article
            className="cast-card cast-card--giraflow reveal reveal-left"
            aria-labelledby="giraflow-name"
          >
            <img
              className="cast-giraflow__photo cast-giraflow__photo--base"
              src={site.giraflow.photo}
              alt="Giraflow sonriendo y saludando a la cámara."
              width={827}
              height={505}
              loading="lazy"
              decoding="async"
            />
            <img
              className="cast-giraflow__photo cast-giraflow__photo--hover"
              src={site.giraflow.photoAlt}
              alt=""
              aria-hidden="true"
              width={900}
              height={616}
              loading="lazy"
              decoding="async"
            />
            <span className="cast-giraflow__shade" aria-hidden="true" />
            <span className="chip chip--green cast-giraflow__chip">
              Su novia
            </span>
            <span className="cast-giraflow__handle">@giraflow · Kick</span>

            <div className="cast-giraflow__content">
              <div className="cast-giraflow__title">
                <h3 id="giraflow-name">Giraflow</h3>
                <a
                  className="circle-arrow"
                  href={site.giraflow.kickUrl}
                  aria-label="Ver el canal de Giraflow en Kick"
                  {...externalLinkProps}
                >
                  <ArrowUpRightIcon />
                </a>
              </div>
              <p>
                Su novia que la consiguió pintandose las patas con el Gotti.
                tiene las medias callaguaguas.
              </p>
              <a
                className="text-link"
                href={site.giraflow.kickUrl}
                {...externalLinkProps}
              >
                Ver su canal en Kick
                <ArrowUpRightIcon />
              </a>
            </div>
          </article>

          <article
            className="cast-card cast-card--raelo reveal reveal-zoom reveal-delay-1"
            aria-labelledby="raelo-name"
          >
            <img
              className="cast-raelo__photo"
              src={site.raelo.photo}
              alt="Raelo 33 con gorra roja y sudadera roja de Chicago Bulls, cruzando una calle de Nueva York de noche."
              width={665}
              height={873}
              loading="lazy"
              decoding="async"
            />
            <span className="cast-raelo__shade" aria-hidden="true" />

            <div className="cast-raelo__top">
              <span className="chip chip--glass">Su amante</span>
              <span className="classified-stamp">Expediente reservado</span>
            </div>

            <div className="cast-raelo__content">
              <div className="cast-raelo__title">
                <span className="heart-seal" aria-hidden="true">
                  <HeartIcon />
                </span>
                <h3 id="raelo-name">
                  Raelo <em>33</em>
                </h3>
              </div>
              <p>
                y su amante Raelo 33 que se ha cagado a Medio Manhattan vendiendo autos usados en mal estado 33 33 33.
              </p>
              <div className="file-line">
                <span>
                  <b>Rol</b> Amante
                </span>
                <span>
                  <b>Foto</b> Oficial
                </span>
              </div>
            </div>
          </article>

          <article
            className="cast-card cast-card--community reveal reveal-right reveal-delay-2"
            aria-labelledby="community-title"
          >
            <div className="cast-community__top">
              <span className="chip chip--dark">La comunidad</span>
              <HeartIcon className="community-heart" />
            </div>

            <div className="cast-community__body">
              <h3 id="community-title">Tú también eres del show.</h3>
              <p>
                y su hermosa comunidad en kick que lo ama!
              </p>
              <a
                className="btn btn--dark"
                href={site.kickUrl}
                {...externalLinkProps}
              >
                <KickIcon />
                Sumarme al directo
                <ArrowUpRightIcon className="icon-arrow" />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

function FinalCta() {
  return (
    <section
      id="directo"
      className="section final-cta"
      aria-labelledby="cta-title"
    >
      <span
        className="final-cta__ghost"
        data-parallax="0.09"
        data-parallax-x="0.05"
        aria-hidden="true"
      >
        MONKLIIER
      </span>

      <div className="container final-cta__inner">
        <SectionLabel index="03" center>
          El directo
        </SectionLabel>

        <h2
          id="cta-title"
          className="final-cta__title reveal reveal-title reveal-delay-1"
        >
          Prende el stream.
          <br />
          <span>Nos vemos en Kick.</span>
        </h2>

        <p className="final-cta__desc reveal reveal-delay-2">
          Tallas sin filtro, reacciones en vivo y un chileno suelto en EE. UU.
          El resto lo descubres tú cuando entras.
        </p>

        <div className="final-cta__live reveal reveal-zoom reveal-delay-2">
          <div className="live-frame">
            <div className="live-frame__bar">
              <span className="live-frame__badge">
                <span className="live-dot" aria-hidden="true" />
                En vivo ahora
              </span>
              <span className="live-frame__meta">
                <KickIcon />
                kick.com/monkliier
              </span>
            </div>
            <div className="live-frame__screen">
              <iframe
                src="https://player.kick.com/monkliier?autoplay=true&muted=true"
                title="Directo en vivo de Monkliier en Kick"
                loading="lazy"
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </div>

        <div className="final-cta__actions reveal reveal-pop reveal-delay-3">
          <a
            className="btn btn--primary btn--xl"
            href={site.kickUrl}
            {...externalLinkProps}
          >
            <KickIcon />
            kick.com/monkliier
            <ArrowUpRightIcon className="icon-arrow" />
          </a>
        </div>

        <ul className="final-cta__pillars reveal reveal-stagger">
          <li>
            <span>01</span>
            <strong>Tallas sin filtro</strong>
            <small>El acento hace el resto.</small>
          </li>
          <li>
            <span>02</span>
            <strong>Reacciones en vivo</strong>
            <small>Lo que pasa, se comenta.</small>
          </li>
          <li>
            <span>03</span>
            <strong>Cero aburrimiento</strong>
            <small>Promesa de streamer.</small>
          </li>
        </ul>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand reveal reveal-left">
            <Brand />
            <p>
              Chileno en EE. UU. Caos en vivo por Kick. Y sí, el acento se
              nota.
            </p>
          </div>

          <nav
            className="footer-nav reveal reveal-delay-1"
            aria-label="Enlaces del pie"
          >
            <span className="footer-label">Explora</span>
            {site.nav.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="footer-social reveal reveal-delay-2">
            <span className="footer-label">Encuéntralos</span>
            <a href={site.kickUrl} {...externalLinkProps}>
              Monkliier en Kick
              <ArrowUpRightIcon />
            </a>
            <a href={site.instagramUrl} {...externalLinkProps}>
              Monkliier en Instagram
              <ArrowUpRightIcon />
            </a>
            <a href={site.giraflow.kickUrl} {...externalLinkProps}>
              Giraflow en Kick
              <ArrowUpRightIcon />
            </a>
          </div>
        </div>

        <div
          className="footer-word reveal reveal-title reveal-delay-1"
          data-parallax="0.04"
          aria-hidden="true"
        >
          MONKLIIER
        </div>

        <div className="footer-bottom reveal reveal-delay-2">
          <span>© 2026 MONKLIIER · Todos los derechos reservados</span>
          <span>Hecho con mucho 🇨🇱 y algo de 🇺🇸</span>
        </div>
      </div>
    </footer>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)

  useScrollReveal()
  useParallax()

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(window.scrollY > 24)
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const onResize = () => {
      onScroll()
      if (window.innerWidth > 960) setMenuOpen(false)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)

    if (!menuOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('menu-open')
    }
  }, [menuOpen])

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <Header
        menuOpen={menuOpen}
        scrolled={scrolled}
        progress={progress}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        onCloseMenu={() => setMenuOpen(false)}
      />

      <main id="contenido">
        <Hero />
        <Ticker />
        <About />
        <Circle />
        <FinalCta />
      </main>

      <Footer />
    </>
  )
}

export default App
