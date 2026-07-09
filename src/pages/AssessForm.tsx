import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Check, ArrowRight, ArrowLeft, Loader2, FileText, Sparkles, Zap, Battery, HelpCircle } from 'lucide-react';
import { showToast } from '../components/Toast';
import { SolarAssessment } from '../types';

interface AssessFormProps {
  token: string | null;
  setTab: (tab: string) => void;
  onAssessmentCompleted?: (assessment: SolarAssessment) => void;
}

export default function AssessForm({ token, setTab, onAssessmentCompleted }: AssessFormProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  
  // Form States
  const [panelBrand, setPanelBrand] = useState('SunPower');
  const [panelModel, setPanelModel] = useState('Maxeon 3');
  const [capacityWatts, setCapacityWatts] = useState('400');
  const [quantity, setQuantity] = useState('10');
  
  const [purchaseYear, setPurchaseYear] = useState('2018');
  const [physicalCondition, setPhysicalCondition] = useState<'excellent' | 'good' | 'fair' | 'poor' | 'damaged'>('good');
  const [microcracks, setMicrocracks] = useState(false);
  const [discoloration, setDiscoloration] = useState(false);
  const [extremeWeatherExposure, setExtremeWeatherExposure] = useState(false);

  const [voltageReading, setVoltageReading] = useState('48');
  const [currentReading, setCurrentReading] = useState('8.5');

  // Completed result view
  const [assessmentResult, setAssessmentResult] = useState<SolarAssessment | null>(null);

  const handleNext = () => {
    // Validations per step
    if (step === 1) {
      if (!panelBrand || !panelModel || !capacityWatts || !quantity) {
        showToast('Please fill out all panel specification fields.', 'error');
        return;
      }
      const q = parseInt(quantity, 10);
      const c = parseInt(capacityWatts, 10);
      if (isNaN(q) || q <= 0) {
        showToast('Panel quantity must be a positive number.', 'error');
        return;
      }
      if (isNaN(c) || c <= 0) {
        showToast('Panel capacity must be a positive number.', 'error');
        return;
      }
    } else if (step === 2) {
      const yr = parseInt(purchaseYear, 10);
      if (isNaN(yr) || yr < 1980 || yr > 2026) {
        showToast('Please enter a valid purchase/manufacture year between 1980 and 2026.', 'error');
        return;
      }
    }
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      showToast('You must be signed in to perform assessments.', 'error');
      setTab('auth');
      return;
    }

    setLoading(true);
    setStep(4); // Show premium loader screen

    // Micro-timer cycling for immersive UX loader
    const loaders = [
      'Reading system specs and structural logs...',
      'De-serializing visual anomaly flags...',
      'Loading neural degradation matrices...',
      'Invoking server-side Google Gemini-2.5-Flash models...',
      'Synthesizing chemical material weight parameters...',
      'Completing lifecycle routing assessment...'
    ];

    let timerIdx = 0;
    setLoadingMessage(loaders[0]);
    const interval = setInterval(() => {
      timerIdx++;
      if (timerIdx < loaders.length) {
        setLoadingMessage(loaders[timerIdx]);
      }
    }, 1100);

    try {
      const response = await fetch('/api/assessments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          panelBrand,
          panelModel,
          capacityWatts,
          quantity,
          purchaseYear,
          physicalCondition,
          voltageReading,
          currentReading,
          microcracks,
          discoloration,
          extremeWeatherExposure
        })
      });

      const data = await response.json();
      clearInterval(interval);

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze asset');
      }

      showToast('AI analysis completed successfully!', 'success');
      setAssessmentResult(data);
      if (onAssessmentCompleted) {
        onAssessmentCompleted(data);
      }
    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      showToast(err.message || 'Error occurred during AI analysis.', 'error');
      setStep(3); // return to edit screen
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setAssessmentResult(null);
    setPanelBrand('SunPower');
    setPanelModel('Maxeon 3');
    setCapacityWatts('400');
    setQuantity('10');
    setPurchaseYear('2018');
    setPhysicalCondition('good');
    setMicrocracks(false);
    setDiscoloration(false);
    setExtremeWeatherExposure(false);
    setVoltageReading('48');
    setCurrentReading('8.5');
  };

  return (
    <div className="bg-zinc-950 text-white min-h-[85vh] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* PROGRESS STEP BAR (Hide if result or loader is showing) */}
        {step <= 3 && (
          <div className="mb-10">
            <div className="flex items-center justify-between max-w-md mx-auto relative">
              <div className="absolute inset-x-0 h-0.5 bg-zinc-850 top-1/2 -translate-y-1/2 z-0" />
              
              {[1, 2, 3].map(num => (
                <div key={num} className="z-10 flex flex-col items-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-mono font-bold border transition ${
                      step >= num
                        ? 'bg-emerald-500 border-emerald-400 text-zinc-950 font-black shadow-lg shadow-emerald-950/20'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                    }`}
                  >
                    {step > num ? <Check className="w-4.5 h-4.5 stroke-[3]" /> : num}
                  </div>
                  <span className={`text-[10px] mt-1.5 font-bold uppercase tracking-wider ${step >= num ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {num === 1 ? 'Specs' : num === 2 ? 'Condition' : 'Diagnostics'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WIZARD SCREENS */}
        <AnimatePresence mode="wait">
          
          {/* STEP 1: BASE MODULE SPECIFICATIONS */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl"
            >
              <div className="flex items-center gap-2.5 mb-6 text-emerald-400">
                <Sun className="w-6 h-6 stroke-[2.5]" />
                <h3 className="text-lg font-black text-white uppercase tracking-tight">Step 1: Base Specs</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Panel Brand</label>
                  <select
                    value={panelBrand}
                    onChange={(e) => setPanelBrand(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 text-zinc-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-0"
                  >
                    <option value="SunPower">SunPower (Maxeon)</option>
                    <option value="Canadian Solar">Canadian Solar</option>
                    <option value="JinkoSolar">JinkoSolar</option>
                    <option value="Trina Solar">Trina Solar</option>
                    <option value="Longi Green Energy">Longi Green Energy</option>
                    <option value="First Solar">First Solar</option>
                    <option value="REC Group">REC Group</option>
                    <option value="Other / Generic">Other / Generic Manufacturer</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Panel Model Name</label>
                  <input
                    type="text"
                    value={panelModel}
                    onChange={(e) => setPanelModel(e.target.value)}
                    placeholder="e.g. Maxeon 3 / CS6K"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none transition text-zinc-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Nameplate Capacity (Watts per module)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={capacityWatts}
                      onChange={(e) => setCapacityWatts(e.target.value)}
                      placeholder="e.g. 350"
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg pl-3.5 pr-10 py-2.5 text-sm focus:outline-none transition text-zinc-100"
                    />
                    <span className="absolute right-3.5 inset-y-0 flex items-center text-xs font-mono text-zinc-500">W</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Quantity of Modules</label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 24"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none transition text-zinc-100"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex items-center gap-1.5 bg-emerald-500 text-zinc-950 hover:bg-emerald-400 px-6 py-2.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: MECHANICAL & PHYSICAL CONDITION */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl"
            >
              <div className="flex items-center gap-2.5 mb-6 text-emerald-400">
                <Battery className="w-6 h-6 stroke-[2.5]" />
                <h3 className="text-lg font-black text-white uppercase tracking-tight">Step 2: Physical Condition</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Purchase / Installation Year</label>
                  <input
                    type="number"
                    value={purchaseYear}
                    onChange={(e) => setPurchaseYear(e.target.value)}
                    min="1980"
                    max="2026"
                    placeholder="e.g. 2015"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none transition text-zinc-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Physical Assessment Grading</label>
                  <select
                    value={physicalCondition}
                    onChange={(e: any) => setPhysicalCondition(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 text-zinc-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-0"
                  >
                    <option value="excellent">Excellent (No defects, visually brand new)</option>
                    <option value="good">Good (Minor frame dust/wear, cells intact)</option>
                    <option value="fair">Fair (Visual grid discoloration, scratch on glass)</option>
                    <option value="poor">Poor (Visible frame warp, backsheet chalking)</option>
                    <option value="damaged">Damaged (Shattered glass, cell hotspots)</option>
                  </select>
                </div>
              </div>

              {/* Checkbox anomalies */}
              <div className="mt-8 bg-zinc-950/40 p-5 rounded-xl border border-zinc-800 flex flex-col gap-4">
                <span className="block text-[11px] font-mono text-zinc-400 uppercase font-semibold">Anomalies Detected</span>
                
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={microcracks}
                    onChange={(e) => setMicrocracks(e.target.checked)}
                    className="w-4 h-4 rounded border-zinc-800 text-emerald-500 bg-zinc-900 mt-0.5 focus:ring-0"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-zinc-200">Microcracks in cells</span>
                    <span className="block text-[10px] text-zinc-500 mt-0.5">Micro-fractures on cell sheets caused by wind pressure or vibration.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={discoloration}
                    onChange={(e) => setDiscoloration(e.target.checked)}
                    className="w-4 h-4 rounded border-zinc-800 text-emerald-500 bg-zinc-900 mt-0.5 focus:ring-0"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-zinc-200">Gridline yellowing / discoloration</span>
                    <span className="block text-[10px] text-zinc-500 mt-0.5">Encapsulant discoloration usually showing cell busbar grid browning.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extremeWeatherExposure}
                    onChange={(e) => setExtremeWeatherExposure(e.target.checked)}
                    className="w-4 h-4 rounded border-zinc-800 text-emerald-500 bg-zinc-900 mt-0.5 focus:ring-0"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-zinc-200">Extreme Weather Impact</span>
                    <span className="block text-[10px] text-zinc-500 mt-0.5">Direct severe weather exposure like severe hail stones, lightning strikes, or heavy snow loads.</span>
                  </div>
                </label>
              </div>

              <div className="mt-8 flex justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-xs font-bold transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex items-center gap-1.5 bg-emerald-500 text-zinc-950 hover:bg-emerald-400 px-6 py-2.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: ELECTRICAL DIAGNOSTICS */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl"
            >
              <div className="flex items-center gap-2.5 mb-6 text-emerald-400">
                <Zap className="w-6 h-6 stroke-[2.5]" />
                <h3 className="text-lg font-black text-white uppercase tracking-tight">Step 3: Electrical Performance</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Tested Open-Circuit Voltage (Voc)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={voltageReading}
                      onChange={(e) => setVoltageReading(e.target.value)}
                      placeholder="e.g. 45"
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg pl-3.5 pr-10 py-2.5 text-sm focus:outline-none transition text-zinc-100"
                    />
                    <span className="absolute right-3.5 inset-y-0 flex items-center text-xs font-mono text-zinc-500">Volts</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Tested Short-Circuit Current (Isc)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={currentReading}
                      onChange={(e) => setCurrentReading(e.target.value)}
                      placeholder="e.g. 9.1"
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg pl-3.5 pr-10 py-2.5 text-sm focus:outline-none transition text-zinc-100"
                    />
                    <span className="absolute right-3.5 inset-y-0 flex items-center text-xs font-mono text-zinc-500">Amps</span>
                  </div>
                </div>
              </div>

              {/* Guidance Info Card */}
              <div className="mt-8 bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10 flex gap-3 text-xs leading-relaxed text-zinc-350">
                <HelpCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-zinc-200 block">How to find these ratings?</span>
                  If Voc/Isc measurements are unknown, keep the default values (which represent a healthy standard residential array). Multimeter testing can be conducted under bright sunlight by disconnecting individual panel cables.
                </div>
              </div>

              <div className="mt-8 flex justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-xs font-bold transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-emerald-400 text-zinc-950 font-extrabold px-7 py-3 rounded-lg text-xs cursor-pointer shadow-md"
                >
                  <Sparkles className="w-4 h-4 stroke-[2.5]" />
                  Analyze Panel Lifecycle
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: LOADING SCREEN (AI processing) */}
          {step === 4 && !assessmentResult && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-16 shadow-xl text-center flex flex-col items-center justify-center min-h-[350px]"
            >
              <div className="relative mb-6">
                <Loader2 className="w-14 h-14 text-emerald-400 animate-spin" />
                <Sparkles className="w-5 h-5 text-amber-400 absolute top-0 right-0 animate-bounce" />
              </div>

              <h4 className="text-md font-bold text-white mb-2 uppercase tracking-wide">
                Executing SolarCycle AI Analytics
              </h4>
              
              <motion.div
                key={loadingMessage}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-zinc-400 font-mono italic max-w-sm"
              >
                {loadingMessage}
              </motion.div>

              <div className="mt-8 w-full max-w-xs bg-zinc-950 h-1.5 rounded-full overflow-hidden border border-zinc-800/60">
                <div className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full w-[80%] rounded-full animate-pulse" />
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {/* RESULTS SUMMARY CARDS (After creation, shown instantly in-form with action to view full report) */}
        {assessmentResult && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl flex flex-col gap-6"
          >
            <div className="text-center pb-4 border-b border-zinc-850">
              <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto mb-3 border border-emerald-500/20">
                <Check className="w-6 h-6 stroke-[2.5]" />
              </div>
              <h3 className="text-xl font-extrabold text-white">AI Analysis Finished!</h3>
              <p className="text-xs text-zinc-500 mt-1">Lifecycle diagnostics processed successfully for your {assessmentResult.panelBrand} panels.</p>
            </div>

            {/* Core Metrics Dials */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-zinc-950/60 p-4 border border-zinc-800/80 rounded-xl text-center">
                <span className="block text-[10px] uppercase font-mono text-zinc-500 tracking-wider font-semibold">AI Recommendation</span>
                <span className="block text-md font-extrabold text-emerald-400 uppercase tracking-tight mt-1">
                  {assessmentResult.recommendation}
                </span>
                <span className="block text-[9px] text-zinc-500 mt-1">Confidence: {assessmentResult.confidenceScore}%</span>
              </div>

              <div className="bg-zinc-950/60 p-4 border border-zinc-800/80 rounded-xl text-center">
                <span className="block text-[10px] uppercase font-mono text-zinc-500 tracking-wider font-semibold">Remaining Useful Life</span>
                <span className="block text-md font-extrabold text-zinc-200 mt-1">
                  {assessmentResult.estimatedRemainingLife} Years
                </span>
                <span className="block text-[9px] text-zinc-500 mt-1">Based on visual/electrical tests</span>
              </div>

              <div className="bg-zinc-950/60 p-4 border border-zinc-800/80 rounded-xl text-center">
                <span className="block text-[10px] uppercase font-mono text-zinc-500 tracking-wider font-semibold">Carbon Savings</span>
                <span className="block text-md font-extrabold text-amber-400 mt-1">
                  {assessmentResult.carbonSavingsKg.toLocaleString()} kg
                </span>
                <span className="block text-[9px] text-zinc-500 mt-1">Equivalent of CO2 offset</span>
              </div>
            </div>

            {/* Explanation box */}
            <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800 text-xs text-zinc-400 leading-relaxed">
              <span className="block text-xs font-bold text-zinc-200 mb-1.5 uppercase font-mono text-[10px] tracking-wider text-emerald-400">Technical Overview</span>
              {assessmentResult.analysisExplanation}
            </div>

            {/* Dynamic Button triggers */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <button
                onClick={() => setTab(`report_${assessmentResult.id}`)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 rounded-lg text-xs cursor-pointer shadow"
              >
                <FileText className="w-4.5 h-4.5" />
                View Full Sustainability Audit Report
              </button>
              <button
                onClick={resetForm}
                className="bg-zinc-800 hover:bg-zinc-750 text-zinc-300 px-6 py-3 rounded-lg text-xs font-bold cursor-pointer"
              >
                New Assessment
              </button>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
