'use client';

import React, { useEffect, useState } from 'react';
import { 
  BarChart3, 
  Download, 
  Database,
  Users
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Lead, Campaign } from '@/lib/types';

export default function AnalyticsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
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
        console.error(err);
      }
    }
    fetchData();
  }, []);

  // Compute live real performance metrics by niche
  const nicheMap: Record<string, { sent: number; replies: number; booked: number }> = {};
  
  leads.forEach(lead => {
    const key = lead.niche ? lead.niche.replace('_', ' ') : 'General';
    if (!nicheMap[key]) nicheMap[key] = { sent: 0, replies: 0, booked: 0 };
    
    if (lead.status === 'CONTACTED' || lead.status === 'REPLIED' || lead.status === 'BOOKED') {
      nicheMap[key].sent += 1;
    }
    if (lead.status === 'REPLIED' || lead.status === 'BOOKED') {
      nicheMap[key].replies += 1;
    }
    if (lead.status === 'BOOKED') {
      nicheMap[key].booked += 1;
    }
  });

  const performanceData = Object.keys(nicheMap).map(niche => ({
    name: niche,
    sent: nicheMap[niche].sent,
    replies: nicheMap[niche].replies,
    booked: nicheMap[niche].booked,
  }));

  // Channel metrics (WhatsApp Only)
  const channelData = [
    { name: 'WhatsApp Direct', value: 100, color: '#10B981' },
  ];

  function exportReportCSV() {
    const headers = 'Niche,Sent,Replies,Booked Calls\n';
    const rows = performanceData.map(d => `"${d.name}",${d.sent},${d.replies},${d.booked}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `komal_fatima_real_outreach_report_${Date.now()}.csv`;
    a.click();
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Live Analytics & Performance Reports</h1>
          <p className="text-xs text-slate-400 mt-1">
            Calculated dynamically from real lead and campaign records in your Firestore database
          </p>
        </div>

        <button
          onClick={exportReportCSV}
          disabled={performanceData.length === 0}
          className="px-4 py-2 rounded-lg bg-gold-500 disabled:opacity-50 hover:bg-gold-400 text-navy-900 font-bold text-xs flex items-center gap-2 shadow-lg shadow-gold-500/10 transition"
        >
          <Download className="w-4 h-4" />
          <span>Export Live CSV Report</span>
        </button>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Niche Performance Bar Chart */}
        <div className="lg:col-span-2 bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Live Lead Conversion by Niche</h3>
          {performanceData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-2 text-slate-400">
              <Database className="w-8 h-8 text-gold-400" />
              <p className="text-xs font-medium text-slate-300">No lead data recorded yet in database.</p>
              <p className="text-[11px] text-slate-500">Import CSV or run Apify scraper to generate live analytics charts.</p>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData}>
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0A192F', borderColor: '#1E293B', borderRadius: '8px', color: '#FFF' }} />
                  <Bar dataKey="sent" fill="#1E293B" radius={[4, 4, 0, 0]} name="Contacted" />
                  <Bar dataKey="replies" fill="#D4AF37" radius={[4, 4, 0, 0]} name="Replies" />
                  <Bar dataKey="booked" fill="#10B981" radius={[4, 4, 0, 0]} name="Audit Booked" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Channel Share Pie Chart */}
        <div className="bg-navy-800/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Channel Usage Breakdown</h3>
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={channelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {channelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0A192F', borderColor: '#1E293B', borderRadius: '8px', color: '#FFF' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 text-xs border-t border-slate-800 pt-3">
            {channelData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-300 font-medium">{item.name}</span>
                </div>
                <span className="font-mono text-slate-400 font-bold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
