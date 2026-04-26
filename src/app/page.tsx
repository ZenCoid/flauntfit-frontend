'use client'

import { useState, useCallback, useRef } from 'react'
import { Upload, Image as ImageIcon, Loader2, CheckCircle, XCircle, Sparkles, Shirt, Palette, Target, Lightbulb, X, Star } from 'lucide-react'

type Occasion = 'casual' | 'office' | 'formal' | 'wedding_guest' | 'date_night' | 'dholki_mehndi' | 'nikah' | 'street_style' | 'gym' | 'party'

interface AnalysisResult {
  overall_score: number
  color_harmony: number
  occasion_fit: number
  style_coherence: number
  fit_proportion: number
  trend_score: number
  summary: string
  top_compliment: string
  top_improvement: string
  items_detected: string[]
  quick_tips: string[]
}

const OCCASIONS = [
  { value: 'casual', label: 'Casual Day Out' },
  { value: 'office', label: 'Office / Work' },
  { value: 'formal', label: 'Formal Event' },
  { value: 'wedding_guest', label: 'Wedding Guest' },
  { value: 'date_night', label: 'Date Night' },
  { value: 'dholki_mehndi', label: 'Dholki / Mehndi' },
  { value: 'nikah', label: 'Nikah' },
  { value: 'street_style', label: 'Street Style' },
  { value: 'gym', label: 'Gym / Workout' },
  { value: 'party', label: 'Party' },
]

// CHANGE THIS to your backend URL
const BACKEND_URL = 'http://localhost:3000'

