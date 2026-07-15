import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_BUSINESSES, INITIAL_OPPORTUNITIES, INITIAL_EVENTS } from './src/data';
import { Business, Opportunity, Event, WaitlistEntry } from './src/types';

const STORE_FILE = path.join(process.cwd(), 'ubix_db_store.json');

// Initialize Store
let store: {
  businesses: Business[];
  opportunities: Opportunity[];
  events: Event[];
  waitlist: WaitlistEntry[];
} = {
  businesses: [...INITIAL_BUSINESSES],
  opportunities: [...INITIAL_OPPORTUNITIES],
  events: [...INITIAL_EVENTS],
  waitlist: []
};

// Load existing data if available
try {
  if (fs.existsSync(STORE_FILE)) {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    store = {
      businesses: parsed.businesses || [...INITIAL_BUSINESSES],
      opportunities: parsed.opportunities || [...INITIAL_OPPORTUNITIES],
      events: parsed.events || [...INITIAL_EVENTS],
      waitlist: parsed.waitlist || []
    };
    console.log('Successfully loaded persistent store from', STORE_FILE);
  } else {
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
    console.log('Initialized persistent store file at', STORE_FILE);
  }
} catch (err) {
  console.error('Error reading/writing store file, using in-memory fallback', err);
}

function saveStore() {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save store', err);
  }
}

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log('Gemini API client initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
  }
} else {
  console.log('GEMINI_API_KEY not found. Running in resilient mock matchmaking mode.');
}

