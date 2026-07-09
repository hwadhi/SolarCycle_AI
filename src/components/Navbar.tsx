import React, { useState } from 'react';
import { User } from '../types';
import { Sun, LogIn, LayoutDashboard, FileSpreadsheet, Recycle, GraduationCap, LogOut, Menu, X, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
}

export default function Navbar({ currentTab, setTab, user, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'landing', label: 'Home', icon: Sun, guestOnly: false },
    { id: 'resources', label: 'Education Hub', icon: GraduationCap, guestOnly: false },
    { id: 'recycle', label: 'Recycling Network', icon: Recycle, guestOnly: false },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, requiresAuth: true },
    { id: 'assess', label: 'New Assessment', icon: FileSpreadsheet, requiresAuth: true },
  ];

  const handleNavClick = (tabId: string) => {
    setTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 bg-zinc-900/90 backdrop-blur-md border-b border-zinc-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => handleNavClick('landing')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-950/40">
              <Sun className="w-5.5 h-5.5 text-zinc-950 stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <span className="text-md font-black tracking-tight bg-gradient-to-r from-white via-zinc-100 to-emerald-400 bg-clip-text text-transparent leading-none">
                SolarCycle AI
              </span>
              <span className="text-[9px] font-mono font-medium text-emerald-400 tracking-wider uppercase mt-0.5">
                Asset Circular Hub
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1.5">
            {navItems.map(item => {
              if (item.requiresAuth && !user) return null;
              if (item.guestOnly && user) return null;

              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-250 cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'hover:bg-zinc-800/80 text-zinc-300 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-zinc-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* User Auth Buttons / Profile Info */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 border-l border-zinc-800 pl-4">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold text-zinc-200 truncate max-w-[120px]">
                    {user.fullName}
                  </span>
                  <div className="flex items-center gap-1 justify-end">
                    {user.role === 'admin' ? (
                      <span className="flex items-center gap-0.5 text-[8px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1 rounded uppercase font-bold tracking-wider leading-none">
                        <ShieldCheck className="w-2.5 h-2.5" />
                        Admin
                      </span>
                    ) : (
                      <span className="text-[8px] font-mono bg-zinc-800 text-zinc-400 px-1 rounded uppercase font-bold tracking-wider leading-none">
                        Member
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={onLogout}
                  className="flex items-center gap-1.5 bg-zinc-800 hover:bg-rose-950/40 text-zinc-400 hover:text-rose-400 px-3 py-1.5 rounded-lg text-xs font-semibold border border-transparent hover:border-rose-900/30 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavClick('auth')}
                className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 px-4 py-2 rounded-lg text-xs font-bold text-zinc-950 shadow-md shadow-emerald-950/20 transition-all cursor-pointer"
              >
                <LogIn className="w-4.5 h-4.5 stroke-[2.5]" />
                Access Platform
              </button>
            )}
          </div>

          {/* Mobile Hamburguer Menu */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-zinc-950 border-t border-zinc-800/80 px-4 py-4 flex flex-col gap-2">
          {navItems.map(item => {
            if (item.requiresAuth && !user) return null;
            if (item.guestOnly && user) return null;

            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide text-left transition-all ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}

          {user ? (
            <div className="border-t border-zinc-800 pt-4 mt-2 flex flex-col gap-3">
              <div className="px-4">
                <span className="block text-xs font-bold text-zinc-200">{user.fullName}</span>
                <span className="block text-[10px] font-mono text-zinc-500 mt-0.5">{user.email}</span>
              </div>
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-xs font-semibold text-left text-rose-400 hover:bg-rose-950/20"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleNavClick('auth')}
              className="flex items-center justify-center gap-2 w-full mt-2 bg-emerald-500 text-zinc-950 font-bold px-4 py-2.5 rounded-lg text-xs shadow-md"
            >
              <LogIn className="w-4.5 h-4.5 stroke-[2.5]" />
              Access Platform
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