export default function Home() {
  const [image, setImage] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [mimeType, setMimeType] = useState<string>('')
  const [occasion, setOccasion] = useState<Occasion>('casual')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = e.target?.result as string
      const base64Data = base64.split(',')[1]
      setImage(base64Data)
      setImagePreview(base64)
      setMimeType(file.type)
      setResult(null)
      setError(null)
    }
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  }, [handleFileSelect])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleAnalyze = async () => {
    if (!image) return
    setIsAnalyzing(true)
    setError(null)
    setResult(null)

    try {
      const formData = new FormData()
      const byteCharacters = atob(image)
      const byteNumbers = new Array(byteCharacters.length)
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: mimeType })
      formData.append('outfit', blob, 'outfit.jpg')
      formData.append('occasion', occasion)

      const response = await fetch(BACKEND_URL + '/api/rate', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error || 'Analysis failed')
        return
      }

      setResult(data.scores)
    } catch (err) {
      setError('Failed to connect to server. Make sure backend is running on ' + BACKEND_URL)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const clearImage = () => {
    setImage(null)
    setImagePreview(null)
    setMimeType('')
    setResult(null)
    setError(null)
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-400'
    if (score >= 6) return 'text-amber-400'
    return 'text-rose-400'
  }

  const getScoreGradient = (score: number) => {
    if (score >= 8) return 'from-emerald-400 to-teal-400'
    if (score >= 6) return 'from-amber-400 to-orange-400'
    return 'from-rose-400 to-pink-400'
  }

  const getProgressColor = (score: number) => {
    if (score >= 8) return 'bg-emerald-500'
    if (score >= 6) return 'bg-amber-500'
    return 'bg-rose-500'
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a]">
      <div className="fixed inset-0 bg-gradient-to-br from-[#0a0a1a] via-[#12122a] to-[#1a0a20] pointer-events-none" />
      
      <header className="relative border-b border-white/5 backdrop-blur-xl bg-black/40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-400 via-rose-400 to-orange-400 rounded-xl blur-md opacity-60" />
              <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-pink-400 via-rose-400 to-orange-400 flex items-center justify-center text-white text-2xl font-serif italic font-bold">f</div>
            </div>
            <div>
              <h1 className="text-2xl font-serif text-white tracking-wide">flaunt<span className="text-pink-400">.fit</span></h1>
              <p className="text-xs text-gray-500 tracking-widest uppercase">AI Fashion Stylist</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-xs text-amber-300 border border-amber-400/30 rounded px-2 py-0.5">Beta</span>
          </div>
        </div>
      </header>

      <main className="relative max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-white/5">
                <h2 className="text-white flex items-center gap-2"><Upload className="w-5 h-5 text-pink-400" /> Upload Your Outfit</h2>
                <p className="text-gray-500 text-sm">Drag and drop or click to upload</p>
              </div>
              <div className="p-6">
                <div
                  className={'relative aspect-[3/4] rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden ' + (isDragging ? 'border-pink-400 bg-pink-500/10' : 'border-white/10 hover:border-pink-400/50')}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])} />
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button onClick={(e) => { e.stopPropagation(); clearImage() }} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center">
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-500/20 to-orange-500/20 flex items-center justify-center mb-4">
                        <ImageIcon className="w-10 h-10 text-pink-400/50" />
                      </div>
                      <p className="text-sm">Drop your outfit photo here</p>
                      <p className="text-xs mt-1 text-gray-600">or click to browse</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white/[0.03] border border-white/10 rounded-xl">
              <div className="px-6 py-4 border-b border-white/5">
                <h2 className="text-white text-lg">Analysis Settings</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Where are you going?</label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value as Occasion)}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 focus:border-pink-400/50 outline-none"
                  >
                    {OCCASIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={!image || isAnalyzing}
                  className="w-full bg-gradient-to-r from-pink-500 via-rose-500 to-orange-500 hover:from-pink-600 hover:via-rose-600 hover:to-orange-600 text-white font-semibold py-4 text-lg rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Analyze My Outfit
                    </>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4">
                <div className="flex items-center gap-2 text-rose-400">
                  <XCircle className="w-5 h-5" />
                  <span>{error}</span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {result ? (
              <>
                <div className="bg-gradient-to-br from-pink-500/10 via-rose-500/10 to-orange-500/10 border border-white/10 rounded-xl overflow-hidden relative p-8 text-center">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/20 rounded-full blur-3xl" />
                  <div className={'text-8xl font-bold bg-gradient-to-r ' + getScoreGradient(result.overall_score) + ' bg-clip-text text-transparent'}>
                    {result.overall_score}
                  </div>
                  <p className="text-gray-300 mt-3 text-lg">{result.summary}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Occasion Fit', score: result.occasion_fit, icon: Target },
                    { label: 'Color Harmony', score: result.color_harmony, icon: Palette },
                    { label: 'Fit & Proportion', score: result.fit_proportion, icon: Shirt },
                    { label: 'Style Coherence', score: result.style_coherence, icon: Sparkles },
                  ].map((item) => (
                    <div key={item.label} className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <item.icon className="w-4 h-4 text-pink-400" />
                        <span className="text-sm text-gray-400">{item.label}</span>
                      </div>
                      <div className={'text-2xl font-bold ' + getScoreColor(item.score)}>{item.score}/10</div>
                      <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className={'h-full ' + getProgressColor(item.score)} style={{ width: item.score * 10 + '%' }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white/[0.03] border border-white/10 rounded-xl">
                  <div className="px-6 py-4 border-b border-white/5">
                    <h3 className="text-white text-lg flex items-center gap-2"><Shirt className="w-5 h-5 text-pink-400" /> Items Detected</h3>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap gap-2">
                      {result.items_detected.map((item, i) => (
                        <span key={i} className="bg-gradient-to-r from-pink-500/20 to-orange-500/20 text-white px-3 py-1 rounded-full text-sm">{item}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">Top Compliment</span>
                    </div>
                    <p className="text-gray-300 text-sm">{result.top_compliment}</p>
                  </div>
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-5 h-5 text-amber-400" />
                      <span className="text-amber-400 font-medium">Top Improvement</span>
                    </div>
                    <p className="text-gray-300 text-sm">{result.top_improvement}</p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-amber-500/5 to-orange-500/5 border border-white/10 rounded-xl">
                  <div className="px-6 py-4 border-b border-white/5">
                    <h3 className="text-white text-lg flex items-center gap-2"><Star className="w-5 h-5 text-amber-400 fill-amber-400" /> Quick Tips</h3>
                  </div>
                  <div className="p-6">
                    <ul className="space-y-3">
                      {result.quick_tips.map((tip, i) => (
                        <li key={i} className="text-gray-300 text-sm flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-500/20 to-orange-500/20 flex items-center justify-center text-xs text-pink-400 shrink-0">{i + 1}</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white/[0.03] border border-white/10 rounded-xl flex items-center justify-center min-h-[400px]">
                <div className="text-center text-gray-500">
                  <div className="relative w-24 h-24 mx-auto mb-6">
                    <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 to-orange-500/20 rounded-full blur-xl" />
                    <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-pink-500/10 to-orange-500/10 flex items-center justify-center">
                      <Sparkles className="w-10 h-10 text-pink-400/50" />
                    </div>
                  </div>
                  <p className="text-lg text-gray-400">Upload an outfit to get started</p>
                  <p className="text-sm mt-1 text-gray-600">Your AI stylist is ready to help</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="relative border-t border-white/5 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between text-gray-600 text-sm">
          <p>flaunt.fit — AI Fashion Stylist</p>
          <p>Built with ❤️</p>
        </div>
      </footer>
    </div>
  )
}
