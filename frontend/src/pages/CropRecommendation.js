import React, { useState } from 'react';
import { apiClient } from '../context/AuthContext';
import { Sprout, Loader2, Leaf, Thermometer, Droplets, CloudRain, FlaskConical, MapPin, Sparkles } from 'lucide-react';

export default function CropRecommendation() {
  const [form, setForm] = useState({ soil_type: 'loamy', temperature: '', humidity: '', rainfall: '', ph: '', state: '' });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const soilTypes = ['Clay', 'Sandy', 'Loamy', 'Black', 'Red', 'Alluvial'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResults(null);
    try {
      const { data } = await apiClient.post('/api/recommendations/crop', {
        ...form,
        temperature: parseFloat(form.temperature),
        humidity: parseFloat(form.humidity),
        rainfall: parseFloat(form.rainfall),
        ph: parseFloat(form.ph),
      });
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-12 px-6 md:px-12" data-testid="crop-recommendation-page">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 mb-4">
            <Sprout className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-600 tracking-[0.15em] uppercase">Crop Intelligence</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2624]">Crop Recommendation</h1>
          <p className="mt-2 text-[#5C6B68] font-medium">Enter your soil and climate details for AI-powered crop suggestions.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Input Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-border p-6 space-y-5" data-testid="crop-form">
              <div>
                <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">Soil Type</label>
                <div className="relative">
                  <Leaf className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6B68]" />
                  <select value={form.soil_type} onChange={e => setForm(p => ({ ...p, soil_type: e.target.value }))}
                    data-testid="crop-soil-select"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-white text-sm font-medium text-[#1B2624] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none">
                    {soilTypes.map(s => <option key={s} value={s.toLowerCase()}>{s}</option>)}
                  </select>
                </div>
              </div>

              {[
                { key: 'temperature', label: 'Temperature (°C)', icon: Thermometer, placeholder: 'e.g. 28' },
                { key: 'humidity', label: 'Humidity (%)', icon: Droplets, placeholder: 'e.g. 70' },
                { key: 'rainfall', label: 'Rainfall (mm)', icon: CloudRain, placeholder: 'e.g. 150' },
                { key: 'ph', label: 'Soil pH', icon: FlaskConical, placeholder: 'e.g. 6.5' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">{f.label}</label>
                  <div className="relative">
                    <f.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6B68]" />
                    <input type="number" step="any" value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} required
                      data-testid={`crop-${f.key}-input`}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-white text-sm font-medium text-[#1B2624] placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      placeholder={f.placeholder} />
                  </div>
                </div>
              ))}

              <div>
                <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">State (Optional)</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6B68]" />
                  <input type="text" value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))}
                    data-testid="crop-state-input"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-white text-sm font-medium text-[#1B2624] placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    placeholder="e.g. Maharashtra" />
                </div>
              </div>

              <button type="submit" disabled={loading} data-testid="crop-submit-button"
                className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : <><Sparkles className="w-4 h-4" /> Get Recommendations</>}
              </button>
            </form>
          </div>

          {/* Results */}
          <div className="lg:col-span-3" data-testid="crop-results-area">
            {error && (
              <div className="p-4 rounded-2xl bg-danger/10 border border-danger/20 text-danger text-sm font-medium" data-testid="crop-error">{error}</div>
            )}

            {!results && !loading && !error && (
              <div className="bg-white rounded-2xl border border-border p-12 text-center">
                <Sprout className="w-14 h-14 text-primary/20 mx-auto mb-4" />
                <p className="text-[#5C6B68] font-medium">Fill in your farm details to get personalized crop recommendations from our AI engine.</p>
              </div>
            )}

            {loading && (
              <div className="bg-white rounded-2xl border border-border p-12 text-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
                <p className="text-[#5C6B68] font-medium">Analyzing your conditions with AI...</p>
              </div>
            )}

            {results && (
              <div className="space-y-6">
                {/* Rule-based results */}
                {results.rule_based && results.rule_based.length > 0 && (
                  <div className="bg-white rounded-2xl border border-border p-6" data-testid="rule-based-results">
                    <h3 className="font-heading text-lg font-semibold text-[#1B2624] mb-4 flex items-center gap-2">
                      <Sprout className="w-5 h-5 text-primary" /> Rule-Based Suggestions
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {results.rule_based.map((r, i) => (
                        <div key={i} data-testid={`rule-crop-${i}`}
                          className="flex items-center justify-between p-4 rounded-xl bg-background border border-border">
                          <span className="font-heading font-semibold text-[#1B2624]">{r.crop}</span>
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            r.confidence >= 75 ? 'bg-emerald-50 text-emerald-600' :
                            r.confidence >= 50 ? 'bg-amber-50 text-amber-600' :
                            'bg-red-50 text-red-600'
                          }`}>{r.confidence}% match</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI results */}
                {results.ai_recommendation && (
                  <div className="bg-white rounded-2xl border border-border p-6" data-testid="ai-results">
                    <h3 className="font-heading text-lg font-semibold text-[#1B2624] mb-4 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-secondary" /> AI Recommendation
                    </h3>
                    {results.ai_recommendation.raw_advice ? (
                      <div className="prose prose-sm max-w-none text-[#5C6B68]">
                        <p className="whitespace-pre-wrap">{results.ai_recommendation.raw_advice}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {results.ai_recommendation.recommended_crops && (
                          <div>
                            <p className="text-sm font-semibold text-[#1B2624] mb-2">Recommended Crops:</p>
                            <div className="space-y-2">
                              {results.ai_recommendation.recommended_crops.map((c, i) => (
                                <div key={i} className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                                  <div className="flex items-center justify-between">
                                    <span className="font-semibold text-sm text-[#1B2624]">{c.name}</span>
                                    {c.confidence_percent && <span className="text-xs font-bold text-emerald-600">{c.confidence_percent}%</span>}
                                  </div>
                                  {c.reason && <p className="text-xs text-[#5C6B68] mt-1">{c.reason}</p>}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {results.ai_recommendation.farming_tips && (
                          <div>
                            <p className="text-sm font-semibold text-[#1B2624] mb-2">Farming Tips:</p>
                            <ul className="space-y-1">
                              {results.ai_recommendation.farming_tips.map((t, i) => (
                                <li key={i} className="text-sm text-[#5C6B68] flex items-start gap-2">
                                  <span className="text-primary mt-1">•</span>{t}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {results.ai_recommendation.season_advice && (
                          <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-100">
                            <p className="text-sm font-semibold text-[#1B2624] mb-1">Season Advice</p>
                            <p className="text-sm text-[#5C6B68]">{results.ai_recommendation.season_advice}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
