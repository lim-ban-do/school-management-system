import React from 'react';
import { ShieldCheck, Zap, Smartphone, Cloud } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-950 text-white border-t border-blue-900/40 py-6 mt-12">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6 flex-wrap justify-center text-xs md:text-sm font-medium text-blue-200">
          <div className="flex items-center gap-2 bg-blue-900/40 px-3 py-1.5 rounded-lg border border-blue-800/40">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Secure & Reliable</span>
          </div>
          <div className="flex items-center gap-2 bg-blue-900/40 px-3 py-1.5 rounded-lg border border-blue-800/40">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Easy to Use</span>
          </div>
          <div className="flex items-center gap-2 bg-blue-900/40 px-3 py-1.5 rounded-lg border border-blue-800/40">
            <Smartphone className="w-4 h-4 text-cyan-400" />
            <span>Mobile Friendly</span>
          </div>
          <div className="flex items-center gap-2 bg-blue-900/40 px-3 py-1.5 rounded-lg border border-blue-800/40">
            <Cloud className="w-4 h-4 text-sky-400" />
            <span>Cloud Ready</span>
          </div>
        </div>

        <div className="text-center md:text-right text-xs text-blue-300/80 font-medium">
          DigitalMinds – Empowering Schools in Zambia 🇿🇲
          <div className="text-[10px] text-blue-400/60 mt-0.5">PostgreSQL Supabase Backend & PWA Ready</div>
        </div>
      </div>
    </footer>
  );
}
