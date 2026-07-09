import React from 'react';
import { motion } from 'motion/react';
import { Sun, Leaf, BatteryCharging, ShieldAlert, Award, ChevronRight, Activity, ArrowUpRight, Check } from 'lucide-react';

interface LandingProps {
  setTab: (tab: string) => void;
  user: any;
}

export default function Landing({ setTab, user }: LandingProps) {
  
  const stats = [
    { number: '10M+', label: 'Tons of PV Waste by 2030' },
    { number: '95%', label: 'Silicon & Glass Reclaimable' },
    { number: '400 kg', label: 'CO2 Saved Per Panel Reused' },
    { number: '25 Yrs', label: 'Typical Panel Warranty Limit' }
  ];

  const features = [
    {
      title: 'AI Remaining Useful Life',
      desc: 'Predict the accurate remaining life of your solar panels using visual physical inputs and tested electrical voltage measurements.',
      icon: Activity
    },
    {
      title: 'Optimal Circular Pathways',
      desc: 'Direct AI recommendation engine indicating whether to repair, reuse, refurbish, recycle, or dispose of solar assets.',
      icon: BatteryCharging
    },
    {
      title: 'Carbon Offset Analytics',
      desc: 'Quantify your exact sustainability savings. Receive full reports demonstrating CO2 reductions and raw material recovery weights.',
      icon: Leaf
    },
    {
      title: 'National Recycling Directory',
      desc: 'Connect with a verified regional network of certified PV material reclamation centers mapped precisely to your state.',
      icon: Award
    }
  ];

  const sdgs = [
    {
      goal: 'SDG 7',
      title: 'Affordable & Clean Energy',
      color: 'from-amber-400 to-amber-500',
      textColor: 'text-amber-400',
      desc: 'Extends clean generation across communities by qualifying second-life Tier-2 refurbished panels for off-grid and agricultural setups.'
    },
    {
      goal: 'SDG 12',
      title: 'Responsible Production',
      color: 'from-emerald-500 to-emerald-600',
      textColor: 'text-emerald-400',
      desc: 'Promotes closed-loop manufacturing by reclaiming critical raw minerals—high-purity silicon, silver, aluminum—preventing toxic landfilling.'
    },
    {
      goal: 'SDG 13',
      title: 'Climate Action',
      color: 'from-sky-500 to-sky-600',
      textColor: 'text-sky-400',
      desc: 'Directly monitors and eliminates millions of tons of scope-3 carbon emissions by displacing new module extraction with circular re-use.'
    }
  ];

  return (
    <div className="bg-zinc-950 text-white min-h-screen">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-20 pb-28 px-4 sm:px-6 lg:px-8">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-12 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute top-24 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10 flex flex-col items-center">
          
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-full text-[11px] font-mono text-emerald-400 uppercase font-semibold tracking-wider mb-6"
          >
            <Sun className="w-3.5 h-3.5" />
            Empowering Solar Asset Sustainability
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-black tracking-tight leading-none text-zinc-100"
          >
            Powering the Circular Economy <br />
            <span className="bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-500 bg-clip-text text-transparent">
              for End-of-Life Solar Assets
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-sm sm:text-lg text-zinc-400 max-w-3xl leading-relaxed"
          >
            Millions of solar panels are reaching warranty limits. SolarCycle AI uses Google Gemini to audit, score, and route PV assets—recommending Reuse, Repair, Refurbishment, or certified Recycling.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-10 flex flex-wrap justify-center gap-4 w-full"
          >
            {user ? (
              <button
                onClick={() => setTab('assess')}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-400 text-zinc-950 font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-emerald-950/20 hover:scale-102 transition cursor-pointer text-sm"
              >
                Start Solar Asset Assessment
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => setTab('auth')}
                  className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-400 text-zinc-950 font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-emerald-950/20 hover:scale-102 transition cursor-pointer text-sm"
                >
                  Access Free Assessment Portal
                  <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                </button>
                <button
                  onClick={() => setTab('resources')}
                  className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white px-7 py-3.5 rounded-xl transition cursor-pointer text-sm"
                >
                  Learn Recycling Physics
                </button>
              </>
            )}
          </motion.div>

        </div>
      </section>

      {/* 2. REAL-WORLD CRISIS STATISTICS */}
      <section className="bg-zinc-900/60 border-y border-zinc-900 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-xs uppercase tracking-widest font-mono text-emerald-400 font-bold">The Photovoltaic Waste Crisis</h2>
            <p className="text-xl font-bold mt-2 text-zinc-200">Quantifying the urgency of solar asset circularity</p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {stats.map((st, idx) => (
              <div key={idx} className="bg-zinc-950/40 border border-zinc-800/80 p-6 rounded-2xl text-center">
                <span className="block text-3xl sm:text-4xl font-extrabold text-white font-mono leading-none bg-gradient-to-r from-amber-400 to-emerald-400 bg-clip-text text-transparent">
                  {st.number}
                </span>
                <span className="block text-xs text-zinc-400 mt-2 font-medium">
                  {st.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. UNITED NATIONS SDG ALIGNMENT */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold">
            Sustainable Development Goals
          </span>
          <h2 className="text-3xl font-black mt-3 text-zinc-100">
            Driven by Global UN Objectives
          </h2>
          <p className="text-sm text-zinc-400 mt-3">
            SolarCycle AI isn't just a waste tracker. We explicitly align our workflows to satisfy three critical United Nations Sustainable Development Goals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {sdgs.map((sdg, idx) => (
            <div key={idx} className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-8 relative overflow-hidden flex flex-col justify-between group hover:border-zinc-700 transition duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br opacity-[0.03] group-hover:opacity-[0.08] transition rounded-bl-full" />
              
              <div>
                <span className={`inline-block font-mono text-xs font-black uppercase px-2 py-1 rounded-md mb-4 bg-zinc-800 ${sdg.textColor}`}>
                  {sdg.goal}
                </span>
                <h3 className="text-lg font-bold text-zinc-100 mb-2">
                  {sdg.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {sdg.desc}
                </p>
              </div>

              <div className="flex items-center gap-1.5 mt-6 text-xs font-bold text-zinc-300">
                <span>Core Target Integration</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PLATFORM CORE FEATURES */}
      <section className="bg-zinc-900/30 border-t border-zinc-900 py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xs uppercase tracking-widest font-mono text-emerald-400 font-bold">Comprehensive Capabilities</h2>
            <p className="text-3xl font-black mt-2 text-zinc-100">Intelligent Lifecycle Solutions</p>
            <p className="text-xs text-zinc-500 mt-2">Every feature necessary for enterprise solar developers, residential owners, and recycling coordinators.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="flex gap-4 p-6 bg-zinc-950/40 border border-zinc-800/60 rounded-2xl hover:border-zinc-800 transition">
                  <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-emerald-400 border border-zinc-800 shrink-0 shadow">
                    <Icon className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <h3 className="text-md font-bold text-zinc-200 mb-1">{feat.title}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. DUAL CTA SECTION */}
      <section className="py-24 px-4 max-w-5xl mx-auto text-center relative overflow-hidden">
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800/80 p-12 sm:p-16 rounded-3xl relative z-10">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to audit your solar modules?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-4 max-w-xl mx-auto">
            Sign up in 30 seconds, choose your brand model, and utilize Gemini-powered solar asset intelligence to generate downloadable PDF reports.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
            {user ? (
              <button
                onClick={() => setTab('assess')}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-8 py-3.5 rounded-xl text-xs cursor-pointer shadow"
              >
                Go to Assessment Console
              </button>
            ) : (
              <>
                <button
                  onClick={() => setTab('auth')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-8 py-3.5 rounded-xl text-xs cursor-pointer shadow"
                >
                  Create Your Free Account
                </button>
                <button
                  onClick={() => setTab('recycle')}
                  className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white px-8 py-3.5 rounded-xl text-xs transition cursor-pointer"
                >
                  Locate Recycling Facilities
                </button>
              </>
            )}
          </div>

          {/* Value Checklist */}
          <div className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[11px] font-mono text-zinc-400">
            <span className="flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-400" /> Free Tier Available
            </span>
            <span className="flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-400" /> Gemini-Driven Decisions
            </span>
            <span className="flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-400" /> Printable PDF Audits
            </span>
          </div>
        </div>
      </section>

    </div>
  );
}
