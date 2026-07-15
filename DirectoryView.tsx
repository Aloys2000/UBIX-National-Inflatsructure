import React, { useState } from 'react';
import { Search, MapPin, Globe, Mail, Calendar, HelpCircle, ArrowUpRight, ArrowRight, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Business } from '../types';

interface DirectoryViewProps {
  businesses: Business[];
  onDraftPitch: (targetBiz: Business) => void;
}

export default function DirectoryView({ businesses, onDraftPitch }: DirectoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedBiz, setSelectedBiz] = useState<Business | null>(null);

  // Extract unique filter lists
  const sectors = ['All', ...Array.from(new Set(businesses.map(b => b.sector)))];
  const types = ['All', ...Array.from(new Set(businesses.map(b => b.type)))];
  const locations = ['All', ...Array.from(new Set(businesses.map(b => b.location)))];

  // Filtering Logic
  const filteredBusinesses = businesses.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          b.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.capabilities.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSector = selectedSector === 'All' || b.sector === selectedSector;
    const matchesType = selectedType === 'All' || b.type === selectedType;
    const matchesLocation = selectedLocation === 'All' || b.location === selectedLocation;

    return matchesSearch && matchesSector && matchesType && matchesLocation;
  });

  return (
    <div className="space-y-6" id="directory-tab">
      
      {/* Search and Filters Header */}
      <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm space-y-4">
        <div>
          <h2 className="font-extrabold text-lg text-gray-950 tracking-tight">Ecosystem Directory Index</h2>
          <p className="text-xs text-gray-500">Discover and contact verified corporate members, investors, and agribusinesses across Uganda.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="relative md:col-span-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search companies, capabilities..."
              id="search-directory"
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50/50 placeholder-gray-400"
            />
          </div>

          {/* Sector Filter */}
          <select
            value={selectedSector}
            onChange={e => setSelectedSector(e.target.value)}
            id="filter-sector"
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50/50"
          >
            <option value="All">All Sectors</option>
            {sectors.filter(s => s !== 'All').map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Org Type Filter */}
          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            id="filter-type"
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50/50"
          >
            <option value="All">All Member Types</option>
            {types.filter(t => t !== 'All').map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          {/* Location Filter */}
          <select
            value={selectedLocation}
            onChange={e => setSelectedLocation(e.target.value)}
            id="filter-location"
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50/50"
          >
            <option value="All">All Locations</option>
            {locations.filter(l => l !== 'All').map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Count and Grid */}
      <div className="space-y-4">
        <span className="text-xs text-gray-500 block font-mono">
          Showing {filteredBusinesses.length} match{filteredBusinesses.length === 1 ? '' : 'es'} in Uganda database index
        </span>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBusinesses.map((biz) => (
            <div 
              key={biz.id} 
              onClick={() => setSelectedBiz(biz)}
              className="bg-white border border-gray-100 hover:border-emerald-700/50 hover:shadow-lg rounded-xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between group space-y-4"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-100/30 px-2 py-0.5 rounded text-[10px] font-bold font-mono">
                    {biz.sector}
                  </span>
                  {biz.verified && (
                    <span className="text-emerald-700 flex items-center gap-0.5 text-[9px] font-bold font-mono">
                      <ShieldCheck className="w-3.5 h-3.5 fill-emerald-50 text-emerald-800" /> VERIFIED
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-emerald-950 block truncate">
                    {biz.name}
                  </h3>
                  <p className="text-[11px] text-gray-400 flex items-center gap-1 font-mono">
                    <MapPin className="w-3 h-3" /> {biz.location}, Uganda
                  </p>
                </div>

                <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
                  {biz.description}
                </p>

                {/* Capabilities tags preview */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {biz.capabilities.slice(0, 2).map((cap, i) => (
                    <span key={i} className="bg-gray-50 border border-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-[9px] font-medium">
                      {cap}
                    </span>
                  ))}
                  {biz.capabilities.length > 2 && (
                    <span className="text-[9px] text-gray-400 font-mono mt-0.5 pl-0.5">+{biz.capabilities.length - 2} more</span>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-50 pt-3 flex justify-between items-center text-[10px]">
                <span className="text-gray-400 uppercase tracking-wider font-semibold font-mono">TYPE: {biz.type}</span>
                <span className="text-emerald-800 font-bold group-hover:underline flex items-center gap-0.5">
                  View Booth <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}

          {filteredBusinesses.length === 0 && (
            <div className="col-span-full bg-white border border-dashed border-gray-200 p-12 text-center rounded-2xl space-y-2">
              <HelpCircle className="w-8 h-8 text-gray-300 mx-auto" />
              <h4 className="font-bold text-gray-800">No organizational profiles matched your filters</h4>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                Try widening your search bounds, choosing "All Sectors" or checking for typos in the capability search query.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Flyout Side Sheet / Exhibition Booth Detail Modal */}
      {selectedBiz && (
        <div className="fixed inset-0 bg-gray-950/40 backdrop-blur-sm z-50 flex justify-end transition-opacity duration-300" id="booth-modal">
          <div className="w-full max-w-xl bg-[#fafbfc] border-l border-gray-100 h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
            
            {/* Modal Header */}
            <div>
              <div className="p-6 bg-white border-b border-gray-100 flex justify-between items-start sticky top-0 z-10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.5 rounded text-[10px] font-bold font-mono">
                      {selectedBiz.sector}
                    </span>
                    {selectedBiz.verified && (
                      <span className="text-emerald-700 flex items-center gap-0.5 text-[9px] font-bold font-mono">
                        <ShieldCheck className="w-3.5 h-3.5 fill-emerald-50 text-emerald-800" /> VERIFIED FIRM
                      </span>
                    )}
                  </div>
                  <h2 className="font-black text-xl text-gray-950 tracking-tight leading-none">{selectedBiz.name}</h2>
                  <p className="text-xs text-gray-500 font-mono flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {selectedBiz.location}, Uganda · Founded {selectedBiz.founded}
                  </p>
                </div>
                <button 
                  onClick={() => setSelectedBiz(null)}
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              {/* Modal Body / Digital Exhibition Booth content */}
              <div className="p-8 space-y-8">
                
                {/* About Profile */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 font-mono uppercase tracking-widest">Corporate Profile</h4>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {selectedBiz.description}
                  </p>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white border border-gray-100 rounded-lg space-y-0.5">
                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider block">Enterprise Type</span>
                    <span className="text-xs font-bold text-gray-900">{selectedBiz.type}</span>
                  </div>
                  <div className="p-3 bg-white border border-gray-100 rounded-lg space-y-0.5">
                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider block">Staff Size Tier</span>
                    <span className="text-xs font-bold text-gray-900">{selectedBiz.size} employees</span>
                  </div>
                </div>

                {/* Core Capabilities */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-400 font-mono uppercase tracking-widest">Verified Trade Capabilities</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedBiz.capabilities.map((cap, i) => (
                      <span key={i} className="bg-emerald-50/50 border border-emerald-100/20 text-emerald-900 px-3 py-1.5 rounded-lg text-xs font-semibold">
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Looking For Sourcing Needs */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-400 font-mono uppercase tracking-widest">Strategic Goals & Seeking</h4>
                  <div className="space-y-2">
                    {selectedBiz.lookingFor.map((seek, i) => (
                      <div key={i} className="p-3 bg-white border border-gray-100 rounded-lg text-xs text-gray-700 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-800"></span>
                        {seek}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Digital Links */}
                <div className="space-y-3 border-t border-gray-100 pt-6">
                  <h4 className="text-xs font-bold text-gray-400 font-mono uppercase tracking-widest">Exhibition Booth Contact Desk</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <a 
                      href={selectedBiz.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-3 bg-white border border-gray-100 rounded-lg text-emerald-800 hover:text-emerald-950 font-bold flex items-center gap-2"
                    >
                      <Globe className="w-4 h-4 text-gray-400" /> Visit Official Website
                    </a>
                    <a 
                      href={`mailto:${selectedBiz.email}`}
                      className="p-3 bg-white border border-gray-100 rounded-lg text-emerald-800 hover:text-emerald-950 font-bold flex items-center gap-2"
                    >
                      <Mail className="w-4 h-4 text-gray-400" /> Send Secure Work Inquiry
                    </a>
                  </div>
                </div>

              </div>
            </div>

            {/* Modal Sticky Footer: Interactive AI Trigger */}
            <div className="p-6 bg-white border-t border-gray-100 flex items-center justify-between sticky bottom-0 z-10">
              <div className="flex items-center gap-2 text-xs text-emerald-800 font-bold">
                <Sparkles className="w-4 h-4" /> AI Co-pilot Pitch Draft Integration
              </div>
              <button
                onClick={() => {
                  onDraftPitch(selectedBiz);
                  setSelectedBiz(null);
                }}
                id="btn-draft-proposal"
                className="bg-emerald-900 hover:bg-emerald-950 text-white px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                Draft Partnership Proposal <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
