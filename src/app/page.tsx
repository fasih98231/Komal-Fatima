'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Users, 
  Send, 
  MessageSquare, 
  CheckCircle, 
  ArrowUpRight, 
  Plus, 
  Search,
  Database,
  BarChart3,
  Zap,
  Flame
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Lead, Campaign } from '@/lib/types';

const MOTIVATIONAL_QUOTES = [
  "\"The only limit to our realization of tomorrow is our doubts of today.\" — Scale those ads, Komal!",
  "\"Focus on high-ticket trades & clinics. One solid contract makes the entire month.\" — Strategic Focus",
  "\"Polite, psychologically triggered DMs get replies. Autopilot funnels build leverage.\" — Copywriting Secret",
  "\"Australia & USA niches are waiting for conversion scaling. Drive massive value first.\" — Market Wisdom",
  "\"Loom video audits break client objections before they even talk pricing.\" — Sales Hack"
];

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [quote, setQuote] = useState('');

  useEffect(() => {
    // Choose a random quote for today
    setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);

    async function fetchData() {
      try {
        const [leadsRes, campRes] = await Promise.all([
          fetch('/api/leads'),
          fetch('/api/campaigns'),
        ]);
        const leadsData = await leadsRes.json();
        const campData = await campRes.json();

        if (leadsData.success) setLeads(leadsData.data);
        if (campData.success) setCampaigns(campData.data);
      } catch (err) {
        console.error('Failed to load real dashboard statistics', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const totalLeads = leads.length;
  const contactedLeads = leads.filter(l => l.status === 'CONTACTED' || l.status === 'REPLIED' || l.status === 'BOOKED').length;
  const repliedLeads = leads.filter(l => l.status === 'REPLIED' || l.status === 'BOOKED').length;
  const bookedCalls = leads.filter(l => l.status === 'BOOKED').length;
  const replyRate = contactedLeads > 0 ? Math.round((repliedLeads / contactedLeads) * 100) : 0;

  // Process niche performance for Recharts
  const nicheMap: Record<string, { sent: number; replies: number; booked: number }> = {};
  leads.forEach(lead => {
    const key = lead.niche ? lead.niche.replace('_', ' ') : 'General';
    if (!nicheMap[key]) nicheMap[key] = { sent: 0, replies: 0, booked: 0 };
    if (lead.status === 'CONTACTED' || lead.status === 'REPLIED' || lead.status === 'BOOKED') nicheMap[key].sent += 1;
    if (lead.status === 'REPLIED' || lead.status === 'BOOKED') nicheMap[key].replies += 1;
    if (lead.status === 'BOOKED') nicheMap[key].booked += 1;
  });

  const performanceData = Object.entries(nicheMap).map(([name, stats]) => ({
    name,
    Sent: stats.sent,
    Replies: stats.replies,
    Booked: stats.booked,
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-8">
      {/* 🌟 Motivational Quote Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-[#2D2831] to-navy-950 border border-slate-800 p-6 flex items-center justify-between shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -z-10" />
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gold-500/10 text-gold-400 border border-gold-500/20 shrink-0">
            <Flame className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-gold-400">Daily Strategist Motivation</span>
            <p className="text-sm font-semibold text-slate-100 italic mt-0.5 font-mono">{quote || 'Loading today\'s inspiration...'}</p>
          </div>
        </div>
      </div>

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#2D2831] border border-[#69727D]/35 rounded-2xl p-6 shadow-2xl">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight font-sans">
            Outreach Command & Analytics
          </h1>
          <p className="text-xs text-[#FAFAFA] font-medium mt-1">
            Meta Ads Client Acquisition Funnel • USA & Australia
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/leads"
            className="px-4 py-2.5 rounded-xl bg-[#121212]/80 hover:bg-[#121212] text-[#FAFAFA] border border-[#69727D]/50 text-xs font-bold transition flex items-center gap-2 shadow-md"
          >
            <Search className="w-4 h-4 text-[#E3CAF4]" />
            <span>Scrape & Verify Leads</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Leads" value={totalLeads} change="+12% vs last month" icon={Users} color="#A78BFA" />
        <MetricCard title="Reply Rate" value={`${replyRate}%`} change="Consistent performance" icon={MessageSquare} color="#FF00F9" />
        <MetricCard title="Booked Calls" value={bookedCalls} change="High intent leads" icon={CheckCircle} color="#4ADE80" highlight />
        <MetricCard title="Active Funnels" value={campaigns.length} change="Scaling ongoing" icon={Zap} color="#E3CAF4" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3 bg-[#2D2831] border border-[#69727D]/35 rounded-2xl p-6 shadow-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#E3CAF4]" />
              Niche Performance & Conversions
            </h2>
            <span className="text-[11px] text-[#FAFAFA]/70 font-mono">USA & Australia</span>
          </div>

          <div className="h-72 w-full">
            {performanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#69727D" fontSize={10} tickLine={false} />
                  <YAxis stroke="#69727D" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#121212', border: '1px solid #69727D', borderRadius: '8px' }}
                    labelStyle={{ color: '#E3CAF4', fontWeight: 'bold' }}
                  />
                  <Legend verticalAlign="top" height={36} iconSize={10} iconType="circle" />
                  <Bar dataKey="Sent" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Replies" fill="#FF00F9" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Booked" fill="#4ADE80" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">
                Gathering niche data from scraped leads...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Campaigns and Recent Leads Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active Campaigns list */}
        <div className="lg:col-span-2 bg-[#2D2831] border border-[#69727D]/35 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#E3CAF4]" /> 
              Active Campaigns
            </h2>
            <Link href="/campaigns" className="text-xs text-[#E3CAF4] hover:underline flex items-center gap-1 font-bold">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {campaigns.length === 0 ? (
            <div className="p-8 text-center bg-[#121212] rounded-xl border border-[#69727D]/35 space-y-3">
              <Database className="w-8 h-8 text-[#E3CAF4] mx-auto" />
              <p className="text-xs text-[#FAFAFA] font-semibold">No active campaigns in database.</p>
              <Link
                href="/campaigns/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E3CAF4] text-[#121212] font-bold text-xs shadow-md"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Build First Campaign
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.map((camp) => (
                <div key={camp.id} className="p-4 rounded-xl bg-[#121212] border border-[#69727D]/35 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#E3CAF4]/20 text-[#E3CAF4] border border-[#E3CAF4]/40">
                        {camp.targetCountry === 'USA' ? '🇺🇸 USA' : '🇦🇺 Australia'}
                      </span>
                      <h3 className="font-bold text-white text-xs">{camp.title}</h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FF00F9]/20 text-[#FF00F9] border border-[#FF00F9]/40">
                      {camp.status}
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-white mb-1.5 font-mono font-bold">
                      <span>Sent: {camp.stats.sentCount} / {camp.stats.totalLeads || 0}</span>
                      <span>{Math.round((camp.stats.sentCount / (camp.stats.totalLeads || 1)) * 100)}%</span>
                    </div>
                    <div className="h-2 w-full bg-[#0B0B0B] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-[#E3CAF4] to-[#FF00F9] rounded-full"
                        style={{ width: `${(camp.stats.sentCount / (camp.stats.totalLeads || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Priority Qualified Leads */}
        <div className="bg-[#2D2831] border border-[#69727D]/35 rounded-2xl p-6 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Live Leads</h2>
            <Link href="/leads" className="text-xs text-[#E3CAF4] hover:underline font-bold">View Hub</Link>
          </div>

          <div className="space-y-2.5">
            {leads.slice(0, 5).map((lead) => (
              <div key={lead.id} className="p-3 rounded-xl bg-[#121212] border border-[#69727D]/35 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-white">{lead.companyName}</h4>
                  <p className="text-[11px] text-[#FAFAFA] font-medium">{lead.name}</p>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#E3CAF4]/20 text-[#E3CAF4] font-extrabold text-xs border border-[#E3CAF4]/30">
                  {lead.score || 85}/100
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, change, icon: Icon, color, highlight }: any) {
  return (
    <div className={`p-5 rounded-2xl border transition-all ${
      highlight 
        ? 'bg-[#2D2831] border-[#FF00F9]/50 shadow-lg shadow-[#FF00F9]/5' 
        : 'bg-[#2D2831] border-[#69727D]/35'
    }`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#FAFAFA]">{title}</span>
        <div className="p-2 rounded-xl bg-[#121212] border border-[#69727D]/25" style={{ color: color }}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-3xl font-extrabold text-white tracking-tight">{value}</span>
      </div>
      <p className="text-xs font-bold mt-1.5" style={{ color: color }}>{change}</p>
    </div>
  );
}
