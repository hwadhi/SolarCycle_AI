import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  SlidersHorizontal,
  Recycle,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Check,
  ShieldCheck,
  Building,
  Loader2,
  X
} from 'lucide-react';
import { showToast } from '../components/Toast';
import { RecyclingCenter, User } from '../types';

interface RecyclingCentersProps {
  token: string | null;
  user: User | null;
}

export default function RecyclingCenters({ token, user }: RecyclingCentersProps) {
  const [loading, setLoading] = useState(true);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<RecyclingCenter | null>(null);

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('all');

  // Admin Modal / Form states
  const [adminFormOpen, setAdminFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formCapacity, setFormCapacity] = useState('1000');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formLatitude, setFormLatitude] = useState('37.7749');
  const [formLongitude, setFormLongitude] = useState('-122.4194');
  const [formMaterials, setFormMaterials] = useState<string[]>(['Glass', 'Aluminum']);

  const fetchCenters = async () => {
    try {
      setLoading(true);
      let url = '/api/recycling-centers';
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedMaterial !== 'all') params.append('material', selectedMaterial);

      const queryStr = params.toString();
      if (queryStr) url += `?${queryStr}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch centers');
      const data = await res.json();
      setCenters(data);
      if (data.length > 0 && !selectedCenter) {
        setSelectedCenter(data[0]);
      }
    } catch (err: any) {
      showToast(err.message || 'Error fetching recycling centers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, [searchTerm, selectedMaterial]);

  const toggleMaterialCheckbox = (material: string) => {
    setFormMaterials(prev => 
      prev.includes(material) 
        ? prev.filter(m => m !== material) 
        : [...prev, material]
    );
  };

  const handleOpenCreateForm = () => {
    setEditingId(null);
    setFormName('');
    setFormAddress('');
    setFormCapacity('1000');
    setFormEmail('contact@facility.org');
    setFormPhone('+1 (555) 0120');
    setFormLatitude('37.7');
    setFormLongitude('-122.4');
    setFormMaterials(['Glass', 'Aluminum']);
    setAdminFormOpen(true);
  };

  const handleOpenEditForm = (c: RecyclingCenter) => {
    setEditingId(c.id);
    setFormName(c.name);
    setFormAddress(c.address);
    setFormCapacity(c.capacityTonsPerYear.toString());
    setFormEmail(c.contactEmail);
    setFormPhone(c.contactPhone);
    setFormLatitude(c.latitude.toString());
    setFormLongitude(c.longitude.toString());
    setFormMaterials(c.supportedMaterials);
    setAdminFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || user?.role !== 'admin') {
      showToast('Admin operations unauthorized.', 'error');
      return;
    }

    if (!formName || !formAddress || formMaterials.length === 0) {
      showToast('Please provide a name, address, and at least one material.', 'error');
      return;
    }

    try {
      const endpoint = editingId ? `/api/recycling-centers/${editingId}` : '/api/recycling-centers';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formName,
          address: formAddress,
          capacityTonsPerYear: parseInt(formCapacity, 10),
          contactEmail: formEmail,
          contactPhone: formPhone,
          latitude: parseFloat(formLatitude),
          longitude: parseFloat(formLongitude),
          supportedMaterials: formMaterials
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save facility');
      }

      showToast(editingId ? 'Facility updated successfully.' : 'New facility registered.', 'success');
      setAdminFormOpen(false);
      fetchCenters();
    } catch (err: any) {
      showToast(err.message || 'Error saving facility data', 'error');
    }
  };

  const handleDeleteCenter = async (id: string) => {
    if (!token || user?.role !== 'admin') return;
    if (!window.confirm('Are you sure you want to decommission this recycling facility?')) return;

    try {
      const res = await fetch(`/api/recycling-centers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Decommissioning failed');

      showToast('Facility decommissioned from database.', 'success');
      setSelectedCenter(null);
      fetchCenters();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete recycling center', 'error');
    }
  };

  return (
    <div className="bg-zinc-950 text-white min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* TOP COMPONENT: TITLES AND DIRECT ACTION */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-6">
          <div>
            <h2 className="text-2xl font-black text-white">Verified Recycling Network</h2>
            <p className="text-xs text-zinc-500 mt-1.5">Locate nearby circular reclamation hubs certified for photovoltaic panel separation.</p>
          </div>

          {user?.role === 'admin' && (
            <button
              onClick={handleOpenCreateForm}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-lg text-xs shadow cursor-pointer transition"
            >
              <Plus className="w-4 h-4" />
              Register New Facility (Admin)
            </button>
          )}
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="bg-zinc-900/40 border border-zinc-850 p-4 rounded-xl flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by center name or location city..."
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none transition text-zinc-100 font-semibold"
            />
          </div>

          <div className="flex gap-2 text-xs font-semibold">
            <select
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg py-2 px-3 focus:outline-none focus:ring-0 text-zinc-400"
            >
              <option value="all">Filter by Supported Material</option>
              <option value="glass">Glass</option>
              <option value="aluminum">Aluminum Frame</option>
              <option value="silicon">Silicon Cells</option>
              <option value="copper">Copper Wiring</option>
              <option value="silver">Silver Grids</option>
            </select>
          </div>
        </div>

        {/* BENTO CORES: LEFT DIR LISTS, RIGHT MAP GRID */}
        {loading ? (
          <div className="h-60 flex flex-col items-center justify-center text-zinc-500 font-mono text-xs">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mb-3" />
            SYNCHRONIZING RECYCLER LISTINGS...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT 5 COLS: CARD DIRECTORY LISTS */}
            <div className="lg:col-span-5 flex flex-col gap-4 max-h-[600px] overflow-y-auto pr-1">
              {centers.length === 0 ? (
                <div className="bg-zinc-900 border border-zinc-850 p-12 rounded-2xl text-center text-zinc-500 italic text-xs">
                  No verified facilities match the selected criteria. Try resetting materials filter.
                </div>
              ) : (
                centers.map(center => (
                  <div
                    key={center.id}
                    onClick={() => setSelectedCenter(center)}
                    className={`p-5 rounded-2xl border cursor-pointer transition ${
                      selectedCenter?.id === center.id
                        ? 'bg-emerald-500/5 border-emerald-500 text-zinc-100 shadow-md shadow-emerald-950/15'
                        : 'bg-zinc-900/40 border-zinc-850 hover:bg-zinc-900/80 text-zinc-300'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-sm tracking-tight">{center.name}</h4>
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${center.status === 'active' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                    </div>

                    <div className="flex items-center gap-1.5 mt-2.5 text-[11px] text-zinc-500">
                      <MapPin className="w-3.5 h-3.5 text-zinc-600" />
                      <span className="truncate">{center.address}</span>
                    </div>

                    {/* Materials tags */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      {center.supportedMaterials.map((mat, i) => (
                        <span key={i} className="text-[9px] font-mono font-bold bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800 text-zinc-400">
                          {mat}
                        </span>
                      ))}
                    </div>

                    {/* Capacity and contact items */}
                    <div className="flex justify-between items-center mt-4 pt-3.5 border-t border-zinc-850/60 text-[10px] font-mono text-zinc-500">
                      <span>Capacity: <b className="text-zinc-300">{center.capacityTonsPerYear} tons/yr</b></span>
                      <span className="text-emerald-400 font-bold group-hover:underline">Select & Locate</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* RIGHT 7 COLS: DETAILED SUMMARY PANEL AND SVG COORDINATES MAP */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              
              {selectedCenter && (
                <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 sm:p-8 flex flex-col gap-5 relative overflow-hidden">
                  
                  {/* Background decoration */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/[0.01] pointer-events-none rounded-full blur-2xl" />

                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="text-lg font-black tracking-tight text-white">{selectedCenter.name}</h3>
                      <p className="text-xs text-zinc-500 mt-1">{selectedCenter.address}</p>
                    </div>

                    {user?.role === 'admin' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenEditForm(selectedCenter)}
                          className="p-2 bg-zinc-950 border border-zinc-800 hover:border-indigo-500 hover:text-indigo-400 text-zinc-400 rounded transition cursor-pointer"
                          title="Edit Center Parameters"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCenter(selectedCenter.id)}
                          className="p-2 bg-zinc-950 border border-zinc-800 hover:border-rose-500 hover:text-rose-400 text-zinc-500 rounded transition cursor-pointer"
                          title="Decommission Facility"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Core detail grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-950/40 p-5 rounded-xl border border-zinc-850">
                    <div className="flex items-center gap-3 text-xs text-zinc-300">
                      <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-zinc-500">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px]">Contact Email</span>
                        <a href={`mailto:${selectedCenter.contactEmail}`} className="font-bold hover:underline">{selectedCenter.contactEmail}</a>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-zinc-300">
                      <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-zinc-500">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px]">Contact Phone</span>
                        <a href={`tel:${selectedCenter.contactPhone}`} className="font-bold hover:underline font-mono">{selectedCenter.contactPhone}</a>
                      </div>
                    </div>
                  </div>

                  {/* Map grid mock */}
                  <div className="relative h-64 bg-zinc-950 border border-zinc-850 rounded-xl overflow-hidden flex flex-col justify-end">
                    
                    {/* SVG Map grid layout */}
                    <div className="absolute inset-0 opacity-15">
                      <svg width="100%" height="100%" className="text-zinc-700">
                        <defs>
                          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="currentColor" strokeWidth="0.5" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                      </svg>
                    </div>

                    {/* Coordinates node */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 animate-pulse">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <span className="mt-2 text-[10px] font-mono bg-zinc-900/90 px-2 py-0.5 rounded border border-zinc-850">
                        lat: {selectedCenter.latitude} | lng: {selectedCenter.longitude}
                      </span>
                    </div>

                    {/* Location Badge info bar */}
                    <div className="p-3 bg-zinc-900/90 border-t border-zinc-850/60 flex justify-between items-center text-[10px] font-mono text-zinc-400 z-10">
                      <span>COORDINATE LOCK ACCREDITED</span>
                      <span>Verified: PV Circular Directory</span>
                    </div>

                  </div>

                </div>
              )}

            </div>

          </div>
        )}

      </div>

      {/* ADMIN EDIT / CREATE FORM MODAL (Overlay) */}
      <AnimatePresence>
        {adminFormOpen && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2 text-indigo-400">
                  <ShieldCheck className="w-5 h-5" />
                  <h3 className="text-md font-bold text-white uppercase tracking-tight">
                    {editingId ? 'Modify Recycling Center' : 'Register New Facility'}
                  </h3>
                </div>
                <button
                  onClick={() => setAdminFormOpen(false)}
                  className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Facility Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Apex Clean Reclamation Hub"
                    className="bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-zinc-200"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Physical Address</label>
                  <input
                    type="text"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="e.g. 100 Industrial Parkway, Newark, NJ"
                    className="bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-zinc-200"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Contact Email</label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-zinc-200"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Contact Phone</label>
                    <input
                      type="text"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-zinc-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Capacity (tons/yr)</label>
                    <input
                      type="number"
                      value={formCapacity}
                      onChange={(e) => setFormCapacity(e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-zinc-200"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Latitude</label>
                    <input
                      type="text"
                      value={formLatitude}
                      onChange={(e) => setFormLatitude(e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-zinc-200"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Longitude</label>
                    <input
                      type="text"
                      value={formLongitude}
                      onChange={(e) => setFormLongitude(e.target.value)}
                      className="bg-zinc-950 border border-indigo-500 rounded-lg px-3 py-2 text-xs text-zinc-200"
                    />
                  </div>
                </div>

                {/* Supported Material Checks */}
                <div className="flex flex-col gap-1.5 mt-2">
                  <label className="text-xs font-semibold text-zinc-400">Supported Circular Minerals</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {['Glass', 'Aluminum', 'Silicon', 'Copper', 'Silver'].map(mat => (
                      <label key={mat} className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                        <input
                          type="checkbox"
                          checked={formMaterials.includes(mat)}
                          onChange={() => toggleMaterialCheckbox(mat)}
                          className="w-4 h-4 rounded border-zinc-800 text-indigo-500 bg-zinc-950"
                        />
                        {mat}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Action button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:brightness-105 font-bold py-3 rounded-lg text-xs mt-4 cursor-pointer"
                >
                  {editingId ? 'Modify Registered Parameters' : 'Register Circular Hub'}
                </button>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
