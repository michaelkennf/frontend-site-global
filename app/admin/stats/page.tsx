"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin-sidebar"
import { statsApi, ImpactHighlight } from "@/lib/api"
import { isAuthenticated } from "@/lib/auth"
import { DEFAULT_IMPACT_HIGHLIGHTS } from "@/lib/default-impact-highlights"
import {
  CalendarDays,
  Save,
  Loader2,
  CheckCircle,
  Plus,
  Trash2,
  TrendingUp,
} from "lucide-react"

export default function AdminStatsPage() {
  const router = useRouter()
  const [years, setYears] = useState<number>(10)
  const [highlights, setHighlights] = useState<ImpactHighlight[]>(DEFAULT_IMPACT_HIGHLIGHTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/admin")
      return
    }
    statsApi
      .getImpact()
      .then((data) => {
        setYears(data.yearsOfExistence ?? 10)
        if (Array.isArray(data.highlights) && data.highlights.length > 0) {
          setHighlights(data.highlights)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [router])

  function updateHighlight(index: number, patch: Partial<ImpactHighlight>) {
    setHighlights((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  function addHighlight() {
    setHighlights((prev) => [
      ...prev,
      { value: 0, labelFr: "", labelEn: "" },
    ])
  }

  function removeHighlight(index: number) {
    setHighlights((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      const cleaned = highlights
        .map((h) => ({
          value: Math.max(0, Math.floor(Number(h.value) || 0)),
          labelFr: h.labelFr.trim(),
          labelEn: h.labelEn.trim() || h.labelFr.trim(),
        }))
        .filter((h) => h.labelFr.length > 0)

      const updated = await statsApi.updateImpact({
        yearsOfExistence: years,
        highlights: cleaned,
      })
      setYears(updated.yearsOfExistence ?? years)
      if (Array.isArray(updated.highlights) && updated.highlights.length > 0) {
        setHighlights(updated.highlights)
      } else {
        setHighlights(cleaned)
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) {
      setError(err.message ?? "Erreur lors de l'enregistrement")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 w-full max-w-4xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Chiffres d&apos;impact</h1>
            <p className="text-gray-500 text-sm mt-1">
              Modifiez les indicateurs affichés dans la section « Notre impact » de la page d&apos;accueil,
              ainsi que le badge années d&apos;engagement du carrousel.
            </p>
          </div>

          {error && (
            <div className="bg-[var(--sos-red-light)] border border-[var(--sos-red)] text-[var(--sos-red)] px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-lg bg-[var(--sos-blue-light)] flex items-center justify-center">
                    <CalendarDays size={20} className="text-[var(--sos-blue)]" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900">Années d&apos;engagement</h2>
                    <p className="text-xs text-gray-500">Badge du carrousel sur l&apos;accueil</p>
                  </div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={years}
                  onChange={(e) => setYears(parseInt(e.target.value) || 1)}
                  className="w-full max-w-xs border border-gray-300 rounded-xl px-5 py-3 text-2xl font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--sos-blue)] focus:border-transparent"
                />
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--sos-blue-light)] flex items-center justify-center">
                      <TrendingUp size={20} className="text-[var(--sos-blue)]" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-gray-900">Indicateurs d&apos;impact</h2>
                      <p className="text-xs text-gray-500">Section « Notre impact » — page d&apos;accueil</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addHighlight}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sos-blue)] hover:text-[var(--sos-blue-dark)]"
                  >
                    <Plus size={16} />
                    Ajouter
                  </button>
                </div>

                <div className="space-y-5">
                  {highlights.map((item, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-gray-200 bg-gray-50/80 p-4 md:p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-wide text-gray-500">
                          Indicateur {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeHighlight(index)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sos-red)] hover:opacity-80"
                          disabled={highlights.length <= 1}
                        >
                          <Trash2 size={14} />
                          Supprimer
                        </button>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                          Chiffre
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={item.value}
                          onChange={(e) =>
                            updateHighlight(index, {
                              value: parseInt(e.target.value, 10) || 0,
                            })
                          }
                          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-lg font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--sos-blue)]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                          Libellé (FR)
                        </label>
                        <textarea
                          rows={3}
                          value={item.labelFr}
                          onChange={(e) => updateHighlight(index, { labelFr: e.target.value })}
                          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--sos-blue)] resize-y"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                          Libellé (EN)
                        </label>
                        <textarea
                          rows={3}
                          value={item.labelEn}
                          onChange={(e) => updateHighlight(index, { labelEn: e.target.value })}
                          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--sos-blue)] resize-y"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 bg-[var(--sos-blue)] hover:bg-[var(--sos-blue-dark)] disabled:opacity-50 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : saved ? (
                  <CheckCircle size={18} />
                ) : (
                  <Save size={18} />
                )}
                {saved ? "Enregistré !" : "Enregistrer"}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
