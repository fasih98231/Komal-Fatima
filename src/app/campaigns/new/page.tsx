'use client';

import React, { useState } from 'react';
import { 
  Send, 
  Sparkles, 
  ShieldCheck, 
  Globe2, 
  Check, 
  Clock, 
  MessageSquare, 
  Loader2
} from 'lucide-react';
import { NicheType, CountryType } from '@/lib/types';
import { useRouter } from 'next/navigation';

export default function CampaignWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState('USA High-Ticket Trade Services Meta Blitz');
  const [niche, setNiche] = useState<NicheType>('HOME_RENOVATION');
  const [country, setCountry] = useState<CountryType>('USA');
  const [channel, setChannel] = useState<'WHATSAPP'>('WHATSAPP');

  // Anti-Ban & Rate Limit settings
  const [dailyLimit, setDailyLimit] = useState(50);
  const [minDelay, setMinDelay] = useState(45);
  const [maxDelay, setMaxDelay] = useState(120);

  // Custom AI Pitch
  const [customPitch, setCustomPitch] = useState('');

  async function handleLaunchCampaign() {
    setLoading(true);
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          targetNiche: niche,
          targetCountry: country,
          channel,
          dailyLimit,
          minDelaySeconds: minDelay,
          maxDelaySeconds: maxDelay,
          customPitch,
        }),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/');
      }
    } catch (e) {
      console.error('Campaign creation error', e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Wizard Header */}
      <div className="p-6 bg-navy-800/60 border border-slate-800 rounded-xl flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Campaign Builder Wizard</h1>
          <p className="text-xs text-slate-400 mt-1">Configure anti-ban rate limiting & AI personalized messaging for Komal Fatima's strategy</p>
        </div>
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                step === s
                  ? 'bg-gold-500 text-navy-900 shadow-md shadow-gold-500/20'
                  : step > s
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-navy-900 text-slate-500 border border-slate-800'
              }`}
            >
              {step > s ? <Check className="w-4 h-4" /> : s}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Market & Channel Selection */}
      {step === 1 && (
        <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-6">
          <h3 className="text-sm font-bold text-gold-400 uppercase tracking-wider">Step 1: Market & Outreach Channel</h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Campaign Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Target Niche</label>
                <select
                  value={niche}
                  onChange={(e) => setNiche(e.target.value as NicheType)}
                  className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
                >
                  <option value="HOME_RENOVATION">1. Home Renovation & Trade Services (Roofing, HVAC, Plumbing)</option>
                  <option value="AUTO_SERVICE">2. Auto Services & Dealerships (Car detailing, Repair workshops)</option>
                  <option value="RESTAURANT">3. Restaurants & High Daily Sales Dining</option>
                  <option value="MEDICAL_CLINIC">4. Hospitals & Medical Clinics (Private treatment)</option>
                  <option value="COACH">5. Business & Trading Coaches</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Target Market Country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value as CountryType)}
                  className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
                >
                  <option value="USA">🇺🇸 United States (USA)</option>
                  <option value="AUSTRALIA">🇦🇺 Australia</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-2">Outreach Channel</label>
              <div className="p-4 rounded-xl bg-gold-500/10 border border-gold-500/20 text-gold-400 font-bold inline-flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-gold-400" />
                <span>WhatsApp Direct Outreach Only</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={() => setStep(2)}
              className="px-6 py-2.5 rounded-lg bg-gold-500 text-navy-900 font-bold text-xs hover:bg-gold-400 transition"
            >
              Continue to Anti-Ban Controls →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Rate Limiting & Safety Controls */}
      {step === 2 && (
        <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm uppercase tracking-wider">
            <ShieldCheck className="w-5 h-5" />
            <span>Step 2: WhatsApp & Email Anti-Ban Protection</span>
          </div>

          <div className="space-y-5 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Daily Sending Limit per Channel</label>
              <input
                type="number"
                value={dailyLimit}
                onChange={(e) => setDailyLimit(Number(e.target.value))}
                min={10}
                max={200}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
              <p className="text-[11px] text-slate-400 mt-1">Recommended: 40-60 messages/day for new WhatsApp numbers.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Min Delay (Seconds)</label>
                <input
                  type="number"
                  value={minDelay}
                  onChange={(e) => setMinDelay(Number(e.target.value))}
                  min={30}
                  className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Max Delay (Seconds)</label>
                <input
                  type="number"
                  value={maxDelay}
                  onChange={(e) => setMaxDelay(Number(e.target.value))}
                  min={60}
                  className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
                />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-navy-900/80 border border-slate-700/60 space-y-2">
              <div className="flex items-center gap-2 text-gold-400 font-semibold">
                <Clock className="w-4 h-4" />
                <span>Human Simulation Active</span>
              </div>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                Messages will be randomly delayed between {minDelay} and {maxDelay} seconds to simulate real human typing behavior and bypass spam filters.
              </p>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <button
              onClick={() => setStep(1)}
              className="px-5 py-2 rounded-lg bg-navy-900 text-slate-400 text-xs hover:text-white"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-6 py-2.5 rounded-lg bg-gold-500 text-navy-900 font-bold text-xs hover:bg-gold-400 transition"
            >
              Review & Launch Campaign →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Launch Confirmation */}
      {step === 3 && (
        <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-6">
          <h3 className="text-sm font-bold text-gold-400 uppercase tracking-wider">Step 3: Review & Activate</h3>

          <div className="p-4 rounded-lg bg-navy-900 border border-slate-800 space-y-3 text-xs">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Campaign Title:</span>
              <strong className="text-white">{title}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Target Niche & Market:</span>
              <strong className="text-gold-400">{niche.replace('_', ' ')} • {country}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Selected Channels:</span>
              <strong className="text-emerald-400">{channel}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Safety Interval:</span>
              <strong>{minDelay}s - {maxDelay}s per message</strong>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <button
              onClick={() => setStep(2)}
              className="px-5 py-2 rounded-lg bg-navy-900 text-slate-400 text-xs hover:text-white"
            >
              ← Back
            </button>
            <button
              onClick={handleLaunchCampaign}
              disabled={loading}
              className="px-8 py-3 rounded-lg bg-gradient-to-r from-gold-500 to-amber-500 text-navy-900 font-bold text-xs shadow-lg shadow-gold-500/20 hover:opacity-95 transition flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Launch Campaign Live</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
