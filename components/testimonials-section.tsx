"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { motion } from "framer-motion"
import { Star } from "lucide-react"
import { ScrollRevealText } from "@/components/shared/decor"
import { cn } from "@/lib/utils"

const EASE = [0.16, 1, 0.3, 1] as const
const AUTOPLAY_MS = 5000

const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps/place/Melba+Technology/@9.0191936,38.7524635,984m/data=!4m8!3m7!1s0x164b859709465a09:0xbdbeed74f55d10b5!8m2!3d9.0191936!4d38.7524635!9m1!1b1!16s%2Fg%2F11zchrxnf8"

/** Verbatim Google reviews from the Melba Technology business listing. */
const reviews = [
  {
    author: "Wubshet Kassa",
    context: "Hamba Ethiopia Tours",
    quote: [
      "We had a really good experience working with Melba Technologies on the development of our Hamba Ethiopia Tours website. The team was energetic, cooperative, and genuinely interested in bringing our vision to life.",
      "What I appreciated most was their willingness to listen and work with us throughout the process. We had weekly meetings where we shared ideas, feedback, and suggestions, and they were always open to making improvements. The team took the initiative to refine the content, organize the itineraries, and find suitable photographs to make the website more engaging.",
      "The entire team deserves credit for their technical work, particularly in SEO. Their pricing was fair, and the overall experience was worth it.",
    ],
  },
  {
    author: "Asfaw Adane",
    context: "Ethio Origins Tour",
    quote: [
      "I had a wonderful experience working with Melba Technology on my company website, Ethio Origins Tour. They were professional, patient, supportive, and attentive to my ideas and requirements.",
      "They understood my vision and helped bring it to life through a professional website. I truly appreciate their hard work, dedication, good communication, and commitment to quality.",
      "I highly recommend Melba Technology to anyone looking for reliable and professional website development services.",
    ],
  },
  {
    author: "Mihiret Getenat",
    context: "CEO, Ethio Afro Tours",
    quote: [
      "I've had an excellent experience working with Melba Technology. Their team is professional, responsive, and always goes above and beyond to make sure I'm satisfied. They take the time to answer my questions and put great care into their work.",
      "Working with them has been a pleasure, and I highly recommend Melba Technology to anyone looking to build a professional website!",
    ],
  },
  {
    author: "Tesema",
    context: "CEO, Afar Horizon",
    quote: [
      "I had a great experience working with Melba Technology. Their team is professional, supportive, and committed to delivering quality service. They demonstrate good communication, technical knowledge, and genuine dedication to their clients.",
      "I truly appreciate their effort, reliability, and the support they provide. Highly recommended to anyone looking for professional technology services!",
    ],
  },
]

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("")
}

function Stars({ className }: { className?: string }) {
  return (
    <div className={cn("flex gap-0.5", className)} aria-label="Rated 5 out of 5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="size-4 fill-current" aria-hidden />
      ))}
    </div>
  )
}

function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

