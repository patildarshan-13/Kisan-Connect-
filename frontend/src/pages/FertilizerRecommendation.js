import React, { useState } from 'react';
import { apiClient } from '../context/AuthContext';
import { FlaskConical, Loader2, Leaf, Beaker, Sparkles } from 'lucide-react';

export default function FertilizerRecommendation() {
  const [form, setForm] = useState({ crop: '', soil_type: 'loamy', nitrogen: '', phosphorus: '', potassium: '' });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const soilTypes = ['Clay', 'Sandy', 'Loamy', 'Black', 'Red', 'Alluvial'];
  const crops = ['Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Potato', 'Soybean', 'Groundnut', 'Tomato', 'Onion'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResults(null);
    try {
      const { data } = await apiClient.post('/api/recommendations/fertilizer', {
        ...form,
        nitrogen: parseFloat(form.nitrogen),
        phosphorus: parseFloat(form.phosphorus),
        potassium: parseFloat(form.potassium),
      });
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  };

  const nutrientColor = (level) => {
    if (level === 'Low') return 'bg-danger/10 text-danger border-danger/20';
    if (level === 'High') return 'bg-amber-50 text-amber-600 border-amber-100';
    return 'bg-emerald-50 text-emerald-600 border-emerald-100';
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-12 px-6 md:px-12" data-testid="fertilizer-recommendation-page">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-100 mb-4">
            <FlaskConical className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-semibold text-amber-600 tracking-[0.15em] uppercase">Fertilizer Intelligence</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2624]">Fertilizer Recommendation</h1>
          <p className="mt-2 text-[#5C6B68] font-medium">Analyze your soil nutrients and get precise fertilizer guidance.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-border p-6 space-y-5" data-testid="fertilizer-form">
              <div>
                <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">Crop</label>
                <div className="relative">
                  <Leaf className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6B68]" />
                  <select value={form.crop} onChange={e => setForm(p => ({ ...p, crop: e.target.value }))} required
                    data-testid="fertilizer-crop-select"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-white text-sm font-medium text-[#1B2624] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none">
                    <option value="">Select crop</option>
                    {crops.map(c => <option key={c} value={c.toLowerCase()}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">Soil Type</label>
                <div className="relative">
                  <Beaker className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6B68]" />
                  <select value={form.soil_type} onChange={e => setForm(p => ({ ...p, soil_type: e.target.value }))}
                    data-testid="fertilizer-soil-select"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-white text-sm font-medium text-[#1B2624] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none">
                    {soilTypes.map(s => <option key={s} value={s.toLowerCase()}>{s}</option>)}
                  </select>
                </div>
              </div>

              {[
                { key: 'nitrogen', label: 'Nitrogen (kg/ha)', placeholder: 'e.g. 40', color: 'text-emerald-600' },
                { key: 'phosphorus', label: 'Phosphorus (kg/ha)', placeholder: 'e.g. 30', color: 'text-blue-600' },
                { key: 'potassium', label: 'Potassium (kg/ha)', placeholder: 'e.g. 35', color: 'text-amber-600' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-semibold text-[#1B2624] mb-1.5">{f.label}</label>
                  <input type="number" step="any" value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} required
                    data-testid={`fertilizer-${f.key}-input`}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-white text-sm font-medium text-[#1B2624] placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    placeholder={f.placeholder} />
                </div>
              ))}

              <button type="submit" disabled={loading} data-testid="fertilizer-submit-button"
                className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : <><Sparkles className="w-4 h-4" /> Get Fertilizer Plan</>}
              </button>
            </form>
          </div>

          <div className="lg:col-span-3" data-testid="fertilizer-results-area">
            {error && <div className="p-4 rounded-2xl bg-danger/10 border border-danger/20 text-danger text-sm font-medium" data-testid="fertilizer-error">{error}</div>}

            {!results && !loading && !error && (
              <div className="bg-white rounded-2xl border border-border p-12 text-center">
                <FlaskConical className="w-14 h-14 text-primary/20 mx-auto mb-4" />
                <p className="text-[#5C6B68] font-medium">Enter your crop and soil nutrient levels to receive tailored fertilizer recommendations.</p>
              </div>
            )}

            {loading && (
              <div className="bg-white rounded-2xl border border-border p-12 text-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
                <p className="text-[#5C6B68] font-medium">Analyzing soil nutrients with AI...</p>
              </div>
            )}

            {results && (
              <div className="space-y-6">
                {results.rule_based && results.rule_based.length > 0 && (
                  <div className="bg-white rounded-2xl border border-border p-6" data-testid="fertilizer-rule-results">
                    <h3 className="font-heading text-lg font-semibold text-[#1B2624] mb-4 flex items-center gap-2">
                      <FlaskConical className="w-5 h-5 text-primary" /> Nutrient Analysis
                    </h3>
                    <div className="space-y-3">
                      {results.rule_based.map((r, i) => (
                        <div key={i} data-testid={`fertilizer-rule-${i}`}
                          className={`p-4 rounded-xl border ${nutrientColor(r.level)}`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-heading font-semibold text-sm">{r.nutrient}: {r.level} ({r.value} kg/ha)</span>
                          </div>
                          <p className="text-sm font-semibold">{r.fertilizer}</p>
                          <p className="text-xs mt-1 opacity-80">Dosage: {r.dosage}</p>
                          <p className="text-xs opacity-80">Application: {r.application}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {results.ai_recommendation && (
                  <div className="bg-white rounded-2xl border border-border p-6" data-testid="fertilizer-ai-results">
                    <h3 className="font-heading text-lg font-semibold text-[#1B2624] mb-4 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-secondary" /> AI Recommendation
                    </h3>
                    {results.ai_recommendation.raw_advice ? (
                      <p className="text-sm text-[#5C6B68] whitespace-pre-wrap">{results.ai_recommendation.raw_advice}</p>
                    ) : (
                      <div className="space-y-4">
                        {results.ai_recommendation.recommendations && (
                          <div className="space-y-2">
                            {results.ai_recommendation.recommendations.map((r, i) => (
                              <div key={i} className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                                <p className="font-semibold text-sm text-[#1B2624]">{r.fertilizer_name}</p>
                                <p className="text-xs text-[#5C6B68] mt-1">Dosage: {r.dosage}</p>
                                {r.application_method && <p className="text-xs text-[#5C6B68]">Method: {r.application_method}</p>}
                                {r.timing && <p className="text-xs text-[#5C6B68]">Timing: {r.timing}</p>}
                              </div>
                            ))}
                          </div>
                        )}
                        {results.ai_recommendation.soil_health_tips && (
                          <div>
                            <p className="text-sm font-semibold text-[#1B2624] mb-2">Soil Health Tips:</p>
                            <ul className="space-y-1">{results.ai_recommendation.soil_health_tips.map((t, i) => (
                              <li key={i} className="text-sm text-[#5C6B68] flex items-start gap-2"><span className="text-primary mt-1">•</span>{t}</li>
                            ))}</ul>
                          </div>
                        )}
                        {results.ai_recommendation.organic_alternatives && (
                          <div>
                            <p className="text-sm font-semibold text-[#1B2624] mb-2">Organic Alternatives:</p>
                            <ul className="space-y-1">{results.ai_recommendation.organic_alternatives.map((t, i) => (
                              <li key={i} className="text-sm text-[#5C6B68] flex items-start gap-2"><span className="text-success mt-1">•</span>{t}</li>
                            ))}</ul>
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
