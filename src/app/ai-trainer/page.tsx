'use client';

import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  Save, 
  Sliders, 
  BrainCircuit, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck,
  FileCode,
  SlidersHorizontal
} from 'lucide-react';

export default function AiTrainerPage() {
  const [model] = useState('gpt-4o');
  const [name, setName] = useState('Komal Fatima');
  const [role, setRole] = useState('Meta Ads Strategist & Lead Acquisition Specialist');
  const [experience, setExperience] = useState('7+ years scaling high-ticket trade services, clinics & e-commerce with Meta ad funnels');
  const [offers, setOffers] = useState('High-Ticket Client Acquisition, Daily Lead Instant-Call Retargeting, Custom Audit Loom Videos');
  const [tone, setTone] = useState('Professional, Confident, Data-Driven, Results-Oriented');
  const [caseStudies, setCaseStudies] = useState('Scaled a Sydney Roofing client to 4.2x ROAS generating $420k revenue in 90 days.');
  const [objections, setObjections] = useState('For "Too expensive": We guarantee minimum 3x ROI on ad spend. For "Already have an agency": Offer a 3-minute free Loom audit to highlight missed lead retargeting opportunities.');
  const [customKnowledge, setCustomKnowledge] = useState('I specialize in high-ticket Meta Ads client acquisition for Home Renovation, Auto Services, Restaurants, Medical Clinics, and Coaches in USA and Australia. Always highlight quick wins and 3-minute Loom video audits.');

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Live Test Sandbox
  const [testCompany, setTestCompany] = useState('Apex Roofing Sydney');
  const [testNiche, setTestNiche] = useState('HOME_RENOVATION');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    fetchPersona();
  }, []);

  async function fetchPersona() {
    try {
      const res = await fetch('/api/ai/persona');
      const data = await res.json();
      if (data.success && data.data) {
        const p = data.data;
        if (p.name) setName(p.name);
        if (p.role) setRole(p.role);
        if (p.experience) setExperience(p.experience);
        if (p.offers) setOffers(p.offers);
        if (p.tone) setTone(p.tone);
        if (p.caseStudies) setCaseStudies(p.caseStudies);
        if (p.objections) setObjections(p.objections);
        if (p.customKnowledge) setCustomKnowledge(p.customKnowledge);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function handleSavePersona(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/ai/persona', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          role,
          experience,
          offers,
          tone,
          caseStudies,
          objections,
          customKnowledge,
          selectedModel: model,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  async function handleTestGpt4o() {
    setTesting(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: testCompany,
          contactName: 'Business Owner',
          niche: testNiche,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTestResult(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-gold-400 font-bold text-xs uppercase tracking-wider mb-1">
            <BrainCircuit className="w-4 h-4" />
            <span>AI Knowledge & Training Studio</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">GPT-4o Persona & Master Prompt Training</h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure your AI persona background, master prompt instructions, offer details, and objection handling rules
          </p>
        </div>

        {savedSuccess && (
          <div className="px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>GPT-4o Persona Trained & Saved</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Training Form (8 Cols) */}
        <form onSubmit={handleSavePersona} className="lg:col-span-8 space-y-6">
          {/* Active Model Indicator */}
          <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gold-500/10 text-gold-400 border border-gold-500/20">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Flagship Model Locked</h4>
                <p className="text-[11px] text-slate-400">OpenAI GPT-4o automatically selected for persona intelligence</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/30">
              GPT-4o Active
            </span>
          </div>

          {/* 📝 Detailed Master Prompt Section */}
          <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCode className="w-4 h-4 text-gold-400" />
              <span>Master System Prompt & Detailed Instructions</span>
            </h3>

            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Detailed Master Prompt (Add complete background info, strategy rules, and custom persona details):
              </label>
              <textarea
                value={customKnowledge}
                onChange={(e) => setCustomKnowledge(e.target.value)}
                rows={5}
                placeholder="Enter detailed background info about yourself, target markets, Meta Ads strategy, and exact tone instructions..."
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200 leading-relaxed font-sans"
              />
            </div>
          </div>

          {/* Core Persona Profile */}
          <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Bot className="w-4 h-4 text-gold-400" />
              <span>Persona Profile & Identity</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Strategist Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Professional Role / Title</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Years of Experience & Core Specialization</label>
              <textarea
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                rows={2}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>
          </div>

          {/* Offers & Tone */}
          <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-gold-400" />
              <span>Agency Offers & Tone of Voice</span>
            </h3>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Core Agency Offerings & Packages</label>
              <textarea
                value={offers}
                onChange={(e) => setOffers(e.target.value)}
                rows={2}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Tone of Voice Style</label>
              <input
                type="text"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>
          </div>

          {/* Case Studies & Objection Handling */}
          <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-gold-400" />
              <span>Social Proof & Objection Rules</span>
            </h3>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Case Studies & Verified Results (Social Proof)</label>
              <textarea
                value={caseStudies}
                onChange={(e) => setCaseStudies(e.target.value)}
                rows={2}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Objection Handling Guidelines</label>
              <textarea
                value={objections}
                onChange={(e) => setObjections(e.target.value)}
                rows={3}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-lg bg-gradient-to-r from-gold-500 to-amber-500 text-navy-900 font-bold text-xs shadow-lg shadow-gold-500/20 hover:opacity-95 transition flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Train & Save GPT-4o Master Persona</span>
          </button>
        </form>

        {/* Live Test Sandbox Side Panel (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-5 space-y-4 text-xs">
            <div className="flex items-center gap-2 text-gold-400 font-bold">
              <Sparkles className="w-4 h-4" />
              <span>GPT-4o Sandbox Test</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Test Business Name</label>
                <input
                  type="text"
                  value={testCompany}
                  onChange={(e) => setTestCompany(e.target.value)}
                  className="w-full bg-navy-900 border border-slate-700 rounded-lg p-2.5 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Test Niche</label>
                <select
                  value={testNiche}
                  onChange={(e) => setTestNiche(e.target.value)}
                  className="w-full bg-navy-900 border border-slate-700 rounded-lg p-2.5 text-slate-200"
                >
                  <option value="HOME_RENOVATION">Home Renovation (Roofing / Trade)</option>
                  <option value="AUTO_SERVICE">Auto Services & Dealerships</option>
                  <option value="RESTAURANT">Restaurants & Dining</option>
                  <option value="MEDICAL_CLINIC">Medical Clinics</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleTestGpt4o}
                disabled={testing}
                className="w-full py-2.5 rounded-lg bg-navy-700 hover:bg-navy-600 text-slate-100 font-bold border border-slate-600 flex items-center justify-center gap-2 transition"
              >
                {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4 text-gold-400" />}
                <span>Test GPT-4o Master Output</span>
              </button>
            </div>

            {testResult && (
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="p-3 bg-navy-900 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-gold-400 font-bold text-[10px]">WhatsApp Output ({model}):</span>
                  <p className="text-slate-200 leading-relaxed text-[11px] font-sans">{testResult.whatsapp}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