/** Client testimonials — real Google reviews in a centred, peeking carousel. */
export function TestimonialsSection() {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true, align: "center", skipSnaps: false })
  const [selected, setSelected] = useState(0)
  const [expanded, setExpanded] = useState<string | null>(null)

  const onSelect = useCallback(() => {
    if (!embla) return
    setSelected(embla.selectedScrollSnap())
    setExpanded(null)
  }, [embla])

  useEffect(() => {
    if (!embla) return
    onSelect()
    embla.on("select", onSelect).on("reInit", onSelect)
    return () => {
      embla.off("select", onSelect).off("reInit", onSelect)
    }
  }, [embla, onSelect])

  // Autoplay: advance every few seconds; pause on hover/touch, while a review is
  // expanded, when off-screen, and for users who prefer reduced motion.
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!embla || paused || !visible || expanded) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = window.setInterval(() => embla.scrollNext(), AUTOPLAY_MS)
    return () => window.clearInterval(id)
  }, [embla, paused, visible, expanded, selected])

  return (
    <section ref={sectionRef} id="testimonials" className="relative overflow-hidden bg-background py-16 md:py-24 lg:py-32">
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <ScrollRevealText
              text="What our clients say after launch"
              accent="launch"
              className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl"
            />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
              Real words from the businesses we&apos;ve built for, as they shared them on
              our Google reviews page.
            </p>
          </div>

          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 self-start rounded-full border border-border bg-card px-4 py-2.5 shadow-sm transition-colors hover:border-foreground/20 lg:self-auto"
          >
            <GoogleG className="size-5" />
            <span className="text-sm font-semibold">5.0</span>
            <Stars className="text-amber-400" />
            <span className="text-xs text-muted-foreground">on Google</span>
          </a>
        </div>
      </div>

      {/* Carousel */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative mx-auto mt-12 max-w-7xl md:mt-16 lg:px-8"
      >
        <div
          ref={emblaRef}
          className="overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          role="region"
          aria-roledescription="carousel"
          aria-label="Client reviews"
        >
          <div className="flex touch-pan-y items-start sm:items-stretch">
            {reviews.map((r, i) => {
              const active = i === selected
              const open = expanded === r.author
              return (
                <div
                  key={r.author}
                  className="min-w-0 shrink-0 grow-0 basis-[88%] px-1.5 sm:basis-[78%] sm:px-3 lg:basis-[70%]"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${reviews.length}`}
                >
                  <figure
                    onClick={() => !active && embla?.scrollTo(i)}
                    className={cn(
                      "relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-ink-soft via-ink to-ink p-6 sm:rounded-3xl text-cream shadow-[0_24px_60px_-24px_oklch(0.19_0.025_266/0.55)] transition-all duration-500 sm:min-h-[400px] sm:p-10",
                      active ? "opacity-100 scale-100" : "cursor-pointer opacity-55 scale-[0.96]",
                    )}
                  >
                    {/* soft glow */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-white/[0.06] blur-3xl"
                    />

                    <div className="relative flex items-center justify-between gap-4">
                      <span aria-hidden className="font-serif text-5xl leading-none sm:text-6xl text-cream/40 select-none">
                        &ldquo;
                      </span>
                      <Stars className="text-amber-400" />
                    </div>

                    <blockquote className="relative mt-1 flex-1 text-[15px] italic leading-relaxed text-cream/95 sm:mt-2 sm:text-lg sm:leading-relaxed">
                      {/* Mobile: clamped single block with a read-more toggle */}
                      <p className={cn("sm:hidden", !open && "line-clamp-6")}>{r.quote.join(" ")}</p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setExpanded(open ? null : r.author)
                        }}
                        className="mt-2 text-sm font-semibold not-italic text-cream underline-offset-4 hover:underline sm:hidden"
                      >
                        {open ? "Show less" : "Read more"}
                      </button>
                      {/* Tablet & up: full text */}
                      <div className="hidden space-y-3 sm:block">
                        {r.quote.map((p, j) => (
                          <p key={j}>{p}</p>
                        ))}
                      </div>
                    </blockquote>

                    <figcaption className="relative mt-5 flex items-center gap-3 border-t border-cream/20 pt-5 sm:mt-8 sm:gap-4 sm:pt-6">
                      <span className="flex size-10 shrink-0 sm:size-11 items-center justify-center rounded-full bg-cream/15 text-sm font-semibold ring-1 ring-cream/25">
                        {initials(r.author)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{r.author}</div>
                        <div className="text-xs text-cream/70">{r.context}</div>
                      </div>
                      <span className="ml-auto hidden items-center gap-2 rounded-full bg-cream/10 px-3 py-1 text-[11px] font-medium text-cream/85 sm:inline-flex">
                        <GoogleG className="size-3.5" />
                        Google review
                      </span>
                    </figcaption>
                  </figure>
                </div>
              )
            })}
          </div>
        </div>
      </motion.div>

    </section>
  )
}
