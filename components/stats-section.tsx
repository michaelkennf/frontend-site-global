"use client"

import { useRef, useState, useEffect } from "react"
import { useInView, motion } from "framer-motion"
import { useI18n } from "@/lib/i18n"
import { statsApi, ImpactHighlight } from "@/lib/api"
import { DEFAULT_IMPACT_HIGHLIGHTS } from "@/lib/default-impact-highlights"

function AnimatedCounter({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = Math.max(target / (duration / 16), 1)
    const timer = setInterval(() => {
      start += step
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target, duration])

  return (
    <span ref={ref}>
      {count.toLocaleString(undefined, { maximumFractionDigits: 0 })}
    </span>
  )
}

export function StatsSection() {
  const { t, lang } = useI18n()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-80px" })
  const [highlights, setHighlights] = useState<ImpactHighlight[]>(DEFAULT_IMPACT_HIGHLIGHTS)

  useEffect(() => {
    statsApi
      .getImpact()
      .then((data) => {
        if (Array.isArray(data.highlights) && data.highlights.length > 0) {
          setHighlights(
            data.highlights.map((h) => ({
              ...h,
              labelFr: h.labelFr.replace(/jeunes capacitaires/gi, "jeunes capacités"),
            })),
          )
        }
      })
      .catch(() => {
        setHighlights(DEFAULT_IMPACT_HIGHLIGHTS)
      })
  }, [])

  return (
    <section className="py-16 md:py-20" style={{ background: "var(--sos-blue)" }} ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-12 md:mb-14"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
        >
          <h2 className="font-serif font-black text-3xl md:text-4xl text-white mb-3">
            {t.stats.title}
          </h2>
          <div className="w-16 h-1 mx-auto rounded-full" style={{ background: "var(--sos-red)" }} />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
          {highlights.map((item, i) => {
            const label = lang === "fr" ? item.labelFr : item.labelEn
            return (
              <motion.div
                key={`${item.value}-${i}`}
                className="rounded-2xl bg-white/10 border border-white/15 p-6 md:p-7 text-left h-full"
                initial={{ opacity: 0, y: 24 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <div
                  className="text-4xl md:text-5xl font-black font-serif mb-3 leading-none"
                  style={{ color: i % 2 === 0 ? "#FFFFFF" : "var(--sos-red-light, #F8C5C2)" }}
                >
                  <AnimatedCounter target={item.value} />
                  <span className="text-2xl md:text-3xl align-top">+</span>
                </div>
                <p className="text-white/85 text-sm md:text-[0.95rem] leading-relaxed">
                  {label}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
