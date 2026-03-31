import React, { useState, useRef } from 'react';
import { apiClient } from '../context/AuthContext';
import { Camera, Upload, Loader2, AlertTriangle, CheckCircle, Shield, Leaf, Bug, Pill, Sparkles, X, ImageIcon } from 'lucide-react';

export default function DiseaseDetection() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please upload an image file'); return; }
    if (file.size > 10 * 1024 * 1024) { setError('Image must be under 10MB'); return; }
    setError('');
    setResult(null);
    setPreview(URL.createObjectURL(file));

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      setImage({ base64, type: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleDetect = async () => {
    if (!image) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await apiClient.post('/api/disease/detect', {
        image_base64: image.base64,
        content_type: image.type,
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Detection failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
    setError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const severityColor = (sev) => {
    if (!sev || sev === 'None') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (sev === 'Mild') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (sev === 'Moderate') return 'bg-orange-50 text-orange-700 border-orange-200';
    return 'bg-red-50 text-red-700 border-red-200';
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-12 px-6 md:px-12" data-testid="disease-detection-page">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-100 mb-4">
            <Bug className="w-4 h-4 text-rose-600" />
            <span className="text-xs font-semibold text-rose-600 tracking-[0.15em] uppercase">Disease Detection</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2624]">Crop Disease Scanner</h1>
          <p className="mt-2 text-[#5C6B68] font-medium">Upload a photo of your crop leaf — our AI will diagnose diseases and suggest treatments instantly.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload Area */}
            <div className="bg-white rounded-2xl border border-border p-6" data-testid="upload-section">
              {!preview ? (
                <label className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-primary/40 hover:bg-primary/[0.02] transition-all group" data-testid="upload-dropzone">
                  <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                    <Camera className="w-8 h-8 text-primary/40 group-hover:text-primary/60 transition-colors" />
                  </div>
                  <p className="font-heading font-semibold text-sm text-[#1B2624] mb-1">Upload Crop Image</p>
                  <p className="text-xs text-[#5C6B68]">Click to browse or drag & drop</p>
                  <p className="text-[10px] text-[#5C6B68]/60 mt-2">JPG, PNG, WebP up to 10MB</p>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" data-testid="disease-file-input" />
                </label>
              ) : (
                <div className="relative">
                  <img src={preview} alt="Upload" className="w-full h-64 object-cover rounded-xl" data-testid="image-preview" />
                  <button onClick={clearAll} data-testid="clear-image"
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Action Button */}
            <button onClick={handleDetect} disabled={!image || loading} data-testid="detect-button"
              className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all duration-200 disabled:opacity-40 flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing with AI...</> : <><Sparkles className="w-4 h-4" /> Detect Disease</>}
            </button>

            {/* Tips */}
            <div className="bg-amber-50/50 rounded-2xl border border-amber-100 p-5">
              <p className="text-sm font-semibold text-amber-800 mb-2">Tips for best results:</p>
              <ul className="space-y-1.5 text-xs text-amber-700">
                <li className="flex items-start gap-2"><span className="mt-0.5">1.</span> Take a close-up photo of the affected leaf</li>
                <li className="flex items-start gap-2"><span className="mt-0.5">2.</span> Ensure good lighting and sharp focus</li>
                <li className="flex items-start gap-2"><span className="mt-0.5">3.</span> Include both healthy and diseased portions</li>
                <li className="flex items-start gap-2"><span className="mt-0.5">4.</span> Capture front and back of the leaf if possible</li>
              </ul>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3" data-testid="disease-results-area">
            {error && (
              <div className="p-4 rounded-2xl bg-danger/10 border border-danger/20 text-danger text-sm font-medium flex items-center gap-2" data-testid="disease-error">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}

            {!result && !loading && !error && (
              <div className="bg-white rounded-2xl border border-border p-12 text-center h-full flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/5 flex items-center justify-center mb-6">
                  <ImageIcon className="w-10 h-10 text-primary/20" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#1B2624] mb-2">AI-Powered Diagnosis</h3>
                <p className="text-sm text-[#5C6B68] max-w-sm">Upload a photo of a diseased or healthy crop leaf. Our AI analyzes visual patterns to identify diseases, pests, and nutrient deficiencies.</p>
              </div>
            )}

            {loading && (
              <div className="bg-white rounded-2xl border border-border p-12 text-center">
                <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                <h3 className="font-heading text-lg font-semibold text-[#1B2624] mb-2">Analyzing your crop...</h3>
                <p className="text-sm text-[#5C6B68]">Our AI is examining the image for diseases, pests, and nutrient issues.</p>
              </div>
            )}

            {result && !result.error && (
              <div className="space-y-4" data-testid="disease-results">
                {/* Main Diagnosis */}
                <div className="bg-white rounded-2xl border border-border p-6" data-testid="diagnosis-card">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="font-heading text-xl font-bold text-[#1B2624]">{result.disease_name || 'Analysis Complete'}</h3>
                      {result.description && <p className="text-sm text-[#5C6B68] mt-1">{result.description}</p>}
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {result.confidence && (
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary">{result.confidence}</span>
                      )}
                      {result.severity && (
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${severityColor(result.severity)}`}>{result.severity}</span>
                      )}
                    </div>
                  </div>

                  {/* Symptoms */}
                  {result.symptoms && result.symptoms.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-[#1B2624] mb-2 flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-amber-500" /> Symptoms</p>
                      <div className="flex flex-wrap gap-2">
                        {result.symptoms.map((s, i) => (
                          <span key={i} className="text-xs font-medium px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Causes */}
                  {result.causes && result.causes.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-[#1B2624] mb-2 flex items-center gap-1.5"><Bug className="w-4 h-4 text-rose-500" /> Causes</p>
                      <ul className="space-y-1">
                        {result.causes.map((c, i) => (
                          <li key={i} className="text-sm text-[#5C6B68] flex items-start gap-2"><span className="text-rose-400 mt-1">-</span>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Treatment */}
                {result.treatment && result.treatment.length > 0 && (
                  <div className="bg-white rounded-2xl border border-border p-6" data-testid="treatment-card">
                    <h4 className="font-heading text-base font-semibold text-[#1B2624] mb-3 flex items-center gap-2">
                      <Pill className="w-4.5 h-4.5 text-blue-500" /> Treatment Plan
                    </h4>
                    <div className="space-y-2">
                      {result.treatment.map((t, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/50 border border-blue-100">
                          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center mt-0.5">{i+1}</span>
                          <p className="text-sm text-[#1B2624]">{t}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Prevention & Organic */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {result.prevention && result.prevention.length > 0 && (
                    <div className="bg-white rounded-2xl border border-border p-5" data-testid="prevention-card">
                      <h4 className="font-heading text-sm font-semibold text-[#1B2624] mb-3 flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-primary" /> Prevention
                      </h4>
                      <ul className="space-y-1.5">
                        {result.prevention.map((p, i) => (
                          <li key={i} className="text-xs text-[#5C6B68] flex items-start gap-2"><span className="text-primary mt-0.5">-</span>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {result.organic_remedies && result.organic_remedies.length > 0 && (
                    <div className="bg-white rounded-2xl border border-border p-5" data-testid="organic-card">
                      <h4 className="font-heading text-sm font-semibold text-[#1B2624] mb-3 flex items-center gap-1.5">
                        <Leaf className="w-4 h-4 text-success" /> Organic Remedies
                      </h4>
                      <ul className="space-y-1.5">
                        {result.organic_remedies.map((r, i) => (
                          <li key={i} className="text-xs text-[#5C6B68] flex items-start gap-2"><span className="text-success mt-0.5">-</span>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {result && result.error && (
              <div className="bg-white rounded-2xl border border-border p-8 text-center" data-testid="disease-invalid">
                <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                <p className="text-sm text-[#5C6B68]">{result.error}</p>
              </div>
            )}

            {result && result.raw_analysis && (
              <div className="bg-white rounded-2xl border border-border p-6" data-testid="raw-analysis">
                <h3 className="font-heading text-lg font-semibold text-[#1B2624] mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-secondary" /> AI Analysis
                </h3>
                <p className="text-sm text-[#5C6B68] whitespace-pre-wrap leading-relaxed">{result.raw_analysis}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
