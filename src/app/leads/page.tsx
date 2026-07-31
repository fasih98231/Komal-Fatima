'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  Search, 
  Upload, 
  Sparkles, 
  Filter, 
  Loader2,
  X,
  FileSpreadsheet,
  MessageSquare,
  Zap,
  ExternalLink
} from 'lucide-react';
import { Lead, NicheType } from '@/lib/types';
import Papa from 'papaparse';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

export default function LeadHub() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScraperModal, setShowScraperModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [selectedNiche, setSelectedNiche] = useState<string>('ALL');
  const [onlyVerifiedWaAndWeb, setOnlyVerifiedWaAndWeb] = useState<boolean>(true);
  const [outreachLoadingId, setOutreachLoadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchLeads();
  }, []);

  async function fetchLeads() {
    try {
      const res = await fetch('/api/leads');
      const data = await res.json();
      if (data.success) setLeads(data.data);
    } catch (e) {
      console.error('Failed to fetch leads', e);
    } finally {
      setLoading(false);
    }
  }

  async function handleAutomatedOutreach(lead: Lead) {
    if (!lead.website || lead.website === 'N/A') {
      alert('⚠️ Lead must have a valid website URL for automated crawling.');
      return;
    }
    setOutreachLoadingId(lead.id || lead.companyName);

    try {
      // 1. Crawl website
      const apifyRes = await fetch('/api/apify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crawlWebsiteUrl: lead.website }),
      });
      const apifyData = await apifyRes.json();
      const websiteText = apifyData.businessDnaText || '';

      // 2. Generate personalized outreach using Claude 3 Opus
      const aiRes = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: lead.companyName,
          contactName: lead.name,
          niche: lead.niche,
          website: lead.website,
          customContext: websiteText,
        }),
      });
      const aiData = await aiRes.json();

      if (aiData.success && aiData.data?.whatsapp) {
        const pitchMessage = aiData.data.whatsapp;
        const targetPhone = lead.phone.replace(/[^0-9]/g, '');

        // 3. Ask Komal if she wants to send directly or edit
        const sendDirectly = confirm(
          `Outreach Message Generated:\n\n"${pitchMessage}"\n\nDo you want to send this directly via WhatsApp? \n(Click OK to send immediately, click Cancel to review/edit it in the Inbox)`
        );

        if (sendDirectly) {
          // Direct send via Green API
          const sendRes = await fetch('/api/whatsapp/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              phone: targetPhone,
              message: pitchMessage,
            }),
          });
          const sendData = await sendRes.json();

          if (sendData.success) {
            // Update status in Firestore
            if (lead.id) {
              try {
                const leadRef = doc(db, 'leads', lead.id);
                await updateDoc(leadRef, { status: 'CONTACTED' });
              } catch (fsErr) {
                console.error('Failed to update lead status in Firestore:', fsErr);
              }
            }
            alert('🚀 Outreach message successfully sent via WhatsApp!');
            fetchLeads(); // Refresh leads table status
          } else {
            alert('Failed to send message: ' + (sendData.error || 'Unknown API error'));
          }
        } else {
          // Redirect to inbox for review & edit
          const redirectUrl = `/whatsapp?phone=${encodeURIComponent(targetPhone)}&msg=${encodeURIComponent(pitchMessage)}`;
          router.push(redirectUrl);
        }
      } else {
        alert('Failed to generate outreach message.');
      }
    } catch (e) {
      console.error('Outreach generation error:', e);
      alert('Error running outreach automation: ' + (e as any).message);
    } finally {
      setOutreachLoadingId(null);
    }
  }

  const filteredLeads = leads.filter(l => {
    const matchesNiche = selectedNiche === 'ALL' || l.niche === selectedNiche;
    if (onlyVerifiedWaAndWeb) {
      const hasWeb = Boolean(l.website && l.website !== 'N/A' && l.website.length > 3);
      const hasWa = l.hasWhatsApp !== false;
      return matchesNiche && hasWeb && hasWa;
    }
    return matchesNiche;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#2D2831] border border-[#69727D]/35 rounded-2xl p-6 shadow-2xl">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Lead Hub</h1>
          <p className="text-xs text-[#FAFAFA] mt-1">
            Displaying verified leads with <span className="text-[#FF00F9] font-bold">WhatsApp Active</span> & <span className="text-[#E3CAF4] font-bold">Website Available</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCsvModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#121212] hover:bg-[#2D2831] text-[#FAFAFA] border border-[#69727D]/50 text-xs font-semibold flex items-center gap-2 transition"
          >
            <Upload className="w-3.5 h-3.5 text-[#E3CAF4]" />
            <span>Upload CSV</span>
          </button>
          <button
            onClick={() => setShowScraperModal(true)}
            className="px-4 py-2 rounded-xl bg-[#E3CAF4] hover:bg-[#E3CAF4]/85 text-[#121212] text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#E3CAF4]/20 transition"
          >
            <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Launch Lead Scraper</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#69727D]/30 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-xs font-bold text-[#FAFAFA] mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3 text-[#E3CAF4]" /> Filter:
          </span>
          {['ALL', 'HOME_RENOVATION', 'AUTO_SERVICE', 'RESTAURANT', 'MEDICAL_CLINIC', 'COACH'].map((n) => (
            <button
              key={n}
              onClick={() => setSelectedNiche(n)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedNiche === n
                  ? 'bg-[#E3CAF4]/25 text-[#E3CAF4] border border-[#E3CAF4]/40'
                  : 'bg-[#121212] text-[#FAFAFA] hover:text-white'
              }`}
            >
              {n === 'ALL' ? 'All Niches' : n.replace('_', ' ')}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-[#FAFAFA] cursor-pointer bg-[#2D2831] px-3 py-1.5 rounded-xl border border-[#69727D]/40 shrink-0">
          <input
            type="checkbox"
            checked={onlyVerifiedWaAndWeb}
            onChange={(e) => setOnlyVerifiedWaAndWeb(e.target.checked)}
            className="accent-[#FF00F9] rounded"
          />
          <span className="font-bold text-[#FF00F9]">WhatsApp + Website Available Only</span>
        </label>
      </div>

      {/* Clean Table with Lavender design tokens */}
      <div className="bg-[#2D2831] border border-[#69727D]/35 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#FAFAFA]">
            <thead className="bg-[#121212] text-[#FAFAFA] border-b border-[#69727D]/35 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">Company Name</th>
                <th className="p-4">Niche & Market</th>
                <th className="p-4">Social Profiles</th>
                <th className="p-4">WhatsApp Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#69727D]/25">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#FAFAFA]">
                    No leads found matching current filter. Launch Lead Scraper!
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#121212]/40 transition">
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{lead.companyName}</div>
                      <div className="text-[#FAFAFA]/70 text-[11px] font-medium">{lead.name}</div>
                      {lead.website && (
                        <a href={lead.website} target="_blank" rel="noreferrer" className="text-[11px] text-[#E3CAF4] underline font-mono flex items-center gap-1 mt-0.5">
                          <span>{lead.website}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </td>

                    <td className="p-4 space-y-0.5">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#121212] text-[#E3CAF4] border border-[#69727D]/35">
                        {lead.niche.replace('_', ' ')}
                      </span>
                      <div className="text-[11px] text-[#FAFAFA]/70 font-mono">
                        {lead.country === 'USA' ? '🇺🇸 USA' : '🇦🇺 Australia'}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        {lead.facebook && (lead.facebook.startsWith('http') || lead.facebook.includes('facebook.com')) && (
                          <a href={lead.facebook} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg bg-[#1A7EFB]/20 text-[#1A7EFB] hover:bg-[#1A7EFB] hover:text-white transition" title="Facebook">
                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                          </a>
                        )}
                        {lead.instagram && (lead.instagram.startsWith('http') || lead.instagram.includes('instagram.com')) && (
                          <a href={lead.instagram} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg bg-[#FF00F9]/20 text-[#FF00F9] hover:bg-[#FF00F9] hover:text-white transition" title="Instagram">
                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                          </a>
                        )}
                        {lead.linkedin && (lead.linkedin.startsWith('http') || lead.linkedin.includes('linkedin.com')) && (
                          <a href={lead.linkedin} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg bg-[#E3CAF4]/20 text-[#E3CAF4] hover:bg-[#E3CAF4] hover:text-[#121212] transition" title="LinkedIn">
                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                          </a>
                        )}
                        {!lead.facebook && !lead.instagram && !lead.linkedin && (
                          <span className="text-[#FAFAFA]/50 font-mono text-[11px]">-</span>
                        )}
                      </div>
                    </td>

                    <td className="p-4 font-mono text-[11px] space-y-1">
                      <div className="text-white font-bold">{lead.phone || 'N/A'}</div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF00F9]/15 text-[#FF00F9] border border-[#FF00F9]/30 inline-flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        <span>WhatsApp Verified</span>
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => handleAutomatedOutreach(lead)}
                        disabled={outreachLoadingId === lead.id || outreachLoadingId === lead.companyName}
                        className="px-4 py-2 rounded-xl bg-[#E3CAF4] hover:bg-[#E3CAF4]/85 text-[#121212] font-black text-xs shadow-md shadow-[#E3CAF4]/20 flex items-center gap-1.5 transition disabled:opacity-50"
                      >
                        {outreachLoadingId === lead.id || outreachLoadingId === lead.companyName ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#121212]" />
                        ) : (
                          <Zap className="w-3.5 h-3.5 fill-[#121212] stroke-[#121212]" />
                        )}
                        <span>Send Outreach</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scraper Modal */}
      {showScraperModal && (
        <ScraperModal onClose={() => setShowScraperModal(false)} onRefresh={fetchLeads} />
      )}

      {/* CSV Upload Modal */}
      {showCsvModal && (
        <CsvModal onClose={() => setShowCsvModal(false)} onRefresh={fetchLeads} />
      )}
    </div>
  );
}

function ScraperModal({ onClose, onRefresh }: { onClose: () => void; onRefresh: () => void }) {
  const [location, setLocation] = useState('Dallas, TX, USA');
  const [niche, setNiche] = useState<NicheType>('HOME_RENOVATION');
  const [actorName, setActorName] = useState<'compass/crawler-google-places' | 'apify/google-search-scraper'>('compass/crawler-google-places');
  const [limit, setLimit] = useState(15);
  const [loading, setLoading] = useState(false);

  async function handleScrape(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/apify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location, niche, limit, actorName }),
      });
      const data = await res.json();
      if (data.success) {
        onRefresh();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-[#121212]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#2D2831] border border-[#69727D]/40 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#FAFAFA]/70 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-[#E3CAF4] font-bold">
          <Sparkles className="w-5 h-5" />
          <h3 className="text-lg text-white font-bold">Lead Scraper Studio</h3>
        </div>

        <form onSubmit={handleScrape} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#FAFAFA] font-bold mb-1">Scraper Engine</label>
            <select
              value={actorName}
              onChange={(e) => setActorName(e.target.value as any)}
              className="w-full bg-[#121212] border border-[#69727D]/40 rounded-lg p-2.5 text-white font-bold"
            >
              <option value="compass/crawler-google-places">1. Google Maps Extractor</option>
              <option value="apify/google-search-scraper">2. Google Organic Search Scraper</option>
            </select>
          </div>

          <div>
            <label className="block text-[#FAFAFA] font-bold mb-1">Target Niche</label>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value as NicheType)}
              className="w-full bg-[#121212] border border-[#69727D]/40 rounded-lg p-2.5 text-white"
            >
              <option value="HOME_RENOVATION">Home Renovation & Trade Services (USA/AU)</option>
              <option value="AUTO_SERVICE">Auto Services & Dealerships (USA)</option>
              <option value="RESTAURANT">Restaurants & High Sales Dining (AU)</option>
              <option value="MEDICAL_CLINIC">Hospitals & Medical Clinics (AU/USA)</option>
              <option value="COACH">Coaches & Mentors</option>
            </select>
          </div>

          <div>
            <label className="block text-[#FAFAFA] font-bold mb-1">Target Location / City</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Sydney, Australia or Miami, FL"
              className="w-full bg-[#121212] border border-[#69727D]/40 rounded-lg p-2.5 text-white"
            />
          </div>

          <div>
            <label className="block text-[#FAFAFA] font-bold mb-1">Max Leads to Scrape</label>
            <input
              type="number"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              min={5}
              max={50}
              className="w-full bg-[#121212] border border-[#69727D]/40 rounded-lg p-2.5 text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#E3CAF4] text-[#121212] font-black text-sm flex items-center justify-center gap-2 hover:bg-[#E3CAF4]/85 transition shadow-lg"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#121212]" /> : 'Run Scraper Now'}
          </button>
        </form>
      </div>
    </div>
  );
}

function CsvModal({ onClose, onRefresh }: { onClose: () => void; onRefresh: () => void }) {
  const [file, setFile] = useState<File | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  }

  async function handleUpload() {
    if (!file) return;
    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        for (const item of results.data as any[]) {
          if (item.companyName || item.company) {
            await fetch('/api/leads', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                companyName: item.companyName || item.company,
                name: item.name || 'Owner',
                email: item.email || '',
                phone: item.phone || '',
                website: item.website || '',
                facebook: item.facebook || '',
                instagram: item.instagram || '',
                linkedin: item.linkedin || '',
                niche: item.niche || 'HOME_RENOVATION',
                country: item.country || 'USA',
                source: 'CSV_IMPORT',
              }),
            });
          }
        }
        onRefresh();
        onClose();
      },
    });
  }

  return (
    <div className="fixed inset-0 bg-[#121212]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#2D2831] border border-[#69727D]/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#FAFAFA]/70 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-[#E3CAF4] font-bold">
          <FileSpreadsheet className="w-5 h-5" />
          <h3 className="text-lg text-white font-bold">Import CSV Lead File</h3>
        </div>

        <div className="border-2 border-dashed border-[#69727D]/40 rounded-xl p-6 text-center space-y-3 bg-[#121212]/50">
          <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" id="csv-input" />
          <label htmlFor="csv-input" className="cursor-pointer space-y-2 block">
            <Upload className="w-8 h-8 text-[#E3CAF4] mx-auto" />
            <p className="text-xs text-[#FAFAFA] font-bold">Click to select CSV (Headers: companyName, name, email, phone, website, niche, country)</p>
            {file && <p className="text-xs text-[#FF00F9] font-mono font-bold">{file.name}</p>}
          </label>
        </div>

        <button
          onClick={handleUpload}
          disabled={!file}
          className="w-full py-2.5 rounded-xl bg-[#E3CAF4] disabled:opacity-50 text-[#121212] font-black text-xs"
        >
          Import Leads into Database
        </button>
      </div>
    </div>
  );
}
