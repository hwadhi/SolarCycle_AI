import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sun, 
  ArrowLeft, 
  Printer, 
  Leaf, 
  ShieldCheck, 
  CheckCircle2, 
  Battery, 
  CircleDot, 
  Sparkles,
  TreePine,
  Fuel,
  Home
} from 'lucide-react';
import { showToast } from '../components/Toast';
import { SolarAssessment } from '../types';

interface SingleReportProps {
  assessmentId: string;
  token: string | null;
  setTab: (tab: string) => void;
}

export default function SingleReport({ assessmentId, token, setTab }: SingleReportProps) {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<any | null>(null);

  const fetchReport = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/assessments/${assessmentId}/report`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to fetch sustainability report');

      const data = await res.json();
      setReport(data);
    } catch (err: any) {
      showToast(err.message || 'Error fetching report details', 'error');
      setTab('dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [assessmentId, token]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="bg-zinc-950 text-white min-h-[80vh] flex flex-col items-center justify-center">
        <Printer className="w-10 h-10 text-emerald-400 animate-pulse mb-4" />
        <span className="text-xs font-mono tracking-wider uppercase text-zinc-500">
          Synthesizing audit report structure...
        </span>
      </div>
    );
  }

  if (!report) return null;

  const asm: SolarAssessment = report.assessment;
  const envEq = report.environmentalEquivalents;

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-10 px-4 sm:px-6 lg:px-8 print:bg-white print:text-zinc-900 print:p-0">
      
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* BACK / ACTION CONTROLS (Hidden in native print) */}
        <div className="flex justify-between items-center print:hidden border-b border-zinc-900 pb-4">
          <button
            onClick={() => setTab('dashboard')}
            className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-zinc-800 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition shadow"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF Report
          </button>
        </div>

        {/* PRINTABLE BODY SHEET */}
        <div className="bg-zinc-900 border border-zinc-850 p-8 sm:p-12 rounded-3xl shadow-xl print:bg-white print:border-none print:p-0 print:shadow-none">
          
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-850/80 pb-8 print:border-zinc-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center print:bg-none print:text-zinc-900">
                <Sun className="w-6.5 h-6.5 text-zinc-950 print:text-zinc-900" />
              </div>
              <div>
                <h1 className="text-xl font-black text-white print:text-zinc-950">SOLARCYCLE AI</h1>
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-extrabold print:text-zinc-500">
                  Photovoltaic Sustainability Audit
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right font-mono text-[10px] text-zinc-400 print:text-zinc-500">
              <span className="block">Audit ID: <b className="text-zinc-200 print:text-zinc-900">{asm.id.toUpperCase()}</b></span>
              <span className="block mt-1">Generated: {new Date(asm.createdAt).toLocaleString()}</span>
              <span className="block mt-1">Status: <b className="text-emerald-400 print:text-emerald-600">CERTIFIED CIRCULAR</b></span>
            </div>
          </div>

          {/* Core Panel Specs & Diagnosis Result */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            
            {/* Spec Details Card */}
            <div className="bg-zinc-950/40 border border-zinc-850 p-6 rounded-2xl print:bg-zinc-50 print:border-zinc-200">
              <span className="block text-[10px] font-mono uppercase text-zinc-500 tracking-wider font-semibold">Asset Specification</span>
              
              <div className="mt-4 flex flex-col gap-3 text-xs">
                <div>
                  <span className="text-zinc-500 block">Manufacturer / Brand</span>
                  <span className="font-bold text-zinc-200 print:text-zinc-900">{asm.panelBrand}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Model Configuration</span>
                  <span className="font-bold text-zinc-200 print:text-zinc-900">{asm.panelModel}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-zinc-500 block">Rating</span>
                    <span className="font-bold text-zinc-200 print:text-zinc-900">{asm.capacityWatts} W</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Quantity</span>
                    <span className="font-bold text-zinc-200 print:text-zinc-900">{asm.quantity} modules</span>
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500 block">Manufacture / Purchase Year</span>
                  <span className="font-bold text-zinc-200 print:text-zinc-900 font-mono">{asm.purchaseYear}</span>
                </div>
              </div>
            </div>

            {/* Electrical Status Card */}
            <div className="bg-zinc-950/40 border border-zinc-850 p-6 rounded-2xl print:bg-zinc-50 print:border-zinc-200">
              <span className="block text-[10px] font-mono uppercase text-zinc-500 tracking-wider font-semibold">Tested Electrical Diagnostics</span>
              
              <div className="mt-4 flex flex-col gap-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-zinc-500 block">Open Voltage Voc</span>
                    <span className="font-bold text-zinc-200 print:text-zinc-900 font-mono">{asm.voltageReading} V</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Tested Current Isc</span>
                    <span className="font-bold text-zinc-200 print:text-zinc-900 font-mono">{asm.currentReading} A</span>
                  </div>
                </div>

                <div className="border-t border-zinc-850/60 my-1 pt-3 print:border-zinc-200">
                  <span className="block text-[10px] uppercase font-mono text-zinc-500 font-semibold mb-2">Anomaly Registry</span>
                  <div className="flex flex-col gap-2 text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Microcracks:</span>
                      <span className={`font-bold font-mono ${asm.microcracks ? 'text-rose-400 print:text-rose-600' : 'text-emerald-400 print:text-emerald-600'}`}>
                        {asm.microcracks ? 'YES' : 'NONE'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Yellowing / Discoloration:</span>
                      <span className={`font-bold font-mono ${asm.discoloration ? 'text-rose-400 print:text-rose-600' : 'text-emerald-400 print:text-emerald-600'}`}>
                        {asm.discoloration ? 'YES' : 'NONE'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Weather impact:</span>
                      <span className={`font-bold font-mono ${asm.extremeWeatherExposure ? 'text-rose-400 print:text-rose-600' : 'text-emerald-400 print:text-emerald-600'}`}>
                        {asm.extremeWeatherExposure ? 'YES' : 'NONE'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Core AI Decisions */}
            <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-2xl flex flex-col justify-between print:bg-emerald-50 print:border-emerald-200">
              <div>
                <div className="flex items-center gap-1.5 text-emerald-400 print:text-emerald-600">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold">Circular Recommendation</span>
                </div>
                
                <div className="mt-4">
                  <span className="block text-2xl font-black text-emerald-400 uppercase tracking-tight print:text-emerald-600">
                    {asm.recommendation}
                  </span>
                  <span className="block text-[11px] text-zinc-400 mt-1 print:text-zinc-600">
                    RUL Prediction: <b>{asm.estimatedRemainingLife} Years</b>
                  </span>
                </div>
              </div>

              <div className="border-t border-emerald-500/10 pt-4 mt-4 flex items-center justify-between text-[11px] text-zinc-400 print:border-emerald-200 print:text-zinc-700">
                <span>Circularity Rating:</span>
                <span className="font-mono font-bold text-emerald-400 print:text-emerald-600">{asm.circularScore} / 100</span>
              </div>
            </div>

          </div>

          {/* AI Explanation Paragraph */}
          <div className="mt-8 bg-zinc-950/60 border border-zinc-850 p-6 rounded-2xl print:bg-zinc-50 print:border-zinc-200 leading-relaxed text-xs text-zinc-300 print:text-zinc-700">
            <span className="block font-mono text-[10px] uppercase text-zinc-500 font-bold mb-2">Detailed Diagnostics Analysis</span>
            {asm.analysisExplanation}
          </div>

          {/* Reclaimed Materials Composition list */}
          <div className="mt-8">
            <h3 className="text-xs uppercase font-mono text-zinc-400 tracking-wider font-extrabold print:text-zinc-600 mb-4">
              Material Recovery Yields (Closed-Loop Decomposition)
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Glass Material', val: asm.materialsBreakdown.glassKg, unit: 'kg', sub: '75% yield' },
                { label: 'Aluminum Frame', val: asm.materialsBreakdown.aluminumKg, unit: 'kg', sub: '10% yield' },
                { label: 'Silicon Cells', val: asm.materialsBreakdown.siliconKg, unit: 'kg', sub: '4% yield' },
                { label: 'Copper Conductors', val: asm.materialsBreakdown.copperKg, unit: 'kg', sub: '1% yield' },
                { label: 'Silver Gridlines', val: asm.materialsBreakdown.silverKg, unit: 'kg', sub: '0.15% yield' }
              ].map((m, idx) => (
                <div key={idx} className="bg-zinc-950/40 border border-zinc-850/80 p-4 rounded-xl text-center print:bg-zinc-50 print:border-zinc-200">
                  <span className="block text-[9px] text-zinc-500 truncate">{m.label}</span>
                  <span className="block text-md font-extrabold text-zinc-200 print:text-zinc-950 font-mono mt-1">
                    {m.val.toLocaleString()} {m.unit}
                  </span>
                  <span className="block text-[8px] text-zinc-500 font-mono mt-0.5">{m.sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action recommended pathways */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-zinc-850/80 pt-8 print:border-zinc-200">
            
            <div>
              <h3 className="text-xs uppercase font-mono text-zinc-400 tracking-wider font-extrabold print:text-zinc-600 mb-4">
                Recommended Circular action plan
              </h3>
              <div className="flex flex-col gap-3 text-xs leading-relaxed text-zinc-350 print:text-zinc-700">
                {asm.recommendedActionPlan.map((action, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-[9px] font-mono shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{action}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Carbon Offset Equivalents cards */}
            <div className="bg-zinc-950/40 border border-zinc-850/80 p-6 rounded-2xl print:bg-zinc-50 print:border-zinc-200">
              <h3 className="text-xs uppercase font-mono text-zinc-500 tracking-wider font-bold mb-4">
                Environmental offset equivalents
              </h3>

              <div className="flex flex-col gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                    <TreePine className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Tree seedlings absorbed CO2 for 10 yrs</span>
                    <span className="font-extrabold text-zinc-200 print:text-zinc-950">{envEq.treeYearsPlanted.toLocaleString()} Tree-Years</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                    <Fuel className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Gallons of gasoline avoided</span>
                    <span className="font-extrabold text-zinc-200 print:text-zinc-950">{envEq.gasolineGallonsAvoided.toLocaleString()} Gallons</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0">
                    <Home className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Average residential homes powered for 1 year</span>
                    <span className="font-extrabold text-zinc-200 print:text-zinc-950">{envEq.homesPoweredForOneYear.toLocaleString()} Homes</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* United nations SDG definitions list */}
          <div className="mt-8 border-t border-zinc-850/80 pt-8 print:border-zinc-200">
            <h3 className="text-xs uppercase font-mono text-zinc-400 tracking-wider font-extrabold print:text-zinc-600 mb-4">
              UN Sustainable Development compliance registry
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {report.unitedNationsGoals.map((goal: any, index: number) => (
                <div key={index} className="bg-zinc-950/20 p-4 border border-zinc-850/60 rounded-xl text-xs print:border-zinc-200 print:bg-white">
                  <span className="block font-mono text-[9px] text-emerald-400 font-extrabold mb-1.5">{goal.sdg}</span>
                  <p className="text-[10px] text-zinc-500 leading-relaxed">{goal.reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sponsor and print footer */}
          <div className="mt-12 pt-6 border-t border-zinc-850/60 flex justify-between items-center text-[9px] font-mono text-zinc-500 print:border-zinc-300">
            <span>SolarCycle AI Network Standards</span>
            <span>Document verification: certified-circ-v1</span>
          </div>

        </div>

      </div>
    </div>
  );
}
