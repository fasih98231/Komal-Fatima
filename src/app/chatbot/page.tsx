'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  SendHorizontal, 
  Sparkles, 
  User, 
  Bot, 
  Plus, 
  MessageSquare, 
  Trash2, 
  Copy, 
  Check, 
  ArrowRight,
  Lightbulb,
  Zap,
  HelpCircle
} from 'lucide-react';
import { db, auth } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}

export default function ChatbotPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Resize Sidebar state
  const [sidebarWidth, setSidebarWidth] = useState(288); // Default 288px (w-72)
  const isResizing = useRef(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with a default session if empty, synced with Firestore
  useEffect(() => {
    async function loadSessions() {
      let loadedSessions = null;
      try {
        const user = auth.currentUser;
        const key = user ? user.uid : 'anonymous';
        const ref = doc(db, 'chatbot_history', key);
        const snap = await getDoc(ref);
        if (snap.exists() && snap.data().sessions) {
          loadedSessions = snap.data().sessions;
        }
      } catch (e) {
        console.warn('Firestore load failed, falling back to localStorage:', e);
      }

      if (!loadedSessions) {
        const saved = localStorage.getItem('kf_chat_sessions');
        if (saved) {
          try {
            loadedSessions = JSON.parse(saved);
          } catch (e) {
            console.error(e);
          }
        }
      }

      if (loadedSessions && loadedSessions.length > 0) {
        setSessions(loadedSessions);
        setActiveSessionId(loadedSessions[0].id);
      } else {
        // Fallback new session in Roman Urdu
        const defaultSession: ChatSession = {
          id: 'session-1',
          title: 'Strategy Discussion',
          messages: [
            { 
              role: 'assistant', 
              content: "Hey Komal! Main aapki Strategy Copilot hoon. Meta Ads campaigns scale karne, high-ticket clients close karne ya objection handle karne me help chahiye? Mujhe batao aur hum start karte hain!" 
            }
          ]
        };
        setSessions([defaultSession]);
        setActiveSessionId(defaultSession.id);
      }
    }

    const unsubscribe = auth.onAuthStateChanged(() => {
      loadSessions();
    });
    return () => unsubscribe();
  }, []);

  // Save sessions to localStorage and Firestore
  const saveSessions = async (updated: ChatSession[]) => {
    setSessions(updated);
    localStorage.setItem('kf_chat_sessions', JSON.stringify(updated));
    try {
      const user = auth.currentUser;
      const key = user ? user.uid : 'anonymous';
      const ref = doc(db, 'chatbot_history', key);
      await setDoc(ref, { sessions: updated, updatedAt: new Date().toISOString() });
    } catch (e) {
      console.warn('Failed to sync chatbot history to Firestore:', e);
    }
  };

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages, loading]);

  // Resizing mouse handlers
  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing.current) return;
    const newWidth = Math.max(200, Math.min(600, e.clientX));
    setSidebarWidth(newWidth);
  };

  const handleMouseUp = () => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleCreateNewSession = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: `New Discussion ${sessions.length + 1}`,
      messages: [
        { role: 'assistant', content: "New session started. Roman Urdu me sawal poochein strategic help ke liye!" }
      ]
    };
    const updated = [newSession, ...sessions];
    saveSessions(updated);
    setActiveSessionId(newSession.id);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (sessions.length <= 1) {
      alert("You must keep at least one chat session.");
      return;
    }
    const filtered = sessions.filter(s => s.id !== id);
    saveSessions(filtered);
    if (activeSessionId === id) {
      setActiveSessionId(filtered[0].id);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || loading) return;

    if (!textToSend) setInputText('');

    const userMessage: ChatMessage = { role: 'user', content: text };
    
    // Update active session messages
    const updatedMessages = [...(activeSession?.messages || []), userMessage];
    
    // If it was the first user message, rename the session title
    let newTitle = activeSession?.title;
    if (activeSession?.messages.length === 1 && activeSession.messages[0].role === 'assistant') {
      newTitle = text.slice(0, 30) + (text.length > 30 ? '...' : '');
    }

    const updatedSessions = sessions.map(s => {
      if (s.id === activeSessionId) {
        return { ...s, title: newTitle, messages: updatedMessages };
      }
      return s;
    });
    saveSessions(updatedSessions);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: activeSession?.messages.filter(m => !m.content.startsWith("New session started") && !m.content.startsWith("Hey Komal!")) || []
        })
      });

      const data = await res.json();
      if (data.success && data.reply) {
        const assistantMessage: ChatMessage = { role: 'assistant', content: data.reply };
        const finalSessions = updatedSessions.map(s => {
          if (s.id === activeSessionId) {
            return { ...s, messages: [...updatedMessages, assistantMessage] };
          }
          return s;
        });
        saveSessions(finalSessions);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const promptStarters = [
    {
      title: "Objection Framework",
      desc: "Already have an agency",
      prompt: "Give me a custom objection handling sequence for a restaurant owner who says 'We already have another agency handling our Meta Ads'."
    },
    {
      title: "Loom Video Pitch",
      desc: "Roofing client script",
      prompt: "Draft a psychologically triggered cold Loom video script offering a free 3-minute audit to local home renovation businesses."
    },
    {
      title: "Ad Blueprint",
      desc: "Sydney medical clinics",
      prompt: "Give me a high-ticket Meta Ads copy blueprint and targeting strategy for dental clinics in Sydney."
    }
  ];

  return (
    <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden bg-[#121212] text-slate-100 font-sans antialiased">
      
      {/* Sessions Sidebar */}
      <div 
        style={{ width: `${sidebarWidth}px` }} 
        className="bg-[#1A181C] flex flex-col justify-between h-full select-none shrink-0"
      >
        <div className="flex-1 flex flex-col min-h-0">
          <div className="p-4 border-b border-[#69727D]/35">
            <button
              onClick={handleCreateNewSession}
              className="w-full py-2.5 px-4 rounded-xl border border-[#69727D]/50 hover:bg-[#2D2831]/80 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
            >
              <Plus className="w-4 h-4 text-[#E3CAF4]" />
              <span>New Conversation</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin">
            {sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              return (
                <div
                  key={session.id}
                  onClick={() => setActiveSessionId(session.id)}
                  className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition ${
                    isActive 
                      ? 'bg-[#2D2831] border border-[#69727D]/45 text-white' 
                      : 'text-[#FAFAFA]/70 hover:bg-[#2D2831]/30 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E3CAF4]' : 'text-slate-500'}`} />
                    <span className="text-xs font-semibold truncate leading-none">{session.title}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSession(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-500 transition shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Drag Resizer Divider */}
      <div
        onMouseDown={startResizing}
        className="w-[3px] hover:w-1 bg-[#69727D]/35 hover:bg-[#E3CAF4] cursor-col-resize h-full transition-all duration-150 relative group shrink-0"
      >
        <div className="absolute inset-y-0 -left-1.5 -right-1.5 cursor-col-resize z-10" />
      </div>

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative bg-[#121212]">
        
        {/* Top Header */}
        <div className="h-16 px-6 border-b border-[#69727D]/35 flex items-center justify-between bg-[#1A181C]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E3CAF4]" />
            <h2 className="text-xs font-extrabold text-white uppercase tracking-wider">Strategy Copilot</h2>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#FF00F9]/10 text-[#FF00F9] border border-[#FF00F9]/35">
            GPT-4o Engine Active
          </span>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scrollbar-thin">
          
          {/* Welcome Prompt Starters when chat is empty or newly created */}
          {activeSession?.messages.length <= 1 && (
            <div className="max-w-2xl mx-auto space-y-8 py-8">
              <div className="text-center space-y-2">
                <div className="inline-flex p-3 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-2">
                  <Bot className="w-8 h-8 text-[#E3CAF4]" />
                </div>
                <h3 className="text-lg font-bold text-white">How can I assist your Meta Ads Strategy today?</h3>
                <p className="text-xs text-slate-400">Ask for copywriting, agency pitches, or campaign planning</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {promptStarters.map((ps, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSendMessage(ps.prompt)}
                    className="p-4 rounded-2xl bg-[#2D2831]/80 hover:bg-[#2D2831] border border-[#69727D]/25 hover:border-[#E3CAF4]/50 cursor-pointer transition flex flex-col justify-between group h-32"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#E3CAF4]">{ps.title}</span>
                        <Zap className="w-3.5 h-3.5 text-yellow-400 opacity-0 group-hover:opacity-100 transition" />
                      </div>
                      <p className="text-xs font-bold text-white mt-1.5 leading-snug">{ps.desc}</p>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 group-hover:text-white transition mt-2">
                      <span>Use Prompt</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actual Chat Bubbles */}
          <div className="max-w-3xl mx-auto space-y-6">
            {activeSession?.messages.map((m, idx) => {
              const isAssistant = m.role === 'assistant';
              return (
                <div key={idx} className={`flex items-start gap-4 ${isAssistant ? 'justify-start' : 'justify-end'}`}>
                  
                  {isAssistant && (
                    <div className="w-8 h-8 rounded-lg bg-[#E3CAF4]/10 border border-[#E3CAF4]/30 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-[#E3CAF4]" />
                    </div>
                  )}

                  <div className={`group relative max-w-[85%] rounded-2xl p-4 leading-relaxed text-xs shadow-md border ${
                    isAssistant
                      ? 'bg-[#2D2831] border-[#69727D]/30 text-slate-200'
                      : 'bg-[#E3CAF4] text-[#121212] border-transparent font-medium'
                  }`}>
                    {/* Markdown rendering replacement */}
                    <div className="whitespace-pre-wrap font-sans text-xs break-words">
                      {m.content}
                    </div>

                    {/* Copy action button */}
                    <button
                      onClick={() => handleCopyText(m.content, idx)}
                      className={`absolute right-2 bottom-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition duration-150 ${
                        isAssistant ? 'text-slate-400 hover:text-white' : 'text-slate-800 hover:text-black'
                      }`}
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {!isAssistant && (
                    <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}

                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-4 justify-start">
                <div className="w-8 h-8 rounded-lg bg-[#E3CAF4]/10 border border-[#E3CAF4]/30 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#E3CAF4]" />
                </div>
                <div className="bg-[#2D2831] border border-[#69727D]/30 rounded-2xl p-4 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-75" />
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-150" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Form Bar */}
        <div className="p-4 border-t border-[#69727D]/35 bg-[#1A181C]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="max-w-3xl mx-auto relative flex items-center bg-[#121212] border border-[#69727D]/50 rounded-xl px-4 py-3 focus-within:border-[#E3CAF4] transition shadow-lg"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask the Strategy Copilot..."
              className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none pr-10 leading-normal"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#E3CAF4] hover:bg-[#E3CAF4]/85 text-[#121212] transition disabled:opacity-40"
            >
              <SendHorizontal className="w-4 h-4" />
            </button>
          </form>
          <div className="text-center mt-2.5">
            <p className="text-[10px] text-slate-500">
              Copilot uses custom Meta Ads training models. Verify strategies before executing client ad campaigns.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
