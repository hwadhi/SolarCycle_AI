import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Sun,
  Activity,
  Battery,
  Leaf,
  Award,
  Bell,
  Trash2,
  FileText,
  Search,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  Database
} from 'lucide-react';
import { showToast } from '../components/Toast';
import { DashboardStats, SolarAssessment, SystemNotification, User } from '../types';
import { BarChart, LineChart, DonutChart, ScoreGauge } from '../components/CustomCharts';

interface DashboardProps {
  token: string | null;
  user: User | null;
  setTab: (tab: string) => void;
}

export default function Dashboard({ token, user, setTab }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [assessments, setAssessments] = useState<SolarAssessment[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRec, setFilterRec] = useState('all');

  const fetchData = async () => {
    if (!token) return;
    try {
      setLoading(true);

      // Parallelize API fetches
      const [statsRes, assessRes, ntfRes] = await Promise.all([
        fetch('/api/stats', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/assessments', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/notifications', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      if (!statsRes.ok || !assessRes.ok || !ntfRes.ok) {
        throw new Error('Failed to retrieve dashboard metrics from the cloud API.');
      }

      const statsData = await statsRes.json();
      const assessData = await assessRes.json();
      const ntfData = await ntfRes.json();

      setStats(statsData);
      setAssessments(assessData);
      setNotifications(ntfData);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Error synchronization with backend database.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleDeleteAssessment = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!token || !window.confirm('Are you sure you want to delete this assessment record permanently?')) return;

    try {
      const res = await fetch(`/api/assessments/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to delete assessment');

      showToast('Assessment record deleted.', 'success');
      // Refresh local state
      setAssessments(prev => prev.filter(a => a.id !== id));
      fetchData(); // reload charts
    } catch (err: any) {
      showToast(err.message || 'Error deleting assessment.', 'error');
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to mark read');
      
      // Update local state
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  // Filter local assessments list
  const filteredAssessments = assessments.filter(a => {
    const matchesSearch = 
      a.panelBrand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.panelModel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRec = filterRec === 'all' || a.recommendation === filterRec;
    return matchesSearch && matchesRec;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="bg-zinc-950 text-white min-h-[80vh] flex flex-col items-center justify-center">
        <Sun className="w-10 h-10 text-emerald-400 animate-spin mb-4" />
        <span className="text-xs font-mono tracking-wider uppercase text-zinc-500">
          Syncing local database records...
        </span>
      </div>
    );
  }

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-900 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-white leading-none">
                {user?.role === 'admin' ? 'Sustainability Admin Console' : 'Circular Asset Dashboard'}
              </h2>
              {user?.role === 'admin' && (
                <span className="flex items-center gap-0.5 text-[8px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  Admin Mode
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 mt-2">
              {user?.role === 'admin' 
                ? 'Review system-wide PV lifecycle statistics, manage facilities, and analyze global circular economy scores.'
                : `Welcome, ${user?.fullName}. Monitoring ${assessments.length} logged panel arrays and saved offsets.`}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setTab('assess')}
              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold px-5 py-2.5 rounded-lg text-xs shadow-md transition cursor-pointer"
            >
              <Sun className="w-4 h-4 stroke-[2.5]" />
              Assess Solar Panels
            </button>
          </div>
        </div>

        {/* METRICS KPI CARDS GRID */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            
            <div className="bg-zinc-900/40 border border-zinc-850 p-5 rounded-2xl relative overflow-hidden">
              <span className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-semibold">Audits Conducted</span>
              <span className="block text-2xl font-black text-white font-mono mt-1.5">{stats.counters.totalAssessments}</span>
              <div className="absolute right-4 bottom-4 w-7 h-7 rounded-lg bg-zinc-950 flex items-center justify-center text-zinc-600">
                <Activity className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-zinc-900/40 border border-zinc-850 p-5 rounded-2xl relative overflow-hidden">
              <span className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-semibold">Total Capacity</span>
              <span className="block text-2xl font-black text-white font-mono mt-1.5">{stats.counters.totalCapacityKw} <span className="text-xs text-zinc-400">kW</span></span>
              <div className="absolute right-4 bottom-4 w-7 h-7 rounded-lg bg-zinc-950 flex items-center justify-center text-zinc-600">
                <Battery className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-zinc-900/40 border border-zinc-850 p-5 rounded-2xl relative overflow-hidden">
              <span className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-semibold">Total Panels</span>
              <span className="block text-2xl font-black text-white font-mono mt-1.5">{stats.counters.totalPanelsCount.toLocaleString()} <span className="text-xs text-zinc-400">modules</span></span>
              <div className="absolute right-4 bottom-4 w-7 h-7 rounded-lg bg-zinc-950 flex items-center justify-center text-emerald-500/10 text-emerald-400">
                <Sun className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-zinc-900/40 border border-zinc-850 p-5 rounded-2xl relative overflow-hidden col-span-2 sm:col-span-1">
              <span className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-semibold">CO2 Savings Offset</span>
              <span className="block text-2xl font-black text-white font-mono mt-1.5">{stats.counters.totalCarbonSavedKg.toLocaleString()} <span className="text-xs text-zinc-400">kg</span></span>
              <div className="absolute right-4 bottom-4 w-7 h-7 rounded-lg bg-zinc-950 flex items-center justify-center text-emerald-400">
                <Leaf className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-zinc-900/40 border border-zinc-850 p-5 rounded-2xl relative overflow-hidden col-span-2 sm:col-span-1">
              <span className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-semibold">Avg Circular Rating</span>
              <span className="block text-2xl font-black text-emerald-400 font-mono mt-1.5">{stats.counters.averageCircularScore} <span className="text-xs text-emerald-500">pts</span></span>
              <div className="absolute right-4 bottom-4 w-7 h-7 rounded-lg bg-zinc-950 flex items-center justify-center text-emerald-400">
                <Award className="w-4 h-4" />
              </div>
            </div>

          </div>
        )}

        {/* ADMIN SYSTEM HEALTH PANEL */}
        {user?.role === 'admin' && stats?.adminSystemMetrics && (
          <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex gap-4 items-center">
              <div className="w-11 h-11 bg-indigo-950/60 rounded-xl border border-indigo-900/40 flex items-center justify-center text-indigo-400 shrink-0">
                <Database className="w-5.5 h-5.5" />
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-200 block">System Orchestration Logs</span>
                <span className="text-[10px] font-mono text-zinc-400">Database Engine: <b className="text-indigo-300">{stats.adminSystemMetrics.databaseEngine}</b> | Registered Users: <b className="text-indigo-300">{stats.adminSystemMetrics.totalUsers}</b></span>
              </div>
            </div>
            
            <div className="flex gap-4 text-xs">
              <div className="bg-zinc-900/60 p-3 rounded-lg border border-zinc-800 text-center shrink-0 min-w-[100px]">
                <span className="block text-[9px] font-mono text-zinc-500 uppercase">System Status</span>
                <span className="flex items-center gap-1.5 justify-center font-bold text-emerald-400 mt-0.5 text-[11px]">
                  <CheckCircle className="w-3.5 h-3.5" />
                  {stats.adminSystemMetrics.systemStatus.toUpperCase()}
                </span>
              </div>
              <div className="bg-zinc-900/60 p-3 rounded-lg border border-zinc-800 text-center shrink-0 min-w-[100px]">
                <span className="block text-[9px] font-mono text-zinc-500 uppercase">Total Facilities</span>
                <span className="block font-bold text-indigo-400 mt-0.5 text-[11px]">
                  {stats.adminSystemMetrics.totalFacilities} Centers
                </span>
              </div>
            </div>
          </div>
        )}

        {/* CHARTS GRAPHIC SECTION */}
        {stats && stats.counters.totalAssessments > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Area Line Chart: Carbon offset and assessment rates over time */}
            <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-6 lg:col-span-2">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xs uppercase font-mono text-zinc-400 tracking-wider font-bold">Lifecycle Timeline</h3>
                  <p className="text-sm font-extrabold text-zinc-200 mt-1">Audit Density & Carbon Offsets</p>
                </div>
                <div className="flex gap-3 text-[10px] font-mono text-zinc-500">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" /> Audits Logged</span>
                </div>
              </div>
              <LineChart data={stats.timeline.map(t => ({ label: t.month, value: t.count }))} />
            </div>

            {/* Donut Chart: Recovered material breakdown in KG */}
            <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-6">
              <div>
                <h3 className="text-xs uppercase font-mono text-zinc-400 tracking-wider font-bold">Material recovery Yields</h3>
                <p className="text-sm font-extrabold text-zinc-200 mt-1">Reclaimed Photovoltaic Minerals</p>
              </div>
              
              <div className="mt-6">
                <DonutChart 
                  data={[
                    { label: 'Glass', value: stats.reclaimedMaterials.glassKg, color: '#a1a1aa' },
                    { label: 'Aluminum Frame', value: stats.reclaimedMaterials.aluminumKg, color: '#3b82f6' },
                    { label: 'High-Purity Silicon', value: stats.reclaimedMaterials.siliconKg, color: '#10b981' },
                    { label: 'Copper Conductors', value: stats.reclaimedMaterials.copperKg, color: '#f59e0b' },
                    { label: 'Silver Gridlines', value: stats.reclaimedMaterials.silverKg, color: '#f43f5e' }
                  ]}
                />
              </div>
            </div>

          </div>
        )}

        {/* NOTIFICATIONS & ASSESSMENTS MAIN CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* LEFT: TABLE WITH ALL USER ASSESSMENTS (Search & filters) */}
          <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-6 lg:col-span-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-xs uppercase font-mono text-zinc-400 tracking-wider font-bold">Logged Inventories</h3>
                <p className="text-sm font-extrabold text-zinc-200 mt-1">Assessment Records Directory</p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by brand..."
                    className="bg-zinc-950 border border-zinc-850 focus:border-emerald-500 pl-9 pr-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none w-full sm:w-44 text-zinc-200"
                  />
                </div>

                <select
                  value={filterRec}
                  onChange={(e) => setFilterRec(e.target.value)}
                  className="bg-zinc-950 border border-zinc-850 text-zinc-400 rounded-lg py-1.5 px-3 text-xs font-semibold focus:outline-none focus:ring-0"
                >
                  <option value="all">All recommendations</option>
                  <option value="reuse">Reuse</option>
                  <option value="repair">Repair</option>
                  <option value="refurbish">Refurbish</option>
                  <option value="recycle">Recycle</option>
                </select>
              </div>
            </div>

            {/* Assessment Records list table */}
            <div className="overflow-x-auto">
              {filteredAssessments.length === 0 ? (
                <div className="text-center py-12 bg-zinc-950/40 border border-zinc-850/60 rounded-xl">
                  <span className="block text-xs font-bold text-zinc-400">No Assessment Records Found</span>
                  <span className="block text-[10px] text-zinc-500 mt-1">Create your first assessment to begin tracking solar panel diagnostics.</span>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-850 text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold">
                      <th className="py-3 px-4">Solar Module Spec</th>
                      <th className="py-3 px-4">Mfg Year</th>
                      <th className="py-3 px-4">Physical</th>
                      <th className="py-3 px-4">AI Rec</th>
                      <th className="py-3 px-4 text-center">Score</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-850/60 text-xs">
                    {filteredAssessments.map(item => (
                      <tr 
                        key={item.id} 
                        onClick={() => setTab(`report_${item.id}`)}
                        className="hover:bg-zinc-850/30 transition cursor-pointer group"
                      >
                        <td className="py-4 px-4 font-semibold text-zinc-200">
                          <span className="block group-hover:text-emerald-400 transition">{item.panelBrand}</span>
                          <span className="block text-[10px] text-zinc-500 mt-0.5">{item.panelModel} ({item.quantity} panels)</span>
                        </td>
                        <td className="py-4 px-4 font-mono text-zinc-400">
                          {item.purchaseYear}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`capitalize text-[10px] font-bold px-2 py-0.5 rounded border ${
                            item.physicalCondition === 'excellent' || item.physicalCondition === 'good'
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                              : item.physicalCondition === 'fair'
                                ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          }`}>
                            {item.physicalCondition}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`uppercase font-mono text-[10px] font-extrabold ${
                            item.recommendation === 'reuse'
                              ? 'text-emerald-400'
                              : item.recommendation === 'repair' || item.recommendation === 'refurbish'
                                ? 'text-amber-400'
                                : 'text-rose-400'
                          }`}>
                            {item.recommendation}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center font-mono font-bold text-zinc-300">
                          {item.circularScore}
                        </td>
                        <td className="py-4 px-4 text-right" onClick={e => e.stopPropagation()}>
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setTab(`report_${item.id}`)}
                              className="p-1.5 bg-zinc-950 border border-zinc-800 rounded hover:border-emerald-500 text-zinc-400 hover:text-emerald-400 transition cursor-pointer"
                              title="View report"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteAssessment(item.id, e)}
                              className="p-1.5 bg-zinc-950 border border-zinc-800 rounded hover:border-rose-500 text-zinc-500 hover:text-rose-400 transition cursor-pointer"
                              title="Delete record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* RIGHT: NOTIFICATIONS PANEL */}
          <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Bell className="w-4.5 h-4.5 text-zinc-400" />
                <h3 className="text-xs uppercase font-mono text-zinc-400 tracking-wider font-bold">Alert Inbox</h3>
              </div>
              {unreadCount > 0 && (
                <span className="bg-emerald-500 text-zinc-950 font-black text-[9px] px-2 py-0.5 rounded-full font-mono">
                  {unreadCount} New
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-[350px] flex flex-col gap-3">
              {notifications.length === 0 ? (
                <div className="text-center py-10 text-zinc-500 text-xs italic">
                  Notifications inbox is empty.
                </div>
              ) : (
                notifications.map(item => (
                  <div
                    key={item.id}
                    onClick={() => handleMarkNotificationRead(item.id)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer ${
                      item.read
                        ? 'bg-zinc-950/20 border-zinc-850/40 text-zinc-400'
                        : 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-400/40 text-zinc-200 shadow-sm shadow-emerald-950/10'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold leading-none">{item.title}</span>
                      {!item.read && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
                    </div>
                    <p className="text-[10px] mt-1.5 leading-relaxed text-zinc-450">{item.message}</p>
                    <span className="block text-[9px] font-mono text-zinc-500 mt-2">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
