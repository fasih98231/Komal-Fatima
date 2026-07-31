'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Send, 
  Plus, 
  Play, 
  Pause, 
  CheckCircle, 
  Clock, 
  Globe2, 
  ArrowUpRight,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  StopCircle
} from 'lucide-react';
import { Campaign } from '@/lib/types';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  async function fetchCampaigns() {
    try {
      const res = await fetch('/api/campaigns');
      const data = await res.json();
      if (data.success) setCampaigns(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleCampaignStatus(camp: Campaign) {
    const newStatus = camp.status === 'RUNNING' ? 'PAUSED' : 'RUNNING';
    try {
      await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...camp,
          status: newStatus,
        }),
      });
      fetchCampaigns();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Outreach Campaigns Command</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage WhatsApp cold outreach campaigns targeting USA and Australia
          </p>
        </div>

        <Link
          href="/campaigns/new"
          className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-amber-500 hover:from-gold-400 hover:to-amber-400 text-navy-900 text-xs font-bold flex items-center gap-2 shadow-lg shadow-gold-500/10 transition"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Build New Campaign</span>
        </Link>
      </div>

      {/* Campaign Cards List */}
      <div className="grid grid-cols-1 gap-6">
        {campaigns.map((camp) => {
          const progressPercent = Math.round((camp.stats.sentCount / (camp.stats.totalLeads || 1)) * 100);
          const replyRate = camp.stats.sentCount > 0 ? Math.round((camp.stats.replyCount / camp.stats.sentCount) * 100) : 0;
          const isRunning = camp.status === 'RUNNING';

          return (
            <div key={camp.id} className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-6 shadow-xl hover:border-slate-700/80 transition">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-gold-500/10 text-gold-400 border border-gold-500/20">
                      {camp.targetCountry === 'USA' ? '🇺🇸 USA Market' : '🇦🇺 Australia Market'}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-800 text-slate-300">
                      {camp.targetNiche.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{camp.title}</h3>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    isRunning 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 animate-pulse'
                      : camp.status === 'COMPLETED'
                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  }`}>
                    {camp.status}
                  </span>

                  {/* 🛑 Stop / Pause Campaign Control Button */}
                  <button
                    onClick={() => handleToggleCampaignStatus(camp)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                      isRunning
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-rose-400" />
                        <span>Stop / Pause Campaign</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-emerald-400" />
                        <span>Start Campaign</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-300 font-mono">
                  <span>Outreach Progress: {camp.stats.sentCount} / {camp.stats.totalLeads} Delivered</span>
                  <span className="text-gold-400 font-bold">{progressPercent}%</span>
                </div>
                <div className="h-2.5 w-full bg-navy-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div 
                    className="h-full bg-gradient-to-r from-gold-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Grid Statistics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-b border-slate-800/80 py-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Channel</span>
                  <strong className="text-slate-200 font-semibold">{camp.channel}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Safety Delay Range</span>
                  <strong className="text-emerald-400 font-semibold">{camp.minDelaySeconds}s - {camp.maxDelaySeconds}s</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Daily Limit</span>
                  <strong className="text-slate-200 font-semibold">{camp.dailyLimit} msgs/day</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Response Rate</span>
                  <strong className="text-gold-400 font-bold">{replyRate}% ({camp.stats.replyCount} replies)</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