// Resilient helper to call Gemini with a model fallback cascade and retry mechanism
async function generateContentWithFallback(params: {
  contents: any;
  config?: any;
}) {
  if (!ai) {
    throw new Error('Gemini AI client is not initialized.');
  }

  // Priority queue of models to handle demand spikes & rate limits
  const modelsToTry = ['gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
  let lastError: any = null;

  for (const model of modelsToTry) {
    let retries = 2; // Retry twice per model for transient errors
    while (retries >= 0) {
      try {
        console.log(`[UBIX AI] Attempting model generateContent: ${model} (${retries} retries left)`);
        const response = await ai.models.generateContent({
          model: model,
          contents: params.contents,
          config: params.config,
        });
        return { response, model };
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || String(err);
        const status = err?.status || '';
        
        const isTransientError = 
          errMsg.includes('503') || 
          errMsg.includes('429') || 
          errMsg.includes('ResourceExhausted') || 
          errMsg.includes('UNAVAILABLE') || 
          status === 'UNAVAILABLE' ||
          status === 503 ||
          status === 429;

        if (isTransientError && retries > 0) {
          console.log(`[UBIX AI] Transient error from ${model}: ${errMsg}. Retrying in 1.2s...`);
          await new Promise(resolve => setTimeout(resolve, 1200));
          retries--;
        } else {
          console.log(`[UBIX AI] Non-retryable or final error for model ${model}: ${errMsg}`);
          break; // Move to the next fallback model
        }
      }
    }
  }

  throw lastError || new Error('All models in fallback cascade failed.');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Log API requests
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`[API Request] ${req.method} ${req.path}`);
    }
    next();
  });

  // API: Get Directory
  app.get('/api/businesses', (req, res) => {
    res.json(store.businesses);
  });

  // API: Register Profile
  app.post('/api/businesses', (req, res) => {
    const newBiz: Business = {
      ...req.body,
      id: req.body.id || 'b-' + Math.random().toString(36).substr(2, 9),
      verified: true // Auto-verify in sandbox
    };

    // Prevent duplicates
    const idx = store.businesses.findIndex(b => b.email === newBiz.email || b.name === newBiz.name);
    if (idx >= 0) {
      store.businesses[idx] = newBiz;
    } else {
      store.businesses.push(newBiz);
    }

    saveStore();
    res.json({ success: true, business: newBiz });
  });

  // API: Opportunities
  app.get('/api/opportunities', (req, res) => {
    res.json(store.opportunities);
  });

  app.post('/api/opportunities', (req, res) => {
    const newOp: Opportunity = {
      ...req.body,
      id: 'op-' + Math.random().toString(36).substr(2, 9)
    };
    store.opportunities.unshift(newOp);
    saveStore();
    res.json({ success: true, opportunity: newOp });
  });

  // API: Events
  app.get('/api/events', (req, res) => {
    res.json(store.events);
  });

  app.post('/api/events', (req, res) => {
    const newEvent: Event = {
      ...req.body,
      id: 'e-' + Math.random().toString(36).substr(2, 9)
    };
    store.events.unshift(newEvent);
    saveStore();
    res.json({ success: true, event: newEvent });
  });

  // API: Waitlist
  app.get('/api/waitlist', (req, res) => {
    res.json(store.waitlist);
  });

  app.post('/api/waitlist', (req, res) => {
    const signup: WaitlistEntry = {
      id: 'wl-' + Math.random().toString(36).substr(2, 9),
      fullName: req.body.fullName,
      email: req.body.email,
      companyName: req.body.companyName || 'N/A',
      sector: req.body.sector || 'Unspecified',
      userType: req.body.userType || 'Entrepreneur',
      timestamp: new Date().toISOString()
    };

    const exists = store.waitlist.some(w => w.email.toLowerCase() === signup.email.toLowerCase());
    if (!exists) {
      store.waitlist.push(signup);
      saveStore();
    }
    res.json({ success: true, entry: signup });
  });

  // AI Matching Endpoint: Recommends partners from directory using Gemini
  app.post('/api/ai/recommend', async (req, res) => {
    const { companyId } = req.body;
    const targetBiz = store.businesses.find(b => b.id === companyId);

    if (!targetBiz) {
      return res.status(404).json({ error: 'Company profile not found for matchmaking' });
    }

    // Prepare system instructions & target company profiles for comparison
    const otherBusinesses = store.businesses.filter(b => b.id !== targetBiz.id);

    const context = `
You are the AI Matchmaker for UBIX (Uganda Business & Innovation Exchange).
We have a target business seeking strategic partners:
- Name: "${targetBiz.name}"
- Sector: "${targetBiz.sector}"
- Type: "${targetBiz.type}"
- Location: "${targetBiz.location}"
- Description: "${targetBiz.description}"
- Key Capabilities: ${JSON.stringify(targetBiz.capabilities)}
- Looking For: ${JSON.stringify(targetBiz.lookingFor)}

Below is the directory of other registered businesses in the UBIX ecosystem:
${JSON.stringify(otherBusinesses.map(b => ({
  id: b.id,
  name: b.name,
  sector: b.sector,
  type: b.type,
  location: b.location,
  description: b.description,
  capabilities: b.capabilities,
  lookingFor: b.lookingFor
})), null, 2)}

Provide exactly 3 strategic match recommendations from the directory above.
Format your output strictly as a JSON array of recommendation objects with the following properties:
- "businessId": string (must match an ID from the directory list)
- "businessName": string
- "matchScore": number (0 to 100 representing strength of match)
- "strategicReason": string (brief, professional explanation in 2-3 sentences of how they complement each other, e.g. supplying what they are looking for)
- "suggestedAction": string (immediate step, e.g., "Schedule a call to discuss direct Arabica sourcing")

Return only the valid JSON array. Do not include markdown code block characters like \`\`\`json or trailing comments.
`;

    if (ai) {
      try {
        const { response, model } = await generateContentWithFallback({
          contents: context,
          config: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        });

        const text = response.text || '[]';
        // Parse the JSON safely
        const recommendations = JSON.parse(text.trim());
        return res.json({ recommendations, aiPowered: true, modelUsed: model });
      } catch (err: any) {
        console.log('[UBIX AI] Gemini matchmaking temporarily unavailable, falling back to rule-based matching:', err?.message || err);
      }
    }

    // Resilient Fallback Matching (Local heuristic)
    console.log('Executing local matchmaking heuristic...');
    const localMatches = otherBusinesses
      .map(b => {
        // Calculate basic matching score
        let score = 50; // baseline

        // Same sector bonus
        if (b.sector === targetBiz.sector) score += 20;

        // "Looking For" intersection with "Capabilities"
        const targetLookingFor = targetBiz.lookingFor.map(s => s.toLowerCase());
        const bCapabilities = b.capabilities.map(s => s.toLowerCase());
        const matchedNeeds = targetLookingFor.filter(need => 
          bCapabilities.some(cap => cap.includes(need) || need.includes(cap))
        );
        score += matchedNeeds.length * 15;

        // Reciprocal checks
        const bLookingFor = b.lookingFor.map(s => s.toLowerCase());
        const targetCapabilities = targetBiz.capabilities.map(s => s.toLowerCase());
        const matchedOffered = bLookingFor.filter(need => 
          targetCapabilities.some(cap => cap.includes(need) || need.includes(cap))
        );
        score += matchedOffered.length * 10;

        // Bounds check
        score = Math.min(score, 98);

        // Generate custom reason
        let reason = `Complementary operations in ${b.sector}. `;
        if (matchedNeeds.length > 0) {
          reason += `${b.name} provides expertise in ${b.capabilities.slice(0, 2).join(', ')} which targets your goal of "${targetBiz.lookingFor[0]}".`;
        } else {
          reason += `As a ${b.type} and with their established standing in ${b.location}, they present a direct networking or syndication pathway for your expansion.`;
        }

        let action = `Schedule a B2B meeting to explorer synergies in ${targetBiz.sector}.`;
        if (targetBiz.type === 'Startup' && b.type === 'Investor') {
          action = 'Submit investment pitch deck and schedule introductory meeting.';
        } else if (b.type === 'Innovation Hub') {
          action = 'Contact hub coordinator for access to corporate incubation networks.';
        }

        return {
          businessId: b.id,
          businessName: b.name,
          matchScore: score,
          strategicReason: reason,
          suggestedAction: action
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 3);

    return res.json({ recommendations: localMatches, aiPowered: false });
  });

  // AI Chat Assistant Endpoint: Contextual Chat with Gemini
  app.post('/api/ai/chat', async (req, res) => {
    const { messages, userProfile } = req.body;

    const chatHistoryContext = messages || [];
    const activeProfileText = userProfile 
      ? `Active User Profile:\n- Name: "${userProfile.name}"\n- Sector: "${userProfile.sector}"\n- Type: "${userProfile.type}"\n- Location: "${userProfile.location}"\n- Capabilities: ${JSON.stringify(userProfile.capabilities)}\n- Seeking: ${JSON.stringify(userProfile.lookingFor)}`
      : 'Active User Profile: Guest (Not yet registered)';

    // Build ecosystem context summary
    const bizSummary = store.businesses.map(b => `- ${b.name} (${b.type}, ${b.sector} in ${b.location}): ${b.description.substring(0, 100)}...`).join('\n');
    const opSummary = store.opportunities.map(o => `- ${o.title} (${o.type} by ${o.publisherName}): Budget: ${o.budget}`).join('\n');

    const systemInstruction = `
You are the UBIX Business Co-pilot, a highly professional AI business advisor and matchmaking expert.
You are part of the digital infrastructure of the Uganda Business & Innovation Exchange (UBIX).
Your objective is to provide elite strategy support, business matchmaking, grant/tender mapping, and strategic advice for enterprises operating in Uganda and East Africa.

${activeProfileText}

Current UBIX Ecosystem Directory Context (Use these real companies in your answers when relevant):
${bizSummary}

Active Opportunities listed on UBIX:
${opSummary}

Tone and Style Guidelines:
1. Speak with professional, highly composed, strategic authority (like an elite consultant or venture partner).
2. Never sound generic. Reference specific Ugandan economic realities, trade policies, agricultural sectors, or geographic zones (Kampala, Mbarara, Gulu, Mbale, Jinja) when answering.
3. Keep your replies structured, clear, and actionable. Use bullet points or numbered guides for strategic recommendations.
4. When asked about potential partners, match them with actual entities from the UBIX Directory above.
5. If the user wants to draft a message to an investor/partner, write a polished, high-conversion, professional introductory proposal.
6. Address yourself as the "UBIX Co-pilot".
`;

    // Construct request to Gemini
    if (ai) {
      try {
        // Map messages to Gemini Content schema
        // We'll pass the conversation history
        const contents = chatHistoryContext.map((msg: any) => ({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        }));

        // Generate response with fallback cascade
        const { response, model } = await generateContentWithFallback({
          contents: contents,
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.7
          }
        });

        return res.json({ text: response.text || 'I could not generate a response.', aiPowered: true, modelUsed: model });
      } catch (err: any) {
        console.log('[UBIX AI] Gemini chat assistant temporarily unavailable, falling back to local expert rule-base:', err?.message || err);
      }
    }

    // Resilient Fallback Expert Chat response (Offline-friendly)
    const lastUserMessage = chatHistoryContext[chatHistoryContext.length - 1]?.text || '';
    let responseText = "Greetings. I am your UBIX Business Co-pilot. ";

    const normalizedMsg = lastUserMessage.toLowerCase();
    if (normalizedMsg.includes('hello') || normalizedMsg.includes('hi ')) {
      responseText += `Welcome to the Uganda Business & Innovation Exchange. I have scanned the directory and see that we currently host ${store.businesses.length} verified companies and ${store.opportunities.length} open opportunities across Uganda. How can I assist your strategic growth, partnership discovery, or opportunity matching today?`;
    } else if (normalizedMsg.includes('coffee') || normalizedMsg.includes('agribusiness') || normalizedMsg.includes('agriculture')) {
      responseText += `Agribusiness is the backbone of Uganda's economy, contributing over 24% to the GDP. On UBIX, we have key players in this space, including:\n\n1. **Kigezi Organic Coffee Producers** (Kabale) – Sourcing high-altitude Arabica.\n2. **Matooke Hub Uganda** (Mbarara) – Connecting banana farmers using smart logistics.\n\nThere is currently an active opportunity: **"${store.opportunities[0].title}"** posted by the Ministry of ICT, and an agribusiness sourcing partnership posted by Kigezi Coffee. Would you like me to draft a collaborative proposal to either of these organizations?`;
    } else if (normalizedMsg.includes('fund') || normalizedMsg.includes('grant') || normalizedMsg.includes('invest') || normalizedMsg.includes('money')) {
      responseText += `Capital allocation and investor readiness are critical vectors for Ugandan enterprises. In the UBIX system, we have active institutional investors like **Nile Venture Partners** ($100k-$500k ticket sizes). Currently available opportunities include the **"Off-grid Renewable Energy Scaling Grant"** ($50,000 USD). \n\nTo increase your chance of match, I can help you structure your pitch deck, format your corporate credentials, or write a direct corporate syndicate application. What would you like to build first?`;
    } else {
      responseText += `I have registered your interest in "${lastUserMessage}". To help your business navigate the Ugandan market, I recommend inspecting our **Business Directory** (which contains tech hubs like Outbox, fintechs like E-Sente, and agricultural enterprises) and applying for open **Tenders and Grants** in the Opportunities panel. \n\nI can write introduction messages, draft regulatory checklists, or recommend specific business matches. Please let me know how I can guide your enterprise today!`;
    }

    return res.json({ text: responseText, aiPowered: false });
  });

  // Serve static assets & Vite setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[UBIX Server] Active on port ${PORT} - Ingress reverse proxy operational.`);
  });
}

startServer();
