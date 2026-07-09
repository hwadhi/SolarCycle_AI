import React, { useState, useEffect } from 'react';
import { ToastContainer } from './components/Toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import AssessForm from './pages/AssessForm';
import RecyclingCenters from './pages/RecyclingCenters';
import Resources from './pages/Resources';
import SingleReport from './pages/SingleReport';
import { User } from './types';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [currentTab, setTab] = useState<string>('landing');

  // Attempt auto-login on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('solarcycle_token');
    const savedUser = localStorage.getItem('solarcycle_user');
    
    if (savedToken && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser) as User;
        setToken(savedToken);
        setUser(parsedUser);
        setTab('dashboard'); // Auto navigate to dashboard
      } catch (e) {
        console.error('Failed to parse auto-login user metadata:', e);
        localStorage.removeItem('solarcycle_token');
        localStorage.removeItem('solarcycle_user');
      }
    }
  }, []);

  const handleLoginSuccess = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('solarcycle_token', newToken);
    localStorage.setItem('solarcycle_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('solarcycle_token');
    localStorage.removeItem('solarcycle_user');
    setTab('landing');
  };

  // State-based router
  const renderTabContent = () => {
    if (currentTab.startsWith('report_')) {
      const id = currentTab.replace('report_', '');
      return <SingleReport assessmentId={id} token={token} setTab={setTab} />;
    }

    switch (currentTab) {
      case 'landing':
        return <Landing setTab={setTab} user={user} />;
      case 'auth':
        return <Auth setTab={setTab} onLoginSuccess={handleLoginSuccess} />;
      case 'dashboard':
        return token ? (
          <Dashboard token={token} user={user} setTab={setTab} />
        ) : (
          <Auth setTab={setTab} onLoginSuccess={handleLoginSuccess} />
        );
      case 'assess':
        return token ? (
          <AssessForm token={token} setTab={setTab} />
        ) : (
          <Auth setTab={setTab} onLoginSuccess={handleLoginSuccess} />
        );
      case 'recycle':
        return <RecyclingCenters token={token} user={user} />;
      case 'resources':
        return <Resources />;
      default:
        return <Landing setTab={setTab} user={user} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Dynamic Header Navbar */}
      <Navbar currentTab={currentTab} setTab={setTab} user={user} onLogout={handleLogout} />

      {/* Main Dynamic Workspace Area */}
      <main className="flex-1">
        {renderTabContent()}
      </main>

      {/* Persistent Brand Footer */}
      <Footer setTab={setTab} />

      {/* Global Slide-In Micro Toasts alerts */}
      <ToastContainer />

    </div>
  );
}
