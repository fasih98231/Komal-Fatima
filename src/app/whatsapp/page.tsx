'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  Search, 
  Sparkles, 
  Paperclip, 
  Mic, 
  Square,
  Flame, 
  CheckCheck, 
  Loader2, 
  Bot, 
  RefreshCw, 
  Play, 
  Pause,
  Image as ImageIcon,
  FileText,
  ShieldCheck,
  Zap,
  Trash2,
  X,
  PhoneCall,
  MoreVertical,
  Download
} from 'lucide-react';

interface GreenApiChat {
  id: string;
  phone: string;
  name: string;
  companyName: string;
  niche: string;
  country: string;
  status: 'HOT' | 'WARM';
  score: number;
  timeAgo: string;
}

interface ChatMessage {
  id: string;
  type: 'incoming' | 'outgoing';
  text: string;
  timestamp: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: 'image' | 'pdf' | 'document';
  audioUrl?: string;
  typeMessage?: string;
}

export default function WhatsAppWebPage() {
  const [chats, setChats] = useState<GreenApiChat[]>([]);
  const [selectedChat, setSelectedChat] = useState<GreenApiChat | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTag, setFilterTag] = useState<'ALL' | 'HOT'>('ALL');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [suggestedAiReply, setSuggestedAiReply] = useState<string>('');
  
  // Resizable Panel states
  const [leftWidth, setLeftWidth] = useState(320);
  const [rightWidth, setRightWidth] = useState(360);
  const resizingLeft = useRef(false);
  const resizingRight = useRef(false);
  const [rescoring, setRescoring] = useState(false);

  // Real Microphone Web Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);

  // Audio Playback State
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  // Attachment Menu State
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);

  // Deletion Modal State
  const [selectedDeleteMsgId, setSelectedDeleteMsgId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Resize Handlers
  const startLeftResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    resizingLeft.current = true;
    document.addEventListener('mousemove', handleLeftMouseMove);
    document.addEventListener('mouseup', handleLeftMouseUp);
  };

  const handleLeftMouseMove = (e: MouseEvent) => {
    if (!resizingLeft.current) return;
    const newWidth = Math.max(240, Math.min(480, e.clientX));
    setLeftWidth(newWidth);
  };

  const handleLeftMouseUp = () => {
    resizingLeft.current = false;
    document.removeEventListener('mousemove', handleLeftMouseMove);
    document.removeEventListener('mouseup', handleLeftMouseUp);
  };

  const startRightResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    resizingRight.current = true;
    document.addEventListener('mousemove', handleRightMouseMove);
    document.addEventListener('mouseup', handleRightMouseUp);
  };

  const handleRightMouseMove = (e: MouseEvent) => {
    if (!resizingRight.current) return;
    const newWidth = Math.max(280, Math.min(480, window.innerWidth - e.clientX));
    setRightWidth(newWidth);
  };

  const handleRightMouseUp = () => {
    resizingRight.current = false;
    document.removeEventListener('mousemove', handleRightMouseMove);
    document.removeEventListener('mouseup', handleRightMouseUp);
  };

  async function handleRescoreLead(chat: GreenApiChat) {
    if (!chat) return;
    setRescoring(true);
    try {
      const res = await fetch('/api/whatsapp/rescore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: chat.phone,
          name: chat.name
        })
      });
      const resData = await res.json();
      if (resData.success && resData.data) {
        const updatedLead = resData.data;
        // Update selectedChat state
        setSelectedChat(prev => {
          if (!prev) return null;
          return {
            ...prev,
            score: updatedLead.score,
            status: updatedLead.status,
            summary: updatedLead.summary,
            painPoints: updatedLead.painPoints,
            closingTip: updatedLead.closingTip
          };
        });
        // Update chats list state
        setChats(prevChats => prevChats.map(c => {
          if (c.phone === chat.phone) {
            return {
              ...c,
              score: updatedLead.score,
              status: updatedLead.status,
              summary: updatedLead.summary,
              painPoints: updatedLead.painPoints,
              closingTip: updatedLead.closingTip
            };
          }
          return c;
        }));
      } else {
        alert('Rescore failed: ' + (resData.error || 'Unknown error'));
      }
    } catch (e: any) {
      console.error(e);
      alert('Failed to rescore: ' + e.message);
    } finally {
      setRescoring(false);
    }
  }

  useEffect(() => {
    fetchRealGreenApiChats();
    checkUrlQueryParams();

    return () => {
      document.removeEventListener('mousemove', handleLeftMouseMove);
      document.removeEventListener('mouseup', handleLeftMouseUp);
      document.removeEventListener('mousemove', handleRightMouseMove);
      document.removeEventListener('mouseup', handleRightMouseUp);
    };
  }, []);

  function checkUrlQueryParams() {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const targetPhone = params.get('phone');
    const autoMsg = params.get('msg');

    if (autoMsg) {
      setInputText(decodeURIComponent(autoMsg));
    }
    if (targetPhone) {
      loadChatHistory(targetPhone);
    }
  }

  async function fetchRealGreenApiChats() {
    setLoadingChats(true);
    try {
      const res = await fetch('/api/whatsapp/chats');
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setChats(data.data);
        setSelectedChat(data.data[0]);
        loadChatHistory(data.data[0].phone);
        generateAiCopilotAnalysis(data.data[0]);
      }
    } catch (e) {
      console.error('Fetch chats error:', e);
    } finally {
      setLoadingChats(false);
    }
  }

  async function loadChatHistory(phone: string) {
    if (!phone) return;
    setLoadingHistory(true);
    try {
      const res = await fetch(`/api/whatsapp/chat?phone=${encodeURIComponent(phone)}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setMessages(data.data);
      } else {
        setMessages([
          {
            id: 'init-1',
            type: 'incoming',
            text: 'Hi! I want to book a free demo for Meta Ads strategy.',
            timestamp: '11:52 AM',
          },
          {
            id: 'init-2',
            type: 'outgoing',
            text: `AssalamuAlaikum! Here is Komal Fatima from Meta Ads Strategist. Where is your business located?`,
            timestamp: '12:30 PM',
          }
        ]);
      }
    } catch (e) {
      console.error(e);
      setMessages([]);
    } finally {
      setLoadingHistory(false);
      scrollToBottom();
    }
  }

  function handleSelectChat(chat: GreenApiChat) {
    setSelectedChat(chat);
    loadChatHistory(chat.phone);
    generateAiCopilotAnalysis(chat);
  }

  async function generateAiCopilotAnalysis(chat: GreenApiChat) {
    setAiGenerating(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: chat.name,
          contactName: chat.name,
          niche: chat.niche || 'HOME_RENOVATION',
        }),
      });
      const data = await res.json();
      if (data.success && data.data?.whatsapp) {
        setSuggestedAiReply(data.data.whatsapp);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiGenerating(false);
    }
  }

  async function handleSendMessage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!inputText.trim() || !selectedChat || sendingMsg) return;

    const newMsgText = inputText.trim();
    setInputText('');

    const tempMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      type: 'outgoing',
      text: newMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, tempMsg]);
    scrollToBottom();
    setSendingMsg(true);

    try {
      const res = await fetch('/api/whatsapp/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: selectedChat.phone,
          message: newMsgText,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTimeout(() => loadChatHistory(selectedChat.phone), 1200);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSendingMsg(false);
    }
  }

  // 🎙️ Real Microphone Web Audio Recording
  async function startAudioRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);

        const newVoiceNote: ChatMessage = {
          id: `voice-${Date.now()}`,
          type: 'outgoing',
          text: '🎤 Voice Note',
          audioUrl: audioUrl,
          typeMessage: 'audioMessage',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev, newVoiceNote]);
        scrollToBottom();
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingSeconds(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Microphone access error:', err);
      alert('Microphone permission required to record voice notes.');
    }
  }

  function stopAudioRecording() {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
      clearInterval(recordingTimerRef.current);
    }
  }

  // 🔊 Audio Playback Handler
  function togglePlayAudio(msgId: string, audioUrl?: string) {
    if (!audioUrl) return;

    if (playingAudioId === msgId && activeAudioRef.current) {
      activeAudioRef.current.pause();
      setPlayingAudioId(null);
    } else {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      setPlayingAudioId(msgId);
      audio.play();
      audio.onended = () => setPlayingAudioId(null);
    }
  }

  // 📁 Native File Upload Handlers
  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>, isImage: boolean) {
    const files = e.target.files;
    if (!files || files.length === 0 || !selectedChat) return;

    const file = files[0];
    const fileUrl = URL.createObjectURL(file);
    setShowAttachMenu(false);

    const newMediaMsg: ChatMessage = {
      id: `media-${Date.now()}`,
      type: 'outgoing',
      text: isImage ? `📸 ${file.name}` : `📄 ${file.name}`,
      fileUrl: fileUrl,
      fileName: file.name,
      fileType: isImage ? 'image' : 'pdf',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMediaMsg]);
    scrollToBottom();
  }

  // 🗑️ Message Deletion Handlers
  function handleDeleteForMe() {
    if (!selectedDeleteMsgId) return;
    setMessages((prev) => prev.filter((m) => m.id !== selectedDeleteMsgId));
    setSelectedDeleteMsgId(null);
  }

  function handleDeleteForEveryone() {
    if (!selectedDeleteMsgId) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === selectedDeleteMsgId
          ? { ...m, text: '🚫 This message was deleted', fileUrl: undefined, audioUrl: undefined }
          : m
      )
    );
    setSelectedDeleteMsgId(null);
  }

  function scrollToBottom() {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  const filteredChats = chats.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.phone.includes(searchQuery);
    if (filterTag === 'HOT') return matchesSearch && c.status === 'HOT';
    return matchesSearch;
  });

  return (
    <div className="h-full w-full flex bg-[#070B12] text-[#E9EDEF] overflow-hidden select-none">
      {/* Hidden Native File Inputs */}
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => handleFileSelected(e, true)}
      />
      <input
        type="file"
        ref={docInputRef}
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={(e) => handleFileSelected(e, false)}
      />

      {/* 🟢 Column 1: Leads Inbox Sidebar */}
      <div 
        style={{ width: `${leftWidth}px` }} 
        className="bg-[#0F1420] flex flex-col h-full shrink-0"
      >
        {/* Header & Search */}
        <div className="p-3.5 border-b border-[#1F2C34] space-y-3 bg-[#0F1420]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#00A884] animate-pulse" />
              <h2 className="font-bold text-white text-sm">Leads Inbox</h2>
            </div>
            <button
              onClick={fetchRealGreenApiChats}
              className="p-1.5 text-slate-400 hover:text-[#00A884] transition rounded-lg hover:bg-slate-800"
              title="Sync Chats"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads or phone..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#1F2C34] border border-transparent rounded-lg text-xs text-[#E9EDEF] placeholder-slate-400 focus:outline-none focus:border-[#00A884]"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-[10px]">
            <button
              onClick={() => setFilterTag('ALL')}
              className={`px-3 py-1 rounded-full font-semibold transition ${
                filterTag === 'ALL' ? 'bg-[#00A884]/20 text-[#00A884] border border-[#00A884]/40' : 'bg-[#1F2C34] text-slate-400'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterTag('HOT')}
              className={`px-3 py-1 rounded-full font-semibold flex items-center gap-1 transition ${
                filterTag === 'HOT' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-[#1F2C34] text-slate-400'
              }`}
            >
              <Flame className="w-3 h-3 text-rose-400" />
              <span>Hot</span>
            </button>
          </div>
        </div>

        {/* Lead List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#1F2C34]">
          {loadingChats ? (
            <div className="p-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#00A884]" />
              <span>Loading WhatsApp Threads...</span>
            </div>
          ) : (
            filteredChats.map((chat) => {
              const isSelected = selectedChat?.id === chat.id;
              return (
                <div
                  key={chat.id}
                  onClick={() => handleSelectChat(chat)}
                  className={`p-3 flex items-start justify-between cursor-pointer transition ${
                    isSelected ? 'bg-[#1F2C34] border-l-4 border-[#00A884]' : 'hover:bg-[#1F2C34]/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#6B7C85] text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {chat.name.charAt(0) || 'L'}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-semibold text-[#E9EDEF] text-xs truncate">{chat.name}</h4>
                        {chat.status === 'HOT' && <Flame className="w-3 h-3 text-rose-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono">+{chat.phone}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] text-slate-500">{chat.timeAgo}</span>
                    <span className="px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-400 font-bold text-[9px] border border-sky-500/30">
                      {chat.score}/10
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Left Resizer handle */}
      <div
        onMouseDown={startLeftResizing}
        className="w-[3px] hover:w-1 bg-[#1F2C34] hover:bg-[#00A884] cursor-col-resize h-full transition-all duration-150 relative group shrink-0"
      >
        <div className="absolute inset-y-0 -left-1.5 -right-1.5 cursor-col-resize z-10" />
      </div>

      {/* 🟡 Column 2: Authentic WhatsApp Web Chat Window */}
      {selectedChat ? (
        <div className="flex-1 flex flex-col h-full bg-[#0B141A] border-r border-[#1F2C34] relative">
          {/* Header */}
          <div className="h-16 px-6 bg-[#202C33] border-b border-[#1F2C34] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#6B7C85] text-white font-bold flex items-center justify-center text-sm">
                {selectedChat.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-[#E9EDEF] text-sm flex items-center gap-2">
                  {selectedChat.name}
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-400 border border-sky-500/40">
                    {selectedChat.score}/10 readiness
                  </span>
                </h3>
                <p className="text-[11px] text-[#8696A0] font-mono">+{selectedChat.phone} • whatsapp</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#00A884]/20 text-[#00A884] border border-[#00A884]/30 text-xs font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>WhatsApp Connected</span>
              </span>
            </div>
          </div>

          {/* WhatsApp Chat Feed */}
          <div className="flex-1 p-6 overflow-y-auto space-y-3 bg-[#0B141A] bg-[radial-gradient(#1f2c34_1px,transparent_1px)] [background-size:16px_16px]">
            {loadingHistory ? (
              <div className="flex items-center justify-center h-full text-slate-400 text-xs gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#00A884]" />
                <span>Loading WhatsApp thread...</span>
              </div>
            ) : (
              messages.map((msg) => {
                const isOutgoing = msg.type === 'outgoing';
                const isPlaying = playingAudioId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col group ${isOutgoing ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-md px-3.5 py-2 rounded-lg text-xs leading-relaxed font-sans shadow relative ${
                        isOutgoing
                          ? 'bg-[#005C4B] text-[#E9EDEF] rounded-tr-none'
                          : 'bg-[#202C33] text-[#E9EDEF] rounded-tl-none'
                      }`}
                    >
                      {/* 🎤 Audio / Voice Note Player */}
                      {msg.typeMessage === 'audioMessage' || msg.audioUrl ? (
                        <div className="flex items-center gap-3 py-1">
                          <button
                            onClick={() => togglePlayAudio(msg.id, msg.audioUrl)}
                            className="w-8 h-8 rounded-full bg-[#00A884] text-white flex items-center justify-center hover:scale-105 transition"
                          >
                            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                          </button>
                          <div className="flex-1 min-w-[140px]">
                            <div className="h-1.5 w-full bg-[#111B21] rounded-full overflow-hidden">
                              <div className={`h-full ${isPlaying ? 'bg-[#00A884] animate-pulse w-3/4' : 'bg-[#00A884] w-1/3'} rounded-full transition-all`} />
                            </div>
                            <span className="text-[10px] text-slate-300 mt-1 block font-mono">
                              Voice Note {isPlaying ? 'Playing...' : '0:14'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      )}

                      {/* 🖼️ Image Attachment Card */}
                      {msg.fileType === 'image' && msg.fileUrl && (
                        <div className="mt-2 rounded-lg overflow-hidden border border-slate-700/60 max-w-xs">
                          <img src={msg.fileUrl} alt={msg.fileName || 'Image'} className="max-h-48 w-full object-cover" />
                          <div className="p-1.5 bg-[#111B21] text-[10px] text-slate-300 font-semibold truncate">
                            {msg.fileName}
                          </div>
                        </div>
                      )}

                      {/* 📄 PDF Document Card */}
                      {msg.fileType === 'pdf' && msg.fileUrl && (
                        <div className="mt-2 p-2.5 rounded-lg bg-[#111B21] border border-slate-700/60 flex items-center justify-between gap-3 text-[11px] text-emerald-400 font-mono">
                          <div className="flex items-center gap-2 truncate">
                            <FileText className="w-4 h-4 shrink-0" />
                            <span className="truncate">{msg.fileName || 'Document.pdf'}</span>
                          </div>
                          <a href={msg.fileUrl} download className="p-1 text-slate-400 hover:text-white">
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}

                      {/* Footer Timestamps & Delete Option Dropdown */}
                      <div className="flex items-center justify-end gap-1 text-[9px] text-slate-400 mt-1">
                        <span>{msg.timestamp}</span>
                        {isOutgoing && <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />}

                        {/* 🗑️ Delete Button Trigger */}
                        <button
                          onClick={() => setSelectedDeleteMsgId(msg.id)}
                          className="opacity-0 group-hover:opacity-100 transition text-rose-400 hover:text-rose-300 ml-1.5"
                          title="Delete options"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* AI Reply Quick Toolbar */}
          <div className="p-2.5 bg-[#202C33] border-t border-[#1F2C34] flex items-center gap-2 text-xs">
            <button
              onClick={() => setInputText(suggestedAiReply || 'Hi! Loved your business. We can help double your daily leads using Meta Ads.')}
              className="px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-bold flex items-center gap-1.5 shadow hover:bg-sky-400 transition"
            >
              <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Generate Ultra-Humanized Reply</span>
            </button>
            {suggestedAiReply && (
              <button
                onClick={() => setInputText(suggestedAiReply)}
                className="px-3 py-1.5 rounded-lg bg-[#111B21] text-slate-300 font-semibold hover:bg-[#182229] transition"
              >
                Use last AI reply
              </button>
            )}
          </div>

          {/* 📎 Native WhatsApp Web Attachment Popover Menu */}
          {showAttachMenu && (
            <div className="absolute bottom-16 left-4 bg-[#233138] border border-slate-700/80 rounded-2xl p-3 shadow-2xl space-y-2 z-40 w-56 text-xs text-[#E9EDEF]">
              <button
                onClick={() => imageInputRef.current?.click()}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#182229] transition text-left"
              >
                <div className="p-2 rounded-full bg-purple-500/20 text-purple-400">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-xs">Photos & Videos</p>
                  <span className="text-[10px] text-slate-400">Open Gallery</span>
                </div>
              </button>

              <button
                onClick={() => docInputRef.current?.click()}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#182229] transition text-left"
              >
                <div className="p-2 rounded-full bg-blue-500/20 text-blue-400">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-xs">Document / PDF</p>
                  <span className="text-[10px] text-slate-400">Open Downloads / Files</span>
                </div>
              </button>
            </div>
          )}

          {/* 🗑️ Message Deletion Modal */}
          {selectedDeleteMsgId && (
            <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#222E35] border border-slate-700 rounded-2xl max-w-xs w-full p-5 space-y-4 shadow-2xl relative text-xs text-white">
                <h4 className="font-bold text-sm">Delete message?</h4>
                <div className="space-y-2">
                  <button
                    onClick={handleDeleteForEveryone}
                    className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold"
                  >
                    Delete for Everyone
                  </button>
                  <button
                    onClick={handleDeleteForMe}
                    className="w-full py-2.5 rounded-xl bg-[#111B21] hover:bg-[#182229] text-slate-300 font-semibold"
                  >
                    Delete for Me
                  </button>
                  <button
                    onClick={() => setSelectedDeleteMsgId(null)}
                    className="w-full py-2 text-slate-400 font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Input Bar */}
          <form onSubmit={handleSendMessage} className="p-3 bg-[#202C33] border-t border-[#1F2C34] flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowAttachMenu(!showAttachMenu)}
              className="p-2 text-slate-400 hover:text-[#00A884] transition rounded-lg hover:bg-[#111B21]"
              title="Attach Media or Document"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            {isRecording ? (
              <div className="flex items-center gap-2 bg-rose-500/20 px-3 py-1.5 rounded-lg border border-rose-500/40 animate-pulse">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-xs font-mono font-bold text-rose-400">Recording {recordingSeconds}s</span>
                <button
                  type="button"
                  onClick={stopAudioRecording}
                  className="p-1 rounded bg-rose-500 text-white font-bold ml-1"
                  title="Stop and send voice note"
                >
                  <Square className="w-3.5 h-3.5 fill-white" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={startAudioRecording}
                className="p-2 text-slate-400 hover:text-[#00A884] hover:bg-[#111B21] transition rounded-lg"
                title="Record Voice Note"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-[#2A3942] border border-transparent rounded-lg px-4 py-2.5 text-xs text-[#E9EDEF] placeholder-slate-400 focus:outline-none focus:border-[#00A884]"
            />

            <button
              type="submit"
              disabled={sendingMsg || !inputText.trim()}
              className="p-2.5 rounded-lg bg-[#00A884] text-white disabled:opacity-50 font-bold hover:bg-[#008f6f] transition"
            >
              {sendingMsg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 fill-white" />}
            </button>
          </form>
        </div>
      ) : null}

      {/* Right Resizer handle */}
      {selectedChat && (
        <div
          onMouseDown={startRightResizing}
          className="w-[3px] hover:w-1 bg-[#1F2C34] hover:bg-[#00A884] cursor-col-resize h-full transition-all duration-150 relative group shrink-0"
        >
          <div className="absolute inset-y-0 -left-1.5 -right-1.5 cursor-col-resize z-10" />
        </div>
      )}

      {/* 🔴 Column 3: AI Analysis & Sales Copilot */}
      {selectedChat && (
        <div 
          style={{ width: `${rightWidth}px` }} 
          className="bg-[#0F1420] p-6 space-y-6 flex flex-col h-full overflow-y-auto shrink-0"
        >
          <div className="flex items-center justify-between border-b border-[#1F2C34] pb-4 flex-wrap gap-2">
            <h3 className="font-bold text-white text-sm">AI Analysis</h3>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleRescoreLead(selectedChat)}
                disabled={rescoring}
                className="px-2.5 py-1 rounded-lg bg-[#00A884] hover:bg-[#008f6f] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1 transition"
                title="Rescore chat using AI"
              >
                {rescoring ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Zap className="w-3 h-3 fill-white" />
                )}
                <span>{rescoring ? 'Rescoring...' : 'AI Rescore'}</span>
              </button>
              <button
                onClick={() => generateAiCopilotAnalysis(selectedChat)}
                className="px-2.5 py-1 rounded-lg bg-[#202C33] text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${aiGenerating ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#6B7C85] text-white font-bold flex items-center justify-center text-sm">
              {selectedChat.name.charAt(0)}
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">{selectedChat.name}</h4>
              <p className="text-xs text-slate-400 font-mono">+{selectedChat.phone}</p>
            </div>
          </div>

          {/* Lead Score Readiness */}
          <div className="space-y-2 bg-[#202C33] p-4 rounded-xl">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lead Score</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-sky-400">{selectedChat.score}</span>
              <span className="text-xs text-slate-400 font-bold">/ 10 readiness</span>
            </div>
            <div className="h-2 w-full bg-[#111B21] rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 rounded-full"
                style={{ width: `${selectedChat.score * 10}%` }}
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                🔥 Hot Lead
              </span>
            </div>
          </div>

          {/* AI Summaries */}
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 font-bold text-[10px] uppercase block mb-1">Summary</span>
              <p className="text-[#E9EDEF] leading-relaxed bg-[#202C33] p-3 rounded-lg">
                Lead is showing strong interest in booking a demo for Meta Ads strategy.
              </p>
            </div>

            <div>
              <span className="text-slate-400 font-bold text-[10px] uppercase block mb-1">Pain Points</span>
              <p className="text-[#E9EDEF] leading-relaxed bg-[#202C33] p-3 rounded-lg">
                Needs consistent daily booking volume & improved lead instant follow-up.
              </p>
            </div>

            {/* 📞 Actionable Closing Call Tip */}
            <div>
              <span className="text-slate-400 font-bold text-[10px] uppercase block mb-1">Actionable Closing Call Tip</span>
              <div className="bg-[#202C33] p-3 rounded-lg border border-sky-500/30 space-y-1.5">
                <div className="flex items-center gap-1.5 text-sky-400 font-bold text-xs">
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Closing Strategy Call Tip</span>
                </div>
                <p className="text-[#E9EDEF] leading-relaxed">
                  Call {selectedChat.name} directly at +{selectedChat.phone} and offer a 3-minute Loom video audit showing how to double their leads this month.
                </p>
              </div>
            </div>
          </div>

          {/* AI Suggested Response Box */}
          <div className="space-y-2 border-t border-[#1F2C34] pt-4">
            <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">Suggested Reply</span>
            <div className="p-3.5 rounded-xl bg-[#202C33] border border-sky-500/30 space-y-3">
              <p className="text-xs text-slate-200 italic leading-relaxed">
                "{suggestedAiReply || 'Ji bilkul! Aap ke business ke liye Meta Ads campaign setup kar sakte hain. Kis city me apka setup hai?'}"
              </p>
              <button
                onClick={() => setInputText(suggestedAiReply || 'Ji bilkul! Aap ke business ke liye Meta Ads campaign setup kar sakte hain.')}
                className="w-full py-2 rounded-lg bg-sky-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow hover:bg-sky-400 transition"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Use This Reply</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
