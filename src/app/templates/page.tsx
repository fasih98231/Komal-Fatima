'use client';

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Sparkles, 
  Copy, 
  Check, 
  MessageSquare, 
  Loader2,
  Paperclip,
  ImageIcon,
  FileCheck,
  ExternalLink,
  Plus,
  Trash2,
  Edit2,
  Save,
  BookOpen
} from 'lucide-react';
import { NicheType } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';

interface SalesTemplate {
  id?: string;
  title: string;
  niche: NicheType;
  message: string;
  attachmentUrl?: string;
  attachmentName?: string;
}

export default function TemplatesPage() {
  // AI Pitch Generator state
  const [selectedNiche, setSelectedNiche] = useState<NicheType>('HOME_RENOVATION');
  const [companyName, setCompanyName] = useState('Apex Roofing & Remodeling');
  const [contactName, setContactName] = useState('Mark Johnson');
  const [attachmentUrl, setAttachmentUrl] = useState('https://example.com/meta-ads-audit-proposal.pdf');
  const [attachmentName, setAttachmentName] = useState('Meta_Ads_Client_CaseStudy_Audit.pdf');
  const [loading, setLoading] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<any>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Catalog / Templates Library state
  const [dbTemplates, setDbTemplates] = useState<SalesTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<SalesTemplate | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // New template form state
  const [newTitle, setNewTitle] = useState('');
  const [newNiche, setNewNiche] = useState<NicheType>('HOME_RENOVATION');
  const [newMessage, setNewMessage] = useState('');
  const [newAttachUrl, setNewAttachUrl] = useState('');
  const [newAttachName, setNewAttachName] = useState('');

  useEffect(() => {
    fetchTemplatesFromDb();
  }, []);

  async function fetchTemplatesFromDb() {
    setLoadingTemplates(true);
    try {
      const colRef = collection(db, 'templates');
      const snapshot = await getDocs(colRef);
      const items: SalesTemplate[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as SalesTemplate);
      });

      if (items.length === 0) {
        // Seed default templates if database is empty
        const defaults: SalesTemplate[] = [
          {
            title: 'Roofing Loom Pitch AU',
            niche: 'HOME_RENOVATION',
            message: 'Hi {Name}, loved what your team at {Company} is doing in Sydney. I noticed you guys have an awesome reputation but are missing out on retargeting traffic from social ads. I put together a quick 3-minute video showing the exact ad strategy to double lead volume. Let me know if I should drop the link here.',
            attachmentUrl: 'https://example.com/roofing-case-study.pdf',
            attachmentName: 'Roofing_Funnels_CaseStudy_2026.pdf'
          },
          {
            title: 'Private Dental Clinic Offer USA',
            niche: 'MEDICAL_CLINIC',
            message: 'Hey {Name}, saw the private treatment clinics you operate at {Company}. The conversion funnels are great, but there is a simple ad framework targeting high-ticket implant patients that works on auto-pilot. I recorded a short 3-minute screen walk-through showing this if you want me to share it.',
            attachmentUrl: 'https://example.com/implant-funnels.pdf',
            attachmentName: 'HighTicket_Clinic_Funnels.pdf'
          },
          {
            title: 'Fitness Coach Scaler',
            niche: 'COACH',
            message: 'Hey {Name}, really clean content you have at {Company}. We scale fitness mentors using direct Meta lead generation funnels. I filmed a 3-minute video showing how we scaled a similar program by 4.2x ROAS in 90 days. Would love to send it your way.',
            attachmentUrl: 'https://example.com/coach-case-study.pdf',
            attachmentName: 'Coach_Scale_CaseStudy.pdf'
          }
        ];

        for (const item of defaults) {
          const docRef = await addDoc(colRef, item);
          items.push({ id: docRef.id, ...item });
        }
      }
      setDbTemplates(items);
    } catch (e) {
      console.error('Error fetching templates:', e);
    } finally {
      setLoadingTemplates(false);
    }
  }

  async function handleAddTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle || !newMessage) return;

    try {
      const colRef = collection(db, 'templates');
      const itemData: SalesTemplate = {
        title: newTitle,
        niche: newNiche,
        message: newMessage,
        attachmentUrl: newAttachUrl || '',
        attachmentName: newAttachName || ''
      };

      const docRef = await addDoc(colRef, itemData);
      setDbTemplates([...dbTemplates, { id: docRef.id, ...itemData }]);
      
      // Reset form
      setNewTitle('');
      setNewMessage('');
      setNewAttachUrl('');
      setNewAttachName('');
      setShowAddForm(false);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleUpdateTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTemplate || !editingTemplate.id) return;

    try {
      const docRef = doc(db, 'templates', editingTemplate.id);
      await updateDoc(docRef, {
        title: editingTemplate.title,
        niche: editingTemplate.niche,
        message: editingTemplate.message,
        attachmentUrl: editingTemplate.attachmentUrl || '',
        attachmentName: editingTemplate.attachmentName || ''
      });

      setDbTemplates(dbTemplates.map(t => t.id === editingTemplate.id ? editingTemplate : t));
      setEditingTemplate(null);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleDeleteTemplate(id: string) {
    if (!confirm('Are you sure you want to delete this template?')) return;
    try {
      const docRef = doc(db, 'templates', id);
      await deleteDoc(docRef);
      setDbTemplates(dbTemplates.filter(t => t.id !== id));
    } catch (e) {
      console.error(e);
    }
  }

  async function handleGeneratePitch() {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          contactName,
          niche: selectedNiche,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setGeneratedResult(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard(text: string, field: string) {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 p-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Sales Assets Catalog & Message Templates</h1>
        <p className="text-xs text-slate-400 mt-1">
          Store high-ticket sales templates, catalog files, and audit proposals to quickly dispatch personalized pitches.
        </p>
      </div>

      {/* 🟢 SECTION 1: DATABASE TEMPLATE CATALOG */}
      <div className="bg-[#0B101D] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <BookOpen className="w-5 h-5 text-gold-400" />
            <span>Templates & Sales Catalog Assets</span>
          </div>
          <button
            onClick={() => {
              setEditingTemplate(null);
              setShowAddForm(!showAddForm);
            }}
            className="px-3.5 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? 'Close Form' : 'Add Template'}</span>
          </button>
        </div>

        {/* Add / Edit Form */}
        {(showAddForm || editingTemplate) && (
          <form
            onSubmit={editingTemplate ? handleUpdateTemplate : handleAddTemplate}
            className="p-5 rounded-xl bg-navy-900 border border-slate-700/60 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs"
          >
            <div className="md:col-span-2 text-sm font-bold text-white mb-1">
              {editingTemplate ? 'Modify Catalog Asset' : 'Create New Sales Asset'}
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Template Title</label>
              <input
                type="text"
                required
                value={editingTemplate ? editingTemplate.title : newTitle}
                onChange={(e) => editingTemplate 
                  ? setEditingTemplate({ ...editingTemplate, title: e.target.value })
                  : setNewTitle(e.target.value)
                }
                className="w-full bg-navy-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Target Niche</label>
              <select
                value={editingTemplate ? editingTemplate.niche : newNiche}
                onChange={(e) => editingTemplate
                  ? setEditingTemplate({ ...editingTemplate, niche: e.target.value as NicheType })
                  : setNewNiche(e.target.value as NicheType)
                }
                className="w-full bg-navy-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
              >
                <option value="HOME_RENOVATION">Home Renovation & Trade Services</option>
                <option value="AUTO_SERVICE">Auto Services & Detailing</option>
                <option value="RESTAURANT">Restaurants & Dining</option>
                <option value="MEDICAL_CLINIC">Medical Clinics & Practices</option>
                <option value="COACH">Coaches & Consultants</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-300 font-medium mb-1">Message Template (use placeholders like {"{Name}"} and {"{Company}"})</label>
              <textarea
                required
                rows={4}
                value={editingTemplate ? editingTemplate.message : newMessage}
                onChange={(e) => editingTemplate
                  ? setEditingTemplate({ ...editingTemplate, message: e.target.value })
                  : setNewMessage(e.target.value)
                }
                className="w-full bg-navy-950 border border-slate-800 rounded-lg p-3 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Attachment Link URL (Optional)</label>
              <input
                type="text"
                value={editingTemplate ? (editingTemplate.attachmentUrl || '') : newAttachUrl}
                onChange={(e) => editingTemplate
                  ? setEditingTemplate({ ...editingTemplate, attachmentUrl: e.target.value })
                  : setNewAttachUrl(e.target.value)
                }
                placeholder="https://example.com/file.pdf"
                className="w-full bg-navy-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Attachment Label (Optional)</label>
              <input
                type="text"
                value={editingTemplate ? (editingTemplate.attachmentName || '') : newAttachName}
                onChange={(e) => editingTemplate
                  ? setEditingTemplate({ ...editingTemplate, attachmentName: e.target.value })
                  : setNewAttachName(e.target.value)
                }
                placeholder="Proposal_Document.pdf"
                className="w-full bg-navy-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2 justify-end mt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingTemplate(null);
                  setShowAddForm(false);
                }}
                className="px-4 py-2 rounded-lg bg-navy-950 border border-slate-800 text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-bold flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Save Asset</span>
              </button>
            </div>
          </form>
        )}

        {/* Templates Grid List */}
        {loadingTemplates ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-gold-400" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dbTemplates.map((template) => (
              <div 
                key={template.id}
                className="p-5 rounded-xl bg-navy-800/40 border border-slate-800 flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-gold-500/10 text-gold-400 font-bold border border-gold-500/20">
                      {template.niche}
                    </span>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <button 
                        onClick={() => {
                          setShowAddForm(false);
                          setEditingTemplate(template);
                        }}
                        className="p-1 hover:text-white transition"
                        title="Edit template"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => template.id && handleDeleteTemplate(template.id)}
                        className="p-1 hover:text-rose-400 transition"
                        title="Delete template"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-bold text-white text-sm">{template.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-4 font-mono p-2.5 rounded bg-navy-950/70 border border-slate-900">
                    {template.message}
                  </p>
                </div>

                <div className="space-y-2">
                  {template.attachmentUrl && (
                    <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-[10px] text-emerald-400">
                      <div className="flex items-center gap-1.5 font-mono truncate">
                        <FileCheck className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{template.attachmentName || 'Attachment'}</span>
                      </div>
                      <a href={template.attachmentUrl} target="_blank" rel="noreferrer" className="shrink-0 underline">
                        View
                      </a>
                    </div>
                  )}

                  <button
                    onClick={() => copyToClipboard(template.message, template.id || '')}
                    className="w-full py-2 rounded-lg bg-navy-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-semibold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    {copiedField === template.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedField === template.id ? 'Copied' : 'Copy Template'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🟢 SECTION 2: AI COPYWRITING PLAYGROUND */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Generator Controls */}
        <div className="bg-navy-800/60 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
          <div className="flex items-center gap-2 text-gold-400 font-bold text-sm">
            <Sparkles className="w-5 h-5" />
            <span>OpenAI gpt-4o Copywriter Studio</span>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Target Niche</label>
              <select
                value={selectedNiche}
                onChange={(e) => setSelectedNiche(e.target.value as NicheType)}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200 font-medium"
              >
                <option value="HOME_RENOVATION">Home Renovation & Trade Services (Roofing, HVAC, Plumbing)</option>
                <option value="AUTO_SERVICE">Auto Services & Dealerships (Car detailing, Workshops)</option>
                <option value="RESTAURANT">Restaurants & High Daily Sales Dining</option>
                <option value="MEDICAL_CLINIC">Hospitals & Medical Clinics (Private treatment)</option>
                <option value="COACH">Business & Trading Coaches</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Target Business / Company Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Contact Person Name</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full bg-navy-900 border border-slate-700 rounded-lg p-3 text-slate-200"
              />
            </div>

            {/* Attachment Input Section */}
            <div className="p-4 rounded-xl bg-navy-900/90 border border-slate-700/80 space-y-3">
              <div className="flex items-center gap-2 text-gold-400 font-bold">
                <Paperclip className="w-4 h-4" />
                <span>Include Proposal Attachment</span>
              </div>
              <div>
                <label className="block text-slate-400 mb-1 text-[11px]">Attachment Direct URL (Image/PDF/Doc)</label>
                <input
                  type="text"
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                  placeholder="https://example.com/audit.pdf"
                  className="w-full bg-navy-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 text-[11px]">Attachment Display Name</label>
                <input
                  type="text"
                  value={attachmentName}
                  onChange={(e) => setAttachmentName(e.target.value)}
                  placeholder="Meta_Ads_CaseStudy_Audit.pdf"
                  className="w-full bg-navy-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 text-[11px]"
                />
              </div>
            </div>

            <button
              onClick={handleGeneratePitch}
              disabled={loading}
              className="w-full py-3 rounded-lg bg-gradient-to-r from-gold-500 to-amber-500 text-navy-900 font-bold text-xs shadow-lg shadow-gold-500/10 hover:opacity-95 transition flex items-center justify-center gap-2 animate-pulse"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Generate AI Tailored Outreach Copy</span>
            </button>
          </div>
        </div>

        {/* Live Preview Cards */}
        <div className="bg-navy-800/60 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Outreach Copy & Attachment Preview</span>
              </div>
              {generatedResult?.whatsapp && (
                <button
                  onClick={() => copyToClipboard(generatedResult.whatsapp, 'wa')}
                  className="text-xs text-gold-400 hover:underline flex items-center gap-1 font-medium"
                >
                  {copiedField === 'wa' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedField === 'wa' ? 'Copied' : 'Copy Text'}</span>
                </button>
              )}
            </div>

            <div className="p-4 rounded-lg bg-navy-900/90 border border-slate-700/60 text-xs text-slate-200 leading-relaxed font-sans min-h-[220px] space-y-4">
              <p className="whitespace-pre-wrap">
                {generatedResult?.whatsapp || (
                  <span className="text-slate-500 italic">Click "Generate AI Tailored Outreach Copy" to preview WhatsApp pitch.</span>
                )}
              </p>
              
              {attachmentUrl && (
                <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-[11px] text-emerald-400">
                  <div className="flex items-center gap-2 font-mono truncate">
                    <FileCheck className="w-4 h-4 shrink-0" />
                    <span className="font-semibold truncate">{attachmentName || 'Attachment'}</span>
                  </div>
                  <a href={attachmentUrl} target="_blank" rel="noreferrer" className="underline flex items-center gap-1 shrink-0">
                    <span>Preview File</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
