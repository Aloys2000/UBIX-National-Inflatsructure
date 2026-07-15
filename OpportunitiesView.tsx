import React, { useState } from 'react';
import { FileText, Plus, Search, MapPin, DollarSign, Calendar, ShieldCheck, ArrowRight, X, AlertCircle } from 'lucide-react';
import { Opportunity } from '../types';

interface OpportunitiesViewProps {
  opportunities: Opportunity[];
  activeProfile: any;
  onPostOpportunity: (op: Partial<Opportunity>) => Promise<boolean>;
}

export default function OpportunitiesView({ opportunities, activeProfile, onPostOpportunity }: OpportunitiesViewProps) {
  const [showPostModal, setShowPostModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [interestLogged, setInterestLogged] = useState<string | null>(null);

  // Post form state
  const [title, setTitle] = useState('');
  const [sector, setSector] = useState('Agribusiness');
  const [type, setType] = useState('Tender');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [budget, setBudget] = useState('');
  const [requirementText, setRequirementText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [postError, setPostError] = useState('');

  // Handle Form Submission
  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !budget || !deadline) {
      setPostError('Please fill in all mandatory fields.');
      return;
    }
    setPostError('');
    setSubmitting(true);

    const requirements = requirementText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const success = await onPostOpportunity({
      title,
      publisherId: activeProfile?.id || 'guest',
      publisherName: activeProfile?.name || 'Ecosystem Guest Explorer',
      sector,
      type,
      description,
      deadline,
      budget,
      requirements: requirements.length > 0 ? requirements : ['Register in UBIX directory', 'Tax compliance Certificate']
    });

    if (success) {
      // Reset form
      setTitle('');
      setDescription('');
      setDeadline('');
      setBudget('');
      setRequirementText('');
      setShowPostModal(false);
    } else {
      setPostError('Failed to publish opportunity to Express server.');
    }
    setSubmitting(false);
  };

  const filteredOpportunities = opportunities.filter(op => {
    const matchesSearch = op.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          op.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          op.publisherName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || op.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6" id="opportunities-tab">
      
      {/* Opportunities Header Card */}
      <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="font-extrabold text-lg text-gray-950 tracking-tight">Trade & Capital Opportunities</h2>
          <p className="text-xs text-gray-500">Apply for active government tenders, private institutional grants, and strategic distributor sourcing channels.</p>
        </div>

        {activeProfile ? (
          <button
            onClick={() => setShowPostModal(true)}
            id="btn-publish-opportunity"
            className="bg-emerald-900 hover:bg-emerald-950 text-white px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-emerald-900/10"
          >
            <Plus className="w-4 h-4" /> Publish New Opportunity
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200 p-3 rounded-lg text-xs leading-none">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Select/Register Profile workspace above to publish opportunities.</span>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex gap-4 w-full md:w-auto">
          {/* Search bar */}
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search tenders, grants..."
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50/50"
            />
          </div>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50/50"
          >
            <option value="All">All Types</option>
            <option value="Tender">Tenders</option>
            <option value="Grant">Grants</option>
            <option value="Investment">Investment Rounds</option>
            <option value="Partnership">Strategic Partnerships</option>
            <option value="Supplier">Supplier Procurement</option>
          </select>
        </div>

        <span className="text-xs text-gray-400 font-mono">
          {filteredOpportunities.length} opportunities currently open
        </span>
      </div>

      {/* Opportunities List */}
      <div className="space-y-6">
        {filteredOpportunities.map((op) => {
          const hasExpressed = interestLogged === op.id;

          return (
            <div key={op.id} className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm space-y-4 hover:border-gray-200 transition-colors">
              
              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-gray-50 pb-3">
                <div className="space-y-1">
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-100/50 px-2.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase tracking-wider">
                    {op.type} · {op.sector}
                  </span>
                  <h3 className="font-extrabold text-sm text-gray-950 block">{op.title}</h3>
                  <p className="text-[10px] text-gray-500 font-medium font-mono">
                    Published by: <span className="text-gray-900 font-bold">{op.publisherName}</span>
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-emerald-800 font-mono font-bold text-sm block">{op.budget}</span>
                  <span className="text-[9px] text-gray-400 font-mono block">Budget Allocation</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-gray-600 leading-relaxed">
                {op.description}
              </p>

              {/* Requirements */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider block">Application Requirements</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-600">
                  {op.requirements.map((req, idx) => (
                    <div key={idx} className="flex gap-2 items-center bg-gray-50 px-3 py-2 border border-gray-100 rounded-lg">
                      <span className="w-1 h-1 rounded-full bg-emerald-800 shrink-0"></span>
                      <span className="truncate">{req}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="border-t border-gray-50 pt-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                <div className="flex items-center gap-1 text-[11px] font-mono text-gray-500">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" /> Apply Before: <span className="font-bold text-gray-700">{op.deadline}</span>
                </div>

                {hasExpressed ? (
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-2 rounded-lg font-bold flex items-center gap-1.5 leading-none">
                    <ShieldCheck className="w-4 h-4 text-emerald-800" /> Proposal Interest Registered Successfully
                  </div>
                ) : (
                  <button
                    onClick={() => setInterestLogged(op.id)}
                    className="bg-emerald-900 hover:bg-emerald-950 text-white px-4 py-2.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
                  >
                    Express Sourcing Interest <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Post Modal */}
      {showPostModal && (
        <div className="fixed inset-0 bg-gray-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white border border-gray-100 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="font-black text-base text-gray-950">Publish Trade/Capital Sourcing Opportunity</h3>
                <p className="text-xs text-gray-500">List an active procurement tender, commercial RFP, or partnership grant.</p>
              </div>
              <button 
                onClick={() => setShowPostModal(false)}
                className="p-1.5 border border-gray-200 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handlePostSubmit} className="p-6 overflow-y-auto space-y-4">
              {postError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> {postError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Opportunity Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Sourcing Organic Sunflower Oil Seed Pressing Mills"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Strategic Sector</label>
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
                  <label className="text-xs font-bold text-gray-700 block">Opportunity Type</label>
                  <select
                    value={type}
                    onChange={e => setType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50"
                  >
                    <option value="Tender">Tender (Procurement)</option>
                    <option value="Grant">Grant (Funding)</option>
                    <option value="Investment">Investment Round</option>
                    <option value="Partnership">Strategic Partnership</option>
                    <option value="Supplier">Supplier Sourcing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Budget Allocation *</label>
                  <input
                    type="text"
                    required
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    placeholder="e.g. UGX 50,000,000"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Application Deadline *</label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Detailed Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Provide comprehensive details about the sourcing opportunity, scope, and strategic objectives."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                ></textarea>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Compliance Requirements (One per line)</label>
                <textarea
                  rows={2}
                  value={requirementText}
                  onChange={e => setRequirementText(e.target.value)}
                  placeholder="e.g. Tax Compliance Certificate&#10;Registered in Uganda with URSB&#10;Prior supply references"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                ></textarea>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-900 hover:bg-emerald-950 text-white font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider transition-colors"
                >
                  {submitting ? 'Publishing...' : 'Publish Trade Opportunity'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
