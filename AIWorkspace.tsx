import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, Brain, Bot, HelpCircle, CheckCircle, ArrowRight, ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { Business, ChatMessage } from '../types';

interface AIWorkspaceProps {
  activeProfile: Business | null;
  businesses: Business[];
  prefilledPrompt: string | null;
  clearPrefilledPrompt: () => void;
}

interface MatchRecommendation {
  businessId: string;
  businessName: string;
  matchScore: number;
  strategicReason: string;
  suggestedAction: string;
}

export default function AIWorkspace({ activeProfile, businesses, prefilledPrompt, clearPrefilledPrompt }: AIWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'match'>('chat');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { 
      id: 'init-1', 
      sender: 'assistant', 
      text: 'Greetings. I am the UBIX Business Co-pilot. Scanned the Uganda Business Exchange Directory. I can draft partnership agreements, evaluate your capital readiness, or search our database for complementary enterprises. How can I support your growth today?', 
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Recommendations state
  const [recommendations, setRecommendations] = useState<MatchRecommendation[]>([]);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState('');
  const [isAiPoweredMatch, setIsAiPoweredMatch] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  // Handle prefilled prompts (e.g. "Draft proposal to...") from other tabs
  useEffect(() => {
    if (prefilledPrompt) {
      setActiveTab('chat');
      setChatInput(prefilledPrompt);
      clearPrefilledPrompt();
    }
  }, [prefilledPrompt]);

  // Execute Matchmaking
  const handleFetchMatches = async () => {
    if (!activeProfile) return;
    setMatchLoading(true);
    setMatchError('');
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyId: activeProfile.id }),
      });
      const data = await res.json();
      if (data.recommendations) {
        setRecommendations(data.recommendations);
        setIsAiPoweredMatch(data.aiPowered || false);
      } else {
        setMatchError('Could not process strategic matchmaking.');
      }
    } catch (err) {
      setMatchError('Failed to establish connection with UBIX matchmaking server.');
    } finally {
      setMatchLoading(false);
    }
  };

  // Run initial match if workspace is active and tab selected
  useEffect(() => {
    if (activeProfile && activeTab === 'match' && recommendations.length === 0) {
      handleFetchMatches();
    }
  }, [activeProfile, activeTab]);

  // Clear matches when switching workspace
  useEffect(() => {
    setRecommendations([]);
  }, [activeProfile]);

  // Send Message in Chat
  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = customText || chatInput;
    if (!textToSend.trim() || chatLoading) return;

    const userMsg: ChatMessage = {
      id: 'user-' + Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!customText) setChatInput('');
    setChatLoading(true);

    try {
      const chatHistoryForServer = [...chatMessages, userMsg].slice(-8); // send last 8 turns

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistoryForServer,
          userProfile: activeProfile
        })
      });

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: 'assistant-' + Math.random().toString(36).substr(2, 9),
        sender: 'assistant',
        text: data.text || 'Apologies. I experienced a connectivity interruption.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      // Local offline fallback response
      const assistantMsg: ChatMessage = {
        id: 'assistant-fallback',
        sender: 'assistant',
        text: 'I apologize, but I could not establish a connection to our server-side LLM gateway. Please confirm your internet connection and that the GEMINI_API_KEY is active in the Secrets menu.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, assistantMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  // Prompt suggestions
  const suggestions = [
    'Recommend an agribusiness partner in Western Uganda.',
    'Draft a 100-word co-investment proposal to Nile Venture Partners.',
    'What tenders are currently open for solar engineering groups?',
    'Write a B2B supply proposal seeking biodegradable packaging.'
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="ai-workspace-tab">
      
      {/* Sidebar Controls */}
      <div className="lg:col-span-3 bg-white border border-gray-100 p-5 rounded-2xl shadow-sm h-fit space-y-4">
        <div>
          <h3 className="font-extrabold text-sm text-gray-950 flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-emerald-800 animate-pulse" /> UBIX AI Portal
          </h3>
          <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">
            Harnessing the Gemini 3.5 model family for real-time market matchmaking and trade document drafting.
          </p>
        </div>

        <div className="flex flex-col gap-2 border-t border-gray-50 pt-4">
          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'chat' ? 'bg-emerald-50 text-emerald-900 border-l-4 border-emerald-900' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <Bot className="w-4 h-4" /> UBIX Business Co-pilot
          </button>

          <button
            onClick={() => setActiveTab('match')}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'match' ? 'bg-emerald-50 text-emerald-900 border-l-4 border-emerald-900' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <Sparkles className="w-4 h-4 animate-bounce" /> Matchmaking Engine
          </button>
        </div>

        {activeProfile && (
          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 space-y-1.5 text-xs text-gray-600">
            <span className="text-[9px] font-bold text-gray-400 font-mono uppercase tracking-wider block">COMPARING AS</span>
            <span className="font-bold text-gray-950 block">{activeProfile.name}</span>
            <p className="text-[10px] text-gray-400 leading-snug">Seek objectives: "{activeProfile.lookingFor[0] || 'Expand networks'}"</p>
          </div>
        )}
      </div>

      {/* Main Workspace Frame */}
      <div className="lg:col-span-9 bg-white border border-gray-100 rounded-2xl shadow-sm h-[650px] flex flex-col justify-between overflow-hidden relative">
        
        {/* TAB 1: Chat Assistant */}
        {activeTab === 'chat' && (
          <>
            {/* Chat Messages */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50/20">
              {chatMessages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border text-xs font-bold ${msg.sender === 'user' ? 'bg-emerald-900 text-white border-emerald-950' : 'bg-white text-emerald-800 border-gray-100 shadow-sm'}`}>
                    {msg.sender === 'user' ? 'ME' : 'UX'}
                  </div>
                  <div className={`p-4 rounded-xl text-xs space-y-1.5 leading-relaxed shadow-sm ${msg.sender === 'user' ? 'bg-emerald-900 text-white border border-emerald-950' : 'bg-white text-gray-800 border border-gray-50'}`}>
                    {/* Render message formatting slightly if simple markdown */}
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                    <span className={`block text-[9px] text-right ${msg.sender === 'user' ? 'text-emerald-300' : 'text-gray-400'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex gap-3 max-w-[80%]">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border bg-white text-emerald-800 border-gray-100 shadow-sm text-xs font-bold animate-pulse">
                    UX
                  </div>
                  <div className="bg-white border border-gray-50 p-4 rounded-xl shadow-sm text-xs text-gray-500 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-800 animate-bounce"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-800 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-800 animate-bounce [animation-delay:0.4s]"></span>
                    <span>AI Co-pilot evaluating Kampala trade registers...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggesters and Chat Bar */}
            <div className="p-4 bg-white border-t border-gray-50 space-y-3.5">
              {chatMessages.length === 1 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider block">Suggested Inquiries</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(undefined, s)}
                        className="p-2.5 text-left bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-700 text-gray-700 hover:text-emerald-950 rounded-lg text-[11px] font-medium leading-snug transition-all"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Ask the Co-pilot to draft a bid, analyze sectors, or find investors..."
                  id="chat-input"
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50/50"
                />
                <button
                  type="submit"
                  disabled={chatLoading}
                  className="bg-emerald-900 hover:bg-emerald-950 text-white px-4 rounded-lg flex items-center justify-center transition-colors shadow-md shadow-emerald-900/10"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        )}

        {/* TAB 2: Matchmaking Engine */}
        {activeTab === 'match' && (
          <div className="flex-1 p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                <div>
                  <h3 className="font-extrabold text-base text-gray-950 tracking-tight">AI Capability Matchmaking</h3>
                  <p className="text-xs text-gray-500">Cross-comparing your profile objectives against the Uganda trade register database.</p>
                </div>
                {activeProfile && (
                  <button
                    onClick={handleFetchMatches}
                    disabled={matchLoading}
                    className="p-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-bold text-gray-600 flex items-center gap-1 transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${matchLoading ? 'animate-spin' : ''}`} /> Recalculate
                  </button>
                )}
              </div>

              {!activeProfile ? (
                <div className="bg-amber-50 border border-amber-200 p-8 rounded-xl text-center space-y-3 max-w-md mx-auto my-12">
                  <AlertCircle className="w-8 h-8 text-amber-800 mx-auto" />
                  <h4 className="font-bold text-amber-950 text-sm">Enterprise Workspace Inactive</h4>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    You are exploring as a Guest. Matchmaking requires deep company profile parameters. Please select or register a business workspace profile in the switcher above.
                  </p>
                </div>
              ) : matchLoading ? (
                <div className="text-center py-20 space-y-4">
                  <div className="w-12 h-12 border-4 border-emerald-900/10 border-t-emerald-900 rounded-full animate-spin mx-auto"></div>
                  <div className="space-y-1">
                    <span className="font-bold text-xs text-gray-950 block">UBIX AI Matchmaker Executing</span>
                    <p className="text-[11px] text-gray-500">Querying server-side model with capabilities & trade parameters...</p>
                  </div>
                </div>
              ) : matchError ? (
                <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-center text-xs text-red-700 max-w-sm mx-auto my-12 space-y-2">
                  <AlertCircle className="w-6 h-6 text-red-700 mx-auto" />
                  <span className="font-bold block">Matchmaking Connection Failure</span>
                  <p className="text-red-600">{matchError}</p>
                </div>
              ) : recommendations.length > 0 ? (
                <div className="space-y-4">
                  {/* Status Indicator */}
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider">Top 3 Strategic Recommendations Matches:</span>
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[9px] font-bold font-mono">
                      {isAiPoweredMatch ? 'GEMINI-3.5-FLASH POWERED' : 'HEURISTIC RULE ENGINE'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {recommendations.map((rec) => (
                      <div key={rec.businessId} className="bg-white border border-gray-100 hover:border-emerald-700/30 p-5 rounded-xl shadow-sm space-y-3.5 transition-all">
                        <div className="flex justify-between items-baseline">
                          <span className="font-extrabold text-sm text-gray-950">{rec.businessName}</span>
                          <span className="text-emerald-800 bg-emerald-50 font-mono font-bold text-xs px-2 py-0.5 rounded">
                            {rec.matchScore}% Match Score
                          </span>
                        </div>
                        
                        <p className="text-xs text-gray-600 leading-relaxed">
                          <span className="font-bold text-gray-900 block mb-0.5">Strategic Alignment Complementarity:</span>
                          {rec.strategicReason}
                        </p>

                        <div className="border-t border-gray-50 pt-3 flex justify-between items-center text-[11px]">
                          <span className="text-gray-400 font-mono">ACTIONABLE NEXT STEP:</span>
                          <span className="text-emerald-800 font-bold bg-emerald-50/30 px-2.5 py-1 rounded border border-emerald-100/30">
                            {rec.suggestedAction}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 space-y-4 max-w-xs mx-auto">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-bold text-gray-900 text-xs">Unleash AI Matchmaking</h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Scan the entire registered cooperative, investor, and logistics sector network in Uganda to find partners matching your needs.
                    </p>
                  </div>
                  <button
                    onClick={handleFetchMatches}
                    id="btn-trigger-ai-matchmaker"
                    className="bg-emerald-900 hover:bg-emerald-950 text-white px-5 py-2.5 rounded-lg text-xs font-bold transition-all shadow-md shadow-emerald-900/10"
                  >
                    Run Matchmaker Search
                  </button>
                </div>
              )}
            </div>

            {/* Disclaimer disclaimer */}
            <div className="text-[10px] text-gray-400 font-mono text-center border-t border-gray-50 pt-4 leading-relaxed">
              UBIX AI Matchmaker recommendations are produced server-side. Review match profiles before initiating capital transfers.
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
