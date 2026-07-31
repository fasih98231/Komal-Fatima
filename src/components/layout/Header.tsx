'use client';

import React, { useEffect, useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import { loginWithGoogle, logoutUser, auth } from '@/lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export default function Header() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [outreachActive, setOutreachActive] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <header className="h-14 bg-[#121212]/95 backdrop-blur-md border-b border-[#69727D]/35 px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Official Brand Header */}
      <div className="flex items-center gap-3">
        <img 
          src="https://komalfatima.com/wp-content/uploads/komal-fatima-logo-e1767288080232.webp" 
          alt="Komal Fatima" 
          className="h-7 w-auto object-contain brightness-110"
        />
        <span className="text-[#FAFAFA] font-semibold text-xs border-l border-[#69727D]/35 pl-3 hidden sm:inline">
          Meta Ads Outreach Automation
        </span>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-4">
        {/* High Contrast Live Outreach Status Pill with Hot Pink / Lavender Theme */}
        <button
          onClick={() => setOutreachActive(!outreachActive)}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-extrabold transition shadow-md ${
            outreachActive 
              ? 'bg-[#FF00F9]/20 text-[#FF00F9] border-[#FF00F9]/50 shadow-[#FF00F9]/10'
              : 'bg-[#CC3366]/20 text-[#CC3366] border-[#CC3366]/50 shadow-[#CC3366]/10'
          }`}
          title="Click to toggle Outreach mode"
        >
          <div className={`w-2.5 h-2.5 rounded-full ${outreachActive ? 'bg-[#FF00F9] animate-pulse' : 'bg-[#CC3366]'}`} />
          <span>{outreachActive ? 'Outreach Active' : 'Outreach Paused'}</span>
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-2 border-l border-[#69727D]/35 pl-4">
          {user ? (
            <div className="flex items-center gap-2">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || 'User'} className="w-6 h-6 rounded-full border border-[#E3CAF4]/40" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-[#2D2831] text-[#E3CAF4] flex items-center justify-center font-bold text-xs">
                  {user.displayName?.charAt(0) || 'K'}
                </div>
              )}
              <span className="text-xs text-[#FAFAFA] font-bold">{user.displayName?.split(' ')[0] || 'Komal'}</span>
              <button
                onClick={logoutUser}
                title="Sign out"
                className="p-1 text-[#FAFAFA] hover:text-[#CC3366] transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={loginWithGoogle}
              className="px-3.5 py-1.5 rounded-lg bg-[#E3CAF4] hover:bg-[#E3CAF4]/85 text-[#121212] text-xs font-extrabold flex items-center gap-1.5 transition shadow-md"
            >
              <LogIn className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Google Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
