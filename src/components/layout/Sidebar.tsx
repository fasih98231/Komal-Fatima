'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  MessageSquare,
  Send, 
  FileText, 
  Settings, 
  BrainCircuit,
  Sparkles
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard & Analytics', href: '/', icon: LayoutDashboard },
  { name: 'Strategy Copilot', href: '/chatbot', icon: Sparkles },
  { name: 'WhatsApp Inbox', href: '/whatsapp', icon: MessageSquare },
  { name: 'Lead Hub', href: '/leads', icon: Users },
  { name: 'Campaigns', href: '/campaigns', icon: Send },
  { name: 'Templates', href: '/templates', icon: FileText },
  { name: 'AI Studio', href: '/ai-trainer', icon: BrainCircuit },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [waConnected, setWaConnected] = useState(true);

  return (
    <aside className="w-64 bg-[#121212] border-r border-[#69727D]/35 flex flex-col justify-between h-screen sticky top-0 z-40 select-none">
      <div>
        {/* Official Brand Header */}
        <div className="p-5 border-b border-[#69727D]/35 flex items-center justify-between bg-[#0B0B0B]/40">
          <Link href="/" className="flex items-center gap-2.5">
            <img 
              src="https://komalfatima.com/wp-content/uploads/komal-fatima-logo-e1767288080232.webp" 
              alt="Komal Fatima Logo" 
              className="h-9 w-auto max-w-[160px] object-contain drop-shadow-md brightness-110"
            />
          </Link>
        </div>

        {/* Navigation Menu with Premium Lavender Active States */}
        <nav className="p-4 space-y-1.5">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#E3CAF4] text-[#121212] shadow-md shadow-[#E3CAF4]/20'
                    : 'text-[#FAFAFA] hover:text-white hover:bg-[#2D2831]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#121212] stroke-[2.5]' : 'text-[#E3CAF4]'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Connection Indicator & Fasih Gift Footer */}
      <div className="p-4 border-t border-[#69727D]/35 bg-[#0B0B0B]/80 space-y-3">
        <div className="p-3 rounded-xl bg-[#2D2831] border border-[#69727D]/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${waConnected ? 'bg-[#FF00F9] animate-pulse' : 'bg-[#CC3366]'}`} />
            <span className="text-xs text-[#FAFAFA] font-bold">
              {waConnected ? 'WhatsApp Connected' : 'Not Connected'}
            </span>
          </div>
        </div>

        {/* Gift Footer */}
        <div className="text-center space-y-0.5 pt-2 border-t border-[#69727D]/25 select-text">
          <p className="text-[10px] font-semibold text-[#FAFAFA]/80 tracking-wide">
            A Gift by <span className="text-[#E3CAF4] font-extrabold">Muhammad Fasih</span>
          </p>
          <p className="text-[9px] font-extrabold text-[#FF00F9] uppercase tracking-wider">
            Tech Finanza
          </p>
        </div>
      </div>
    </aside>
  );
}
