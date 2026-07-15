import React from 'react';
import { ArrowRight, ShieldCheck, Globe, Users, Zap, Briefcase, Award, TrendingUp, Cpu, Sparkles } from 'lucide-react';

interface LandingPageProps {
  onEnterApp: (simulatedProfile?: any) => void;
}

export default function LandingPage({ onEnterApp }: LandingPageProps) {
  // Pre-configured profiles to quickly launch into the app as different user roles
  const quickAccessRoles = [
    {
      title: 'Matooke Hub (Startup)',
      desc: 'Agro-logistics scaling from Mbarara',
      tag: 'Agribusiness',
      profile: {
        id: 'b2',
        name: 'Matooke Hub Uganda',
        sector: 'Agribusiness',
        type: 'Startup',
        location: 'Mbarara',
        description: 'An agro-tech start-up streamlining the banana supply chain in Western Uganda. We connect banana farmers directly to urban retailers in Kampala using a mobile logistics platform, eliminating high middleman fees and reducing post-harvest wastage by 40%.',
        website: 'https://matookehub.com',
        email: 'growth@matookehub.com',
        founded: 2023,
        capabilities: ['B2B Logistics Platform', 'Cold Chain Management', 'Farmer Aggregation', 'Predictive Supply Analytics'],
        lookingFor: ['Seed Investors', 'Cold Storage Equipment Providers', 'Retail Chain Partnerships'],
        size: '1-10',
        verified: true,
      }
    },
    {
      title: 'Nile Venture (Investor)',
      desc: 'Early-stage tech investment fund',
      tag: 'Finance',
      profile: {
        id: 'b4',
        name: 'Nile Venture Partners',
        sector: 'Finance',
        type: 'Investor',
        location: 'Kampala',
        description: 'An early-stage venture capital firm investing in high-growth, technology-enabled startups across East Africa. We specialize in fintech, agri-tech, and off-grid renewable energy investments with ticket sizes ranging from $100,000 to $500,000.',
        website: 'https://nilevp.com',
        email: 'proposals@nilevp.com',
        founded: 2020,
        capabilities: ['Equity Financing', 'Portfolio Mentorship', 'Market Entry Advisory', 'Corporate Governance Setup'],
        lookingFor: ['Pre-Series A Startups', 'LPs & Institutional Investors', 'Co-investment Partners'],
        size: '11-50',
        verified: true,
      }
    },
    {
      title: 'Kigezi Coffee (SME)',
      desc: 'Co-op coffee exporter in Kabale',
      tag: 'Agribusiness',
      profile: {
        id: 'b1',
        name: 'Kigezi Organic Coffee Producers',
        sector: 'Agribusiness',
        type: 'SME',
        location: 'Kabale',
        description: 'A co-operative of over 1,200 smallholder farmers producing and exporting premium grade, shade-grown Arabica coffee from the highlands of south-western Uganda. Committed to fair trade, sustainable soil practices, and direct-to-market trade channels.',
        website: 'https://kigeziorganiccoffee.co.ug',
        email: 'info@kigeziorganiccoffee.co.ug',
        founded: 2018,
        capabilities: ['Organic Certification', 'Dry Mill Processing', 'Bulk Exporting', 'Direct Trade Sourcing'],
        lookingFor: ['International Distributors', 'Climate-smart Farming Technology', 'Working Capital Financing'],
        size: '11-50',
        verified: true,
      }
    }
  ];

  return (
    <div className="min-h-screen bg-[#fafbfc] text-gray-900 selection:bg-emerald-200 selection:text-emerald-900 flex flex-col justify-between" id="landing-page">
      {/* Top Banner */}
      <div className="bg-emerald-950 text-emerald-300 py-2.5 px-4 text-center text-xs font-mono border-b border-emerald-900 tracking-wider flex items-center justify-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        UGANDA BUSINESS & INNOVATION EXCHANGE · INTERACTIVE ECOSYSTEM
      </div>

      {/* Main Header */}
      <header className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-emerald-900 text-white font-black px-3 py-2 rounded-xl text-lg tracking-tight shadow-sm flex items-center justify-center">
            UBIX
          </div>
          <div>
            <span className="font-extrabold text-lg text-gray-950 tracking-tight block">UBIX</span>
            <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest -mt-1 block">Uganda Ecosystem</span>
          </div>
        </div>

        <button 
          onClick={() => onEnterApp()}
          id="btn-explore-ecosystem"
          className="bg-emerald-900 hover:bg-emerald-950 text-white px-5 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-md shadow-emerald-900/10 hover:shadow-emerald-900/20 flex items-center gap-2"
        >
          Explore As Guest <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center py-12 md:py-16 px-6 max-w-4xl mx-auto w-full text-center space-y-10">
        
        {/* Intro badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100/60 text-emerald-800 text-[11px] font-bold tracking-wide uppercase">
          <Cpu className="w-3.5 h-3.5" /> AI-Powered Business Coordination
        </div>

        {/* Headline */}
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-950 tracking-tight leading-[1.05]">
            Digitally Connecting <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-800 via-emerald-900 to-emerald-950">
              Uganda’s Business Ecosystem
            </span>
          </h1>

          <p className="text-gray-600 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            UBIX connects verified agribusinesses, startups, SMEs, and investors across Uganda. Tap into open tenders, secure supplier channels, and activate AI co-pilot matchmaking instantly.
          </p>
        </div>

        {/* Simulated Profiles Selector */}
        <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-xl shadow-gray-100/40 space-y-5 w-full text-left">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <span className="text-[11px] font-bold text-gray-500 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-700" /> Choose a profile workspace to start simulating:
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickAccessRoles.map((role, idx) => (
              <button
                key={idx}
                onClick={() => onEnterApp(role.profile)}
                className="p-4 text-left border border-gray-100 hover:border-emerald-700/50 hover:bg-emerald-50/20 hover:shadow-md rounded-xl transition-all group flex flex-col justify-between h-36"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="bg-gray-100 text-gray-600 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase">
                      {role.tag}
                    </span>
                  </div>
                  <span className="font-extrabold text-sm text-gray-950 group-hover:text-emerald-950 block truncate mt-2">
                    {role.title}
                  </span>
                  <span className="text-xs text-gray-500 block leading-tight mt-1 line-clamp-2">
                    {role.desc}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-800 group-hover:underline inline-flex items-center gap-0.5 mt-2">
                  Launch Workspace <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>

          <div className="text-center pt-3 border-t border-gray-50">
            <button 
              onClick={() => onEnterApp()} 
              className="text-xs font-bold text-gray-500 hover:text-emerald-900 transition-colors inline-flex items-center gap-1.5"
            >
              Or enter the platform as an anonymous Guest Explorer
            </button>
          </div>
        </div>

        {/* 3 Steps summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full pt-6">
          <div className="flex gap-3 items-start text-left bg-white border border-gray-50 p-4 rounded-xl shadow-sm">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 font-bold shrink-0">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-xs text-gray-950 block">National Directory</span>
              <p className="text-[11px] text-gray-500 leading-normal mt-0.5">Explore profiles and verified trade capabilities in every region of Uganda.</p>
            </div>
          </div>

          <div className="flex gap-3 items-start text-left bg-white border border-gray-50 p-4 rounded-xl shadow-sm">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 font-bold shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-xs text-gray-950 block">Tenders & RFPs</span>
              <p className="text-[11px] text-gray-500 leading-normal mt-0.5">Publish and apply to live local trade requests, venture deals, and supply orders.</p>
            </div>
          </div>

          <div className="flex gap-3 items-start text-left bg-white border border-gray-50 p-4 rounded-xl shadow-sm">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 font-bold shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-xs text-gray-950 block">AI Co-pilot</span>
              <p className="text-[11px] text-gray-500 leading-normal mt-0.5">Leverage the server-side model family to draft documents and discover partners.</p>
            </div>
          </div>
        </div>

      </main>

      {/* Global Footer */}
      <footer className="w-full bg-gray-950 text-gray-400 py-10 px-6 border-t border-gray-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="bg-white/10 text-white font-black px-2 py-1 rounded">UBIX</div>
            <div>
              <span className="font-bold text-gray-200 block">UBIX Ecosystem Platform</span>
              <span className="text-[10px] text-gray-500">© 2026 Uganda Business & Innovation Exchange. All rights reserved.</span>
            </div>
          </div>
          <div className="flex items-center gap-6 font-medium">
            <a href="#" className="hover:text-white transition-colors">Directory Terms</a>
            <a href="#" className="hover:text-white transition-colors">Ecosystem Sandbox</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
