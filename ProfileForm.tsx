import React, { useState } from 'react';
import { Building2, Save, HelpCircle, CheckCircle, ShieldCheck } from 'lucide-react';
import { Business } from '../types';

interface ProfileFormProps {
  onRegisterSuccess: (biz: Business) => void;
}

export default function ProfileForm({ onRegisterSuccess }: ProfileFormProps) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [sector, setSector] = useState('Agribusiness');
  const [type, setType] = useState('Startup');
  const [location, setLocation] = useState('Kampala');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [founded, setFounded] = useState(2026);
  const [size, setSize] = useState('1-10');
  
  // Tag items (comma separated or single inputs)
  const [capabilityInput, setCapabilityInput] = useState('');
  const [lookingForInput, setLookingForInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !description || !capabilityInput || !lookingForInput) {
      setError('Please fill in all required fields marked with *');
      return;
    }

    setLoading(true);
    setError('');

    const capabilities = capabilityInput
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const lookingFor = lookingForInput
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const payload: Partial<Business> = {
      name,
      sector,
      type,
      location,
      description,
      website: website || `https://${name.toLowerCase().replace(/\s+/g, '')}.com`,
      email,
      founded: Number(founded) || 2026,
      size,
      capabilities,
      lookingFor
    };

    try {
      const res = await fetch('/api/businesses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        onRegisterSuccess(data.business);
      } else {
        setError('Failed to register business on Express server.');
      }
    } catch (err) {
      setError('Server connection lost. Simulating local directory registry...');
      // Simulated fallback
      const localBiz: Business = {
        id: 'local-' + Math.random().toString(36).substr(2, 9),
        name: payload.name!,
        sector: payload.sector!,
        type: payload.type!,
        location: payload.location!,
        description: payload.description!,
        website: payload.website!,
        email: payload.email!,
        founded: payload.founded!,
        size: payload.size!,
        capabilities: payload.capabilities!,
        lookingFor: payload.lookingFor!,
        verified: true
      };
      onRegisterSuccess(localBiz);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white border border-gray-100 p-8 rounded-2xl shadow-sm space-y-8" id="profile-registration-tab">
      
      {/* Registration Header */}
      <div className="border-b border-gray-100 pb-5 space-y-1">
        <h2 className="font-extrabold text-xl text-gray-950 tracking-tight">Register Your Business Profile</h2>
        <p className="text-xs text-gray-500">List your enterprise on the official Uganda Business Index directory and activate live AI matchmaking and trade discovery.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-xs font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Column 1: Identity and Location */}
          <div className="space-y-5">
            <h3 className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider border-b border-gray-50 pb-2">
              1. General Details
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 block">Company Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Nile Organic Cotton Ltd"
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 focus:border-emerald-700 bg-gray-50/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Work Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. legal@nileorganic.ug"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 focus:border-emerald-700 bg-gray-50/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Official Website</label>
                <input
                  type="url"
                  value={website}
                  onChange={e => setWebsite(e.target.value)}
                  placeholder="e.g. https://nileorganic.ug"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 focus:border-emerald-700 bg-gray-50/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Sector</label>
                <select
                  value={sector}
                  onChange={e => setSector(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50"
                >
                  <option value="Agribusiness">Agribusiness</option>
                  <option value="Renewable Energy">Renewable Energy</option>
                  <option value="Finance">FinTech & Finance</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Information Technology">Information Technology</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Org Type</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50"
                >
                  <option value="Startup">Startup</option>
                  <option value="SME">SME</option>
                  <option value="Corporation">Corporation</option>
                  <option value="Investor">Investor</option>
                  <option value="Innovation Hub">Innovation Hub</option>
                  <option value="University">University</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Location</label>
                <select
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50"
                >
                  <option value="Kampala">Kampala</option>
                  <option value="Jinja">Jinja</option>
                  <option value="Gulu">Gulu</option>
                  <option value="Mbarara">Mbarara</option>
                  <option value="Kabale">Kabale</option>
                  <option value="Fort Portal">Fort Portal</option>
                  <option value="Mbale">Mbale</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Year Established</label>
                <input
                  type="number"
                  value={founded}
                  onChange={e => setFounded(Number(e.target.value))}
                  placeholder="e.g. 2021"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 focus:border-emerald-700 bg-gray-50/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Staff Size Tier</label>
                <select
                  value={size}
                  onChange={e => setSize(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50"
                >
                  <option value="1-10">1 - 10 employees</option>
                  <option value="11-50">11 - 50 employees</option>
                  <option value="51-200">51 - 200 employees</option>
                  <option value="201-1000">201 - 1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              </div>
            </div>
          </div>

          {/* Column 2: Narrative & Strategic Objectives */}
          <div className="space-y-5">
            <h3 className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider border-b border-gray-50 pb-2">
              2. Sourcing & Capabilities
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 block">Core Capabilities *</label>
              <input
                type="text"
                required
                value={capabilityInput}
                onChange={e => setCapabilityInput(e.target.value)}
                placeholder="e.g. Organic Certification, Cold Chain Management, Dry Mill"
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 focus:border-emerald-700 bg-gray-50/30"
              />
              <p className="text-[10px] text-gray-400 font-medium">Comma-separated tags representing your core expert skills, tech or assets.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 block">Trade & Sourcing Objectives *</label>
              <input
                type="text"
                required
                value={lookingForInput}
                onChange={e => setLookingForInput(e.target.value)}
                placeholder="e.g. Seed Investors, EU Distributors, Cold Storage Equipment"
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 focus:border-emerald-700 bg-gray-50/30"
              />
              <p className="text-[10px] text-gray-400 font-medium">Comma-separated goals representing what your organization is seeking to source.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 block">Detailed Overview *</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Provide a professional corporate overview detailing your business mission, supply chain, and partnerships..."
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 focus:border-emerald-700 bg-gray-50/30"
              ></textarea>
              <p className="text-[10px] text-gray-400 font-medium leading-tight">
                This narrative will be processed by our server-side LLM cascade to find matches with other trade partners.
              </p>
            </div>
          </div>

        </div>

        {/* Submit Button Section */}
        <div className="flex justify-between items-center border-t border-gray-100 pt-6">
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold bg-emerald-50 px-3 py-1.5 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            Your enterprise will be instantly listed in the verified search registry.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-900 hover:bg-emerald-950 text-white px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-emerald-900/10"
          >
            <Save className="w-4 h-4" /> {loading ? 'Registering...' : 'Publish Profile'}
          </button>
        </div>

      </form>

    </div>
  );
}
