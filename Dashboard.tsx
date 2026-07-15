import React, { useState } from 'react';
import { 
  Building2, 
  FileText, 
  Calendar, 
  Sparkles, 
  Bell, 
  CheckCircle, 
  TrendingUp, 
  MapPin, 
  HelpCircle,
  Briefcase,
  Users,
  Shield,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { Business, Opportunity, Event } from '../types';

interface DashboardProps {
  businesses: Business[];
  opportunities: Opportunity[];
  events: Event[];
  activeProfile: Business | null;
  onSwitchProfile: (biz: Business | null) => void;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ 
  businesses, 
  opportunities, 
  events, 
  activeProfile, 
  onSwitchProfile,
  onNavigate 
}: DashboardProps) {
  const [showNotification, setShowNotification] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: '1', text: 'Nile Venture Partners published an Off-grid Energy Grant.', time: '1 hr ago', read: false },
    { id: '2', text: 'Ministry of ICT announced the NIISP tech sandbox application.', time: '3 hrs ago', read: false },
    { id: '3', text: 'Matooke Hub updated their dry season cooling requirements.', time: '1 day ago', read: true }
  ]);

  // Aggregate stats for analytics
  const sectorCounts: { [key: string]: number } = {};
  const typeCounts: { [key: string]: number } = {};

  businesses.forEach(b => {
    sectorCounts[b.sector] = (sectorCounts[b.sector] || 0) + 1;
    typeCounts[b.type] = (typeCounts[b.type] || 0) + 1;
  });

  const sectors = Object.keys(sectorCounts);
  const maxSectorCount = Math.max(...Object.values(sectorCounts), 1);

  // Custom Notifications trigger
  const unreadCount = notifications.filter(n => !n.read).length;
  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="space-y-8" id="dashboard-tab">
      {/* Dynamic Profile Context Bar */}
      <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm shadow-gray-100/50">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100/50 flex items-center justify-center">
            {activeProfile ? <Building2 className="w-6 h-6" /> : <Users className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-base text-gray-950 tracking-tight">
                {activeProfile ? activeProfile.name : 'Guest Explorer Session'}
              </h2>
              {activeProfile?.verified && (
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5">
                  <Shield className="w-2.5 h-2.5 fill-emerald-700 text-white" /> VERIFIED
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500">
              {activeProfile 
                ? `Active role-based workspace: ${activeProfile.type} · ${activeProfile.sector} from ${activeProfile.location}`
                : 'Limited read-only access. Choose or register a company profile to enable AI Matchmaking & Proposals.'}
            </p>
          </div>
        </div>

        {/* Workspace Quick-Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider">WORKSPACE:</span>
          <select
            value={activeProfile?.id || 'guest'}
            onChange={(e) => {
              const selectedId = e.target.value;
              if (selectedId === 'guest') {
                onSwitchProfile(null);
              } else {
                const b = businesses.find(x => x.id === selectedId);
                if (b) onSwitchProfile(b);
              }
            }}
            id="workspace-select"
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-700 focus:border-emerald-700 bg-gray-50/50"
          >
            <option value="guest">Guest Session (Anonymous)</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.type})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm hover:border-gray-200 transition-all space-y-2">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block">Verified Directory</span>
          <div className="flex justify-between items-baseline">
            <span className="text-3xl font-black text-gray-950 tracking-tight">{businesses.length}</span>
            <span className="text-emerald-700 bg-emerald-50 text-[10px] font-bold px-1.5 py-0.5 rounded font-mono">+12% MoM</span>
          </div>
          <p className="text-[11px] text-gray-500">Active enterprises, cooperatives, hubs and institutions.</p>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm hover:border-gray-200 transition-all space-y-2">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block">Capital & Trade RFPs</span>
          <div className="flex justify-between items-baseline">
            <span className="text-3xl font-black text-gray-950 tracking-tight">{opportunities.length}</span>
            <span className="text-emerald-700 bg-emerald-50 text-[10px] font-bold px-1.5 py-0.5 rounded font-mono">Live</span>
          </div>
          <p className="text-[11px] text-gray-500">Open tenders, investment rounds and supply contracts.</p>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm hover:border-gray-200 transition-all space-y-2">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block">National Events</span>
          <div className="flex justify-between items-baseline">
            <span className="text-3xl font-black text-gray-950 tracking-tight">{events.length}</span>
            <span className="text-emerald-700 bg-emerald-50 text-[10px] font-bold px-1.5 py-0.5 rounded font-mono">Upcoming</span>
          </div>
          <p className="text-[11px] text-gray-500">Ecosystem roundtables, pitches, and tech summits.</p>
        </div>

        <div className="bg-white border-emerald-100 bg-emerald-50/5 border p-6 rounded-2xl shadow-sm space-y-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-emerald-800/10">
            <Sparkles className="w-16 h-16" />
          </div>
          <span className="text-xs text-emerald-800 font-bold uppercase tracking-wider block">AI Matchmaker</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-950 tracking-tight">
              {activeProfile ? '3' : '—'}
            </span>
            <span className="text-[10px] text-emerald-800 font-bold font-mono">Matches Waiting</span>
          </div>
          <p className="text-[11px] text-emerald-700 leading-snug">
            {activeProfile 
              ? 'Our server-side LLM synthesized 3 active matches for your capabilities.' 
              : 'Register your company profile to unlock matches.'}
          </p>
        </div>
      </div>

      {/* Analytics and Active Ticker Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Custom SVG Charts Analytics Panel */}
        <div className="lg:col-span-8 bg-white border border-gray-100 p-6 rounded-2xl shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-50 pb-4">
            <div>
              <h3 className="font-extrabold text-base text-gray-950 tracking-tight">Ecosystem Intelligence Insights</h3>
              <p className="text-xs text-gray-500">Real-time sector distribution and enterprise membership analytics.</p>
            </div>
            <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider font-bold">
              Uganda National Map Data
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            {/* Sector Bar Chart (Custom HTML/CSS) */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-800" /> Directory Sectors Distribution
              </span>
              <div className="space-y-3.5">
                {sectors.map((sector) => {
                  const count = sectorCounts[sector];
                  const percentage = (count / maxSectorCount) * 100;
                  return (
                    <div key={sector} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-600 font-medium">{sector}</span>
                        <span className="text-gray-900 font-bold font-mono">{count} {count === 1 ? 'firm' : 'firms'}</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                        <div 
                          style={{ width: `${percentage}%` }}
                          className="h-full bg-emerald-900 rounded-full transition-all duration-1000"
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Member Types Radar/Breakdown Gauge (Custom SVG) */}
            <div className="space-y-4 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-800" /> Organizational Profiles Composition
                </span>
                <p className="text-[11px] text-gray-500 mt-1">
                  Representation of multiple critical private and public institutions on UBIX.
                </p>
              </div>

              {/* Grid representation */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                {Object.keys(typeCounts).slice(0, 4).map((type) => {
                  const count = typeCounts[type];
                  return (
                    <div key={type} className="p-3 bg-gray-50/50 border border-gray-100 rounded-xl space-y-1">
                      <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono block truncate">{type}</span>
                      <span className="text-xl font-black text-gray-950 block">{count}</span>
                    </div>
                  );
                })}
              </div>

              <div className="text-xs text-center border-t border-gray-50 pt-4 text-emerald-800 font-semibold">
                <button onClick={() => onNavigate('directory')} className="hover:underline inline-flex items-center gap-1">
                  Browse entire directory list <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Live Ecosystem Activity Feed */}
        <div className="lg:col-span-4 bg-white border border-gray-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-4">
              <span className="font-extrabold text-sm text-gray-950 block">Live Activity Registry</span>
              <div className="relative">
                <button 
                  onClick={() => setShowNotification(!showNotification)}
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors relative"
                >
                  <Bell className="w-4 h-4 text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-emerald-700 -translate-y-0.5 translate-x-0.5"></span>
                  )}
                </button>
                {showNotification && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-100 shadow-xl rounded-xl p-4 z-20 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                      <span className="font-bold text-xs text-gray-900">Notifications</span>
                      <button onClick={handleMarkAllRead} className="text-[10px] font-bold text-emerald-800 hover:underline">
                        Mark all read
                      </button>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {notifications.map(n => (
                        <div key={n.id} className={`p-2 rounded text-[11px] leading-tight ${n.read ? 'text-gray-500' : 'bg-emerald-50/50 text-gray-900 font-medium'}`}>
                          {n.text}
                          <span className="block text-[9px] text-gray-400 mt-0.5">{n.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-3 items-start border-l-2 border-emerald-800 pl-3.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-800 mt-1.5"></div>
                <div>
                  <span className="text-[11px] font-bold text-gray-900 block">Kigezi Organic Coffee Producers</span>
                  <p className="text-[11px] text-gray-500 leading-snug">Updated "Looking For" trade metrics: International EU Distributors needed.</p>
                  <span className="text-[9px] text-gray-400 block font-mono mt-0.5">2 hours ago</span>
                </div>
              </div>

              <div className="flex gap-3 items-start border-l-2 border-gray-200 pl-3.5">
                <div className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5"></div>
                <div>
                  <span className="text-[11px] font-bold text-gray-900 block">SolarKano Ltd</span>
                  <p className="text-[11px] text-gray-500 leading-snug">Registered Gulu headquarters on directory list.</p>
                  <span className="text-[9px] text-gray-400 block font-mono mt-0.5">4 hours ago</span>
                </div>
              </div>

              <div className="flex gap-3 items-start border-l-2 border-gray-200 pl-3.5">
                <div className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1.5"></div>
                <div>
                  <span className="text-[11px] font-bold text-gray-900 block">Nile Venture Partners</span>
                  <p className="text-[11px] text-gray-500 leading-snug">Launched $50,000 off-grid grant portal.</p>
                  <span className="text-[9px] text-gray-400 block font-mono mt-0.5">1 day ago</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <button 
              onClick={() => onNavigate('ai')}
              id="btn-navigate-matchmaker"
              className="w-full bg-emerald-900 hover:bg-emerald-950 text-white text-xs font-bold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" /> Launch AI Matchmaking Tool
            </button>
          </div>
        </div>

      </div>

      {/* Active Directory Taster Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-baseline">
          <h3 className="font-extrabold text-base text-gray-950 tracking-tight">Featured Ecosystem Members</h3>
          <button onClick={() => onNavigate('directory')} className="text-xs font-semibold text-emerald-800 hover:underline">
            View all {businesses.length} directory listings
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {businesses.filter(b => b.featured).slice(0, 3).map((biz) => (
            <div key={biz.id} className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm hover:shadow-md hover:border-gray-200 transition-all space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className="bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded text-[10px] font-bold font-mono">
                    {biz.sector}
                  </span>
                  <span className="text-[10px] font-medium text-gray-400 flex items-center gap-1 font-mono">
                    <MapPin className="w-3 h-3" /> {biz.location}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-gray-900 block truncate">{biz.name}</h4>
                <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">{biz.description}</p>
              </div>

              <div className="border-t border-gray-50 pt-3 flex justify-between items-center text-xs">
                <span className="text-gray-400 font-mono font-medium uppercase text-[9px]">TYPE: {biz.type}</span>
                <button 
                  onClick={() => onNavigate('directory')} 
                  className="font-bold text-emerald-800 hover:text-emerald-950"
                >
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
