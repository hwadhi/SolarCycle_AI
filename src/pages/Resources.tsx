import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, GraduationCap, Award, HelpCircle, ChevronDown, CheckCircle, ShieldAlert, BookMarked, Scale } from 'lucide-react';

export default function Resources() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const guideChapters = [
    {
      title: 'PV Degradation Physics',
      badge: 'Scientific foundations',
      desc: 'Understand how and why solar modules degrade over decades in ambient settings.',
      details: [
        'Light-Induced Degradation (LID): Occurs in early months due to boron-oxygen defects in silicon wafers, reducing output by ~2-3%.',
        'Potential-Induced Degradation (PID): Caused by high voltage potential mismatches between cell grids and grounded frames, leaking system currents.',
        'Thermal Cycling Failures: Extreme cyclic expansion fractures thin solder joints, which triggers module busbar mismatch and localized thermal hotspot fires.'
      ]
    },
    {
      title: 'Solar Materials Reclamation Science',
      badge: 'Mineral Extraction Loop',
      desc: 'The chemical and thermal separation processes that reclaim high-purity minerals.',
      details: [
        'Mechanical Milling: Shuttles the glass sheet through structural crushers, recovering 95% of aluminum frames and bulk glass weight.',
        'Thermal Pyrolysis: Burns ethylene-vinyl acetate (EVA) laminates at 500°C to release silicon wafer layers from adhesion.',
        'Hydrometallurgical Refining: Reclaims high-purity silver electrodes and copper wiring using acid leaching and electro-winning.'
      ]
    }
  ];

  const regulations = [
    {
      title: 'US Inflation Reduction Act (IRA) Incentives',
      desc: 'Under current climate provisions, the IRA extends a 30% Residential Clean Energy Credit (Section 25D) for solar hardware, which now includes circular refurbishment costs.'
    },
    {
      title: 'State-Level Producer Responsibility Mandates',
      desc: 'California classification designates discarded solar modules as Universal Waste (hazardous due to trace lead/cadmium), mandating authorized PV handlers. Washington state mandates manufacturer-funded panel collection programs.'
    },
    {
      title: 'European WEEE Directives',
      desc: 'Waste Electrical and Electronic Equipment (WEEE) regulations mandate that 85% of PV module waste weight must be recovered, and 80% recycled, setting the gold global standard.'
    }
  ];

  const faqs = [
    {
      q: 'Why can general municipal recycling plants not process solar panels?',
      a: 'Solar modules are heavily encapsulated sandwich composites bonded by tough ethylene-vinyl acetate (EVA) plastics. Standard recycling facilities have no machinery for chemical delamination. Passing panels through bulk grinders simply contaminates general glass streams with heavy metals like lead and silicon.'
    },
    {
      q: 'Is it economically viable to recycle solar modules?',
      a: 'Reclaiming silicon cells and thin-film elements is extremely valuable. While raw aluminum is cheap, high-purity silver and copper recovered from internal gridlines command premium market prices, offsetting the chemical pyrolysis operation overhead.'
    },
    {
      q: 'How does SolarCycle AI calculate panel circularity scores?',
      a: 'The scoring engine audits physical anomalies (microcracks, frame warp) and compares current open-circuit voltages against historical nameplate maximum ratings. We deduct weight for physical fractures and calculate chemical density recovery margins based on actual module count, producing a score from 0-100.'
    },
    {
      q: 'How does re-using solar panels contribute to climate action (SDG 13)?',
      a: 'Manufacturing a single new silicon solar module generates roughly 400kg of lifecycle carbon dioxide. Re-using panels for secondary grid installations fully bypasses this carbon-heavy manufacturing cost, doubling the positive net carbon offset of clean solar energy.'
    }
  ];

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto flex flex-col gap-10">
        
        {/* TITLE HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-4">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-6.5 h-6.5" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Solar Education & Regulatory Hub</h2>
          <p className="text-sm text-zinc-400 mt-2">Explore the engineering science of photovoltaic degradation, mineral separation procedures, and national environmental mandates.</p>
        </div>

        {/* 1. EDUCATIONAL GUIDE STATIONS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guideChapters.map((ch, idx) => (
            <div key={idx} className="bg-zinc-900 border border-zinc-850 p-6 rounded-2xl flex flex-col justify-between hover:border-zinc-800 transition">
              <div>
                <span className="text-[10px] font-mono uppercase bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold tracking-wider leading-none">
                  {ch.badge}
                </span>
                <h3 className="text-md font-bold text-zinc-100 mt-3 mb-1.5">{ch.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed mb-4">{ch.desc}</p>
                
                <div className="flex flex-col gap-2.5 text-[11px] text-zinc-500 border-t border-zinc-850 pt-4">
                  {ch.details.map((det, i) => (
                    <div key={i} className="flex gap-2 items-start leading-relaxed">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{det}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 2. REGULATORY & GOVERNMENT SCHEMES */}
        <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-6">
            <Scale className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm uppercase font-mono tracking-wider text-zinc-200 font-bold">Government Schemes & Mandates</h3>
          </div>

          <div className="flex flex-col gap-5 text-xs">
            {regulations.map((reg, idx) => (
              <div key={idx} className="border-l-2 border-emerald-500 pl-4 py-1 leading-relaxed">
                <h4 className="font-bold text-zinc-200">{reg.title}</h4>
                <p className="text-zinc-450 mt-1.5">{reg.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3. FREQUENTLY ASKED QUESTIONS */}
        <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-6">
            <HelpCircle className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm uppercase font-mono tracking-wider text-zinc-200 font-bold">Frequently Asked Questions</h3>
          </div>

          <div className="flex flex-col gap-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="border border-zinc-850 rounded-xl overflow-hidden bg-zinc-950/20">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex justify-between items-center px-5 py-4 text-left font-bold text-xs text-zinc-200 hover:bg-zinc-900/40 transition focus:outline-none"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-xs text-zinc-400 leading-relaxed border-t border-zinc-850/40 bg-zinc-900/10">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. PRIVACY POLICY & TERMS SHORT CUTS */}
        <div className="border border-zinc-900 p-6 rounded-xl text-[11px] text-zinc-500 text-center leading-relaxed font-mono">
          <span className="block font-bold text-zinc-400 uppercase tracking-wider mb-2">SolarCycle AI Terms & Code of Ethics</span>
          We operate strictly in compliance with municipal clean energy disposal directives, hazardous waste transport codes, and private consumer database privacy parameters. All credentials, assessments, and physical metrics uploaded remain encrypted and server-secured.
        </div>

      </div>
    </div>
  );
}
