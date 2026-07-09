import React from 'react';
import { Sun, ShieldAlert, HeartHandshake, Leaf } from 'lucide-react';

interface FooterProps {
  setTab: (tab: string) => void;
}

export default function Footer({ setTab }: FooterProps) {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 text-zinc-400 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand & Purpose */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <Sun className="w-4.5 h-4.5 text-zinc-950 stroke-[2.5]" />
            </div>
            <span className="text-sm font-black tracking-tight text-white">
              SolarCycle AI
            </span>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed">
            The intelligent solar asset lifecycle management platform. Driving circular economy reclamation pathways for photovoltaic components worldwide.
          </p>
          <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-emerald-400/80 font-mono">
            <Leaf className="w-3.5 h-3.5" />
            Empowering the Global Energy Grid
          </div>
        </div>

        {/* SDG Compliance */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
            UN SDG Alignment
          </span>
          <div className="flex flex-col gap-2 text-xs">
            <div className="flex gap-2">
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 h-fit">SDG 7</span>
              <span className="text-zinc-500">Affordable & Clean Energy</span>
            </div>
            <div className="flex gap-2">
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 h-fit">SDG 12</span>
              <span className="text-zinc-500">Responsible Consumption</span>
            </div>
            <div className="flex gap-2">
              <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 h-fit">SDG 13</span>
              <span className="text-zinc-500">Global Climate Action</span>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
            Platform Pages
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button onClick={() => setTab('landing')} className="text-left hover:text-white transition">Home</button>
            <button onClick={() => setTab('resources')} className="text-left hover:text-white transition">Education Hub</button>
            <button onClick={() => setTab('recycle')} className="text-left hover:text-white transition">Recycling Network</button>
            <button onClick={() => setTab('dashboard')} className="text-left hover:text-white transition">My Dashboard</button>
            <button onClick={() => setTab('assess')} className="text-left hover:text-white transition">Assessment Form</button>
          </div>
        </div>

        {/* Professional Support / Footer Badges */}
        <div className="flex flex-col gap-3 text-xs">
          <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
            Enterprise Certification
          </span>
          <p className="text-zinc-500 leading-relaxed text-[11px]">
            Fully compliant with local recycling directories, WEEE directives, and solar manufacturing waste standards.
          </p>
          <div className="flex flex-wrap gap-2 mt-1">
            <span className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-1 rounded text-[9px] font-mono">
              <HeartHandshake className="w-3 h-3 text-emerald-400" />
              SaaS Approved
            </span>
            <span className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-1 rounded text-[9px] font-mono">
              <ShieldAlert className="w-3 h-3 text-amber-400" />
              WEEE Directive
            </span>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-zinc-500">
        <div>
          &copy; {new Date().getFullYear()} SolarCycle AI. Created as a sustainable development initiative.
        </div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-white transition">Privacy Policy</a>
          <a href="#" className="hover:text-white transition">Terms & Conditions</a>
          <a href="#" className="hover:text-white transition">Security Standards</a>
        </div>
      </div>
    </footer>
  );
}
