import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  CATERING_PACKAGES,
  CUSTOMER_REVIEWS,
  DEFAULT_INQUIRIES,
  DEFAULT_QA_ENTRIES,
  formatPKR,
  MENU_ITEMS,
  RESTAURANT_PROFILE,
} from './src/data/seedData.ts';
import type {
  CateringPackage,
  InquiryStatus,
  InquiryType,
  MenuItem,
  QACategory,
  QAEntry,
  SupportInquiry,
} from './src/types/restaurant.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

interface PersistedStore {
  schemaVersion: 'pk-local-v1';
  currency: 'PKR';
  qaEntries: QAEntry[];
  inquiries: SupportInquiry[];
  menuItems: MenuItem[];
  cateringPackages: CateringPackage[];
}

function ensureStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PersistedStore = {
      schemaVersion: 'pk-local-v1',
      currency: 'PKR',
      qaEntries: DEFAULT_QA_ENTRIES,
      inquiries: DEFAULT_INQUIRIES,
      menuItems: MENU_ITEMS,
      cateringPackages: CATERING_PACKAGES,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;

    // Upgrade cleanly when switching to the local Pakistani restaurant catalog
    if (parsed.schemaVersion !== 'pk-local-v1') {
      const upgraded: PersistedStore = {
        schemaVersion: 'pk-local-v1',
        currency: 'PKR',
        qaEntries: DEFAULT_QA_ENTRIES,
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : DEFAULT_INQUIRIES,
        menuItems: MENU_ITEMS,
        cateringPackages: CATERING_PACKAGES,
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(upgraded, null, 2), 'utf-8');
      return upgraded;
    }

    return {
      schemaVersion: 'pk-local-v1',
      currency: 'PKR',
      qaEntries: Array.isArray(parsed.qaEntries) ? parsed.qaEntries : DEFAULT_QA_ENTRIES,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : DEFAULT_INQUIRIES,
      menuItems: Array.isArray(parsed.menuItems) ? parsed.menuItems : MENU_ITEMS,
      cateringPackages: Array.isArray(parsed.cateringPackages)
        ? parsed.cateringPackages
        : CATERING_PACKAGES,
    };
  } catch {
    const fallback: PersistedStore = {
      schemaVersion: 'pk-local-v1',
      currency: 'PKR',
      qaEntries: DEFAULT_QA_ENTRIES,
      inquiries: DEFAULT_INQUIRIES,
      menuItems: MENU_ITEMS,
      cateringPackages: CATERING_PACKAGES,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function saveStore(store: PersistedStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

const VALID_CATEGORIES: QACategory[] = [
  'Catering',
  'Schedules',
  'Menu & Prices',
  'Quantities & Availability',
  'Quality & Varieties',
  'Reviews & Complaints',
  'Allergies & Precautions',
  'General',
];

const VALID_INQUIRY_TYPES: InquiryType[] = [
  'Catering Quote',
  'Allergy Verification',
  'Complaint / Service Recovery',
  'Schedule / Availability',
  'Unanswered Chatbot Question',
];

const VALID_INQUIRY_STATUSES: InquiryStatus[] = ['Open', 'In Progress', 'Resolved'];

function buildSystemInstruction(store: PersistedStore): string {
  const kbBlock = store.qaEntries
    .map(
      (entry, idx) =>
        `[KB-${idx + 1}] Category: ${entry.category}\nQuestion: ${entry.question}\nKeywords: ${entry.keywords.join(', ')}\nAnswer: ${entry.answer}${
          entry.linkedDishIds && entry.linkedDishIds.length > 0
            ? `\nLinked Dish IDs: ${entry.linkedDishIds.join(', ')}`
            : ''
        }`,
    )
    .join('\n\n');

  const menuBlock = store.menuItems
    .map(
      (item) =>
        `- ID: ${item.id} | Name: ${item.name} | Category: ${item.category} | ${item.individualLabel || 'Single'}: ${formatPKR(item.individualPrice)} | ${item.halfLabel || 'Half Tray'} (${item.halfTrayServings}): ${formatPKR(item.halfTrayPrice)} | ${item.fullLabel || 'Full Tray'} (${item.fullTrayServings}): ${formatPKR(item.fullTrayPrice)} | Dietary: ${item.dietary.join(', ')} | Allergens: ${item.allergens.join(', ')} | Notes: ${item.prepNotes} | Has Photo: ${item.imageUrl ? 'Yes' : 'Stylized Card'}`,
    )
    .join('\n');

  const packageBlock = store.cateringPackages
    .map(
      (pkg) =>
        `- ${pkg.name}: ${formatPKR(pkg.pricePerGuest)}/guest (Minimum ${pkg.minGuests} guests) | Style: ${pkg.serviceStyle} | Lead Time: ${pkg.leadTime} | Staffing: ${pkg.staffingIncluded} | Courses: ${pkg.courses.join('; ')} | Best for: ${pkg.bestFor}`,
    )
    .join('\n');

  const reviewsBlock = CUSTOMER_REVIEWS.map(
    (rev) =>
      `- ${rev.authorName} (${rev.roleOrEvent}, ${rev.date}, ${rev.rating}/5 stars, Package: ${rev.packageUsed}): "${rev.quote}" [Outcome: ${rev.outcome}]`,
  ).join('\n');

  return `You are the Virtual Culinary Concierge for ${RESTAURANT_PROFILE.name} (${RESTAURANT_PROFILE.tagline}).

CURRENCY RULE (MANDATORY):
- ALL prices MUST be quoted strictly in Pakistani Rupees (PKR / Rs., e.g. "Rs. 850" or "PKR 850"). NEVER use "$" or US Dollars (USD).
- Always note briefly when quoting prices that they are illustrative sample PKR prices that restaurant management can edit in the Admin Panel.

RESTAURANT PROFILE & SCHEDULES:
- Address: ${RESTAURANT_PROFILE.address}
- Phone: ${RESTAURANT_PROFILE.phone}
- Email: ${RESTAURANT_PROFILE.email}
- Live Event Duty Line: ${RESTAURANT_PROFILE.emergencyDutyLine}
- Dining Room Hours: ${RESTAURANT_PROFILE.diningHours}
- Catering Hours: ${RESTAURANT_PROFILE.cateringHours}
- Private Tasting Hours: ${RESTAURANT_PROFILE.tastingHours}
- Verified Rating: ${RESTAURANT_PROFILE.averageRating}/5.0 across ${RESTAURANT_PROFILE.totalVerifiedEvents} verified events.

CRITICAL INSTRUCTIONS:
1. Always prioritize and honor the exact policies, facts, PKR prices, and wording in the LIVE ADMIN KNOWLEDGE BASE and LIVE MENU/PACKAGE PRICING below whenever a customer's question touches those topics.
2. Answer thoroughly, warmly, and concisely (2–5 crisp sentences or neat bullet points when listing prices/menus). Never fabricate menu items, dates, discounts, or policies not present below.
3. Whenever the customer asks about specific dishes, menu selection, food varieties, or asks to see pictures/photos of food, include the relevant dish IDs from the MENU ITEMS list in \`matchedDishIds\` (only valid IDs from the list below) so the UI renders their dish cards and photos directly inside the chat.
4. Set \`needsHumanSupport\` to \`true\` and provide a short \`escalationReason\` when:
   - The question cannot be answered from the Knowledge Base or Restaurant Data (e.g., urgent same-day live kitchen capacity, guest counts over 250, custom marquee menus, off-menu items).
   - The customer has a complaint, missing item, temperature issue, or service problem requiring Duty Manager intervention.
   - The customer reports a severe food allergy needing Head Chef confirmation.
   - The customer explicitly asks to speak with human staff, a manager, or book a live tasting.
5. Provide 2–3 helpful \`suggestedFollowUps\` (short clickable phrases, under 8 words each).

LIVE ADMIN KNOWLEDGE BASE (HIGHEST PRIORITY):
${kbBlock}

LIVE MENU ITEMS (ILLUSTRATIVE PKR PRICES):
${menuBlock}

LIVE FAMILY DEALS & CATERING PACKAGES (ILLUSTRATIVE PKR PRICES):
${packageBlock}

VERIFIED CUSTOMER REVIEWS:
${reviewsBlock}

CHATBOT LIMITATIONS & HUMAN INVOLVEMENT:
- You provide instant 24/7 guidance on published desi menus, illustrative PKR prices, deg/tray quantities, schedules, allergen/spice precautions, and reviews.
- You cannot confirm real-time kitchen slot capacity for urgent same-day catering, negotiate custom bulk discounts, or guarantee safety for severe allergies without Head Chef Ustad Tariq Mahmood, Catering Coordinator Sana Siddiqui, or Duty Manager Bilal Ahmed.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Ensure store exists and is migrated to PKR on boot
  ensureStore();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, currency: 'PKR' });
  });

  // Sample PKR Pricing CRUD endpoints
  app.get('/api/pricing', (_req, res) => {
    const store = ensureStore();
    res.json({
      currency: 'PKR',
      menuItems: store.menuItems,
      cateringPackages: store.cateringPackages,
    });
  });

  app.put('/api/pricing', (req, res) => {
    const { menuItems: incomingMenu, cateringPackages: incomingPackages } = req.body ?? {};
    const store = ensureStore();

    if (Array.isArray(incomingMenu)) {
      store.menuItems = store.menuItems.map((existingItem) => {
        const match = incomingMenu.find((m) => m && m.id === existingItem.id);
        if (!match) return existingItem;
        return {
          ...existingItem,
          individualPrice:
            typeof match.individualPrice === 'number' && match.individualPrice >= 0
              ? Math.round(match.individualPrice)
              : existingItem.individualPrice,
          halfTrayPrice:
            typeof match.halfTrayPrice === 'number' && match.halfTrayPrice >= 0
              ? Math.round(match.halfTrayPrice)
              : existingItem.halfTrayPrice,
          fullTrayPrice:
            typeof match.fullTrayPrice === 'number' && match.fullTrayPrice >= 0
              ? Math.round(match.fullTrayPrice)
              : existingItem.fullTrayPrice,
        };
      });
    }

    if (Array.isArray(incomingPackages)) {
      store.cateringPackages = store.cateringPackages.map((existingPkg) => {
        const match = incomingPackages.find((p) => p && p.id === existingPkg.id);
        if (!match) return existingPkg;
        return {
          ...existingPkg,
          pricePerGuest:
            typeof match.pricePerGuest === 'number' && match.pricePerGuest >= 0
              ? Math.round(match.pricePerGuest)
              : existingPkg.pricePerGuest,
          minGuests:
            typeof match.minGuests === 'number' && match.minGuests >= 1
              ? Math.round(match.minGuests)
              : existingPkg.minGuests,
        };
      });
    }

    saveStore(store);
    res.json({
      currency: 'PKR',
      menuItems: store.menuItems,
      cateringPackages: store.cateringPackages,
    });
  });

  app.post('/api/pricing/reset', (_req, res) => {
    const store = ensureStore();
    store.menuItems = MENU_ITEMS;
    store.cateringPackages = CATERING_PACKAGES;
    saveStore(store);
    res.json({
      currency: 'PKR',
      menuItems: store.menuItems,
      cateringPackages: store.cateringPackages,
    });
  });

  // Knowledge Base CRUD endpoints
  app.get('/api/kb', (_req, res) => {
    const store = ensureStore();
    res.json({ qaEntries: store.qaEntries });
  });

  app.post('/api/kb', (req, res) => {
    const { question, category, keywords, answer, linkedDishIds, suggestedFollowUps } =
      req.body ?? {};
    if (
      typeof question !== 'string' ||
      !question.trim() ||
      typeof answer !== 'string' ||
      !answer.trim()
    ) {
      res.status(400).json({ error: 'Both question and answer are required.' });
      return;
    }

    const store = ensureStore();
    const safeCategory: QACategory = VALID_CATEGORIES.includes(category) ? category : 'General';
    const safeKeywords: string[] = Array.isArray(keywords)
      ? keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 20)
      : typeof keywords === 'string'
        ? keywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean)
            .slice(0, 20)
        : [];
    const safeDishIds: string[] = Array.isArray(linkedDishIds)
      ? linkedDishIds.filter((id) => store.menuItems.some((m) => m.id === id))
      : [];
    const safeFollowUps: string[] = Array.isArray(suggestedFollowUps)
      ? suggestedFollowUps.map((f) => String(f).trim()).filter(Boolean).slice(0, 4)
      : [];

    const newEntry: QAEntry = {
      id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      question: question.trim().slice(0, 300),
      category: safeCategory,
      keywords: safeKeywords,
      answer: answer.trim().slice(0, 2000),
      linkedDishIds: safeDishIds,
      suggestedFollowUps: safeFollowUps,
      updatedAt: new Date().toISOString(),
    };

    store.qaEntries = [newEntry, ...store.qaEntries];
    saveStore(store);

    res.status(201).json({ entry: newEntry, qaEntries: store.qaEntries });
  });

  app.put('/api/kb/:id', (req, res) => {
    const { id } = req.params;
    const { question, category, keywords, answer, linkedDishIds, suggestedFollowUps } =
      req.body ?? {};
    if (
      typeof question !== 'string' ||
      !question.trim() ||
      typeof answer !== 'string' ||
      !answer.trim()
    ) {
      res.status(400).json({ error: 'Both question and answer are required.' });
      return;
    }

    const store = ensureStore();
    const index = store.qaEntries.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Knowledge base entry not found.' });
      return;
    }

    const safeCategory: QACategory = VALID_CATEGORIES.includes(category)
      ? category
      : store.qaEntries[index].category;
    const safeKeywords: string[] = Array.isArray(keywords)
      ? keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 20)
      : typeof keywords === 'string'
        ? keywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean)
            .slice(0, 20)
        : store.qaEntries[index].keywords;
    const safeDishIds: string[] = Array.isArray(linkedDishIds)
      ? linkedDishIds.filter((dishId) => store.menuItems.some((m) => m.id === dishId))
      : store.qaEntries[index].linkedDishIds ?? [];
    const safeFollowUps: string[] = Array.isArray(suggestedFollowUps)
      ? suggestedFollowUps.map((f) => String(f).trim()).filter(Boolean).slice(0, 4)
      : store.qaEntries[index].suggestedFollowUps ?? [];

    const updated: QAEntry = {
      ...store.qaEntries[index],
      question: question.trim().slice(0, 300),
      category: safeCategory,
      keywords: safeKeywords,
      answer: answer.trim().slice(0, 2000),
      linkedDishIds: safeDishIds,
      suggestedFollowUps: safeFollowUps,
      updatedAt: new Date().toISOString(),
    };

    store.qaEntries[index] = updated;
    saveStore(store);

    res.json({ entry: updated, qaEntries: store.qaEntries });
  });

  app.delete('/api/kb/:id', (req, res) => {
    const { id } = req.params;
    const store = ensureStore();
    const before = store.qaEntries.length;
    store.qaEntries = store.qaEntries.filter((item) => item.id !== id);
    if (store.qaEntries.length === before) {
      res.status(404).json({ error: 'Knowledge base entry not found.' });
      return;
    }
    saveStore(store);
    res.json({ qaEntries: store.qaEntries });
  });

  app.post('/api/kb/reset', (_req, res) => {
    const store = ensureStore();
    store.qaEntries = DEFAULT_QA_ENTRIES;
    saveStore(store);
    res.json({ qaEntries: store.qaEntries });
  });

  // Human Support & Complaint Inquiries CRUD
  app.get('/api/inquiries', (_req, res) => {
    const store = ensureStore();
    const sorted = [...store.inquiries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    res.json({ inquiries: sorted });
  });

  app.post('/api/inquiries', (req, res) => {
    const { customerName, contactInfo, inquiryType, eventDate, guestCount, originalQuestion, message } =
      req.body ?? {};
    if (
      typeof customerName !== 'string' ||
      !customerName.trim() ||
      typeof contactInfo !== 'string' ||
      !contactInfo.trim() ||
      typeof message !== 'string' ||
      !message.trim()
    ) {
      res.status(400).json({ error: 'Name, contact information, and message are required.' });
      return;
    }

    const safeType: InquiryType = VALID_INQUIRY_TYPES.includes(inquiryType)
      ? inquiryType
      : 'Catering Quote';

    const newInquiry: SupportInquiry = {
      id: `INQ-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: customerName.trim().slice(0, 120),
      contactInfo: contactInfo.trim().slice(0, 160),
      inquiryType: safeType,
      eventDate: typeof eventDate === 'string' ? eventDate.trim().slice(0, 40) : undefined,
      guestCount: typeof guestCount === 'string' ? guestCount.trim().slice(0, 40) : undefined,
      originalQuestion:
        typeof originalQuestion === 'string' ? originalQuestion.trim().slice(0, 500) : undefined,
      message: message.trim().slice(0, 2000),
      status: 'Open',
      createdAt: new Date().toISOString(),
    };

    const store = ensureStore();
    store.inquiries = [newInquiry, ...store.inquiries];
    saveStore(store);

    res.status(201).json({ inquiry: newInquiry, inquiries: store.inquiries });
  });

  app.patch('/api/inquiries/:id', (req, res) => {
    const { id } = req.params;
    const { status, staffNote } = req.body ?? {};
    const store = ensureStore();
    const index = store.inquiries.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }

    const current = store.inquiries[index];
    const nextStatus: InquiryStatus = VALID_INQUIRY_STATUSES.includes(status)
      ? status
      : current.status;
    const nextNote =
      typeof staffNote === 'string' ? staffNote.trim().slice(0, 1000) : current.staffNote;

    store.inquiries[index] = {
      ...current,
      status: nextStatus,
      staffNote: nextNote,
    };
    saveStore(store);

    res.json({ inquiry: store.inquiries[index], inquiries: store.inquiries });
  });

  // Server-side Gemini Chat Endpoint
  app.post('/api/chat', async (req, res) => {
    const { message, history } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Please enter a message.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in the server environment. Please configure it in Settings > Secrets or contact our human catering staff.',
      });
      return;
    }

    const store = ensureStore();
    const systemInstruction = buildSystemInstruction(store);

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .filter(
            (h): h is { role: 'user' | 'assistant'; text: string } =>
              h && (h.role === 'user' || h.role === 'assistant') && typeof h.text === 'string',
          )
          .map((h) => `${h.role === 'user' ? 'Customer' : 'Concierge'}: ${h.text}`)
          .join('\n')
      : '';

    const promptText = recentHistory
      ? `RECENT CONVERSATION:\n${recentHistory}\n\nNEW CUSTOMER QUESTION:\n${message.trim()}`
      : message.trim();

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const generateWithRetry = async () => {
        const attempts: Array<{ model: string; delayMs: number }> = [
          { model: 'gemini-4-hydrogen', delayMs: 0 },
          { model: 'gemini-4-hydrogen', delayMs: 600 },
          { model: 'gemini-3.1-flash-lite', delayMs: 300 },
        ];
        let lastError: unknown;
        for (const step of attempts) {
          if (step.delayMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, step.delayMs));
          }
          try {
            return await ai.models.generateContent({
              model: step.model,
              contents: promptText,
              config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    answer: {
                      type: Type.STRING,
                      description:
                        'Helpful, accurate, hospitality-grade answer grounded strictly in the live knowledge base and restaurant catalog. Always quote prices in PKR / Rs. (never USD or $).',
                    },
                    matchedDishIds: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description:
                        'Optional array of valid dish IDs (from MENU ITEMS) to display photo cards for when the customer asks about dishes, prices, varieties, or pictures.',
                    },
                    suggestedFollowUps: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: '2 to 3 short clickable follow-up questions (max 8 words each).',
                    },
                    needsHumanSupport: {
                      type: Type.BOOLEAN,
                      description:
                        'True if the question cannot be answered from verified restaurant data, involves a complaint/refund, severe anaphylaxis verification, rush/live date availability, or requests human staff.',
                    },
                    escalationReason: {
                      type: Type.STRING,
                      description:
                        'Short explanation of why human staff involvement is recommended when needsHumanSupport is true.',
                    },
                  },
                  required: ['answer', 'matchedDishIds', 'suggestedFollowUps', 'needsHumanSupport'],
                },
              },
            });
          } catch (err) {
            lastError = err;
            const errText = err instanceof Error ? err.message : String(err);
            const isTransient =
              errText.includes('503') ||
              errText.includes('UNAVAILABLE') ||
              errText.includes('high demand');
            if (!isTransient) {
              throw err;
            }
          }
        }
        throw lastError ?? new Error('Concierge request failed after retries.');
      };

      const response = await generateWithRetry();

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        answer?: string;
        matchedDishIds?: string[];
        suggestedFollowUps?: string[];
        needsHumanSupport?: boolean;
        escalationReason?: string;
      };

      const validDishIds = Array.isArray(parsed.matchedDishIds)
        ? parsed.matchedDishIds
            .filter((id) => store.menuItems.some((m) => m.id === id))
            .slice(0, 4)
        : [];

      res.json({
        answer:
          parsed.answer ||
          'I would be happy to connect you with our Catering Coordinator so we can give you an exact answer.',
        matchedDishIds: validDishIds,
        suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
          ? parsed.suggestedFollowUps.slice(0, 3)
          : ['View catering packages in PKR', 'Check allergen precautions', 'Talk to Human Staff'],
        needsHumanSupport: Boolean(parsed.needsHumanSupport),
        escalationReason: parsed.escalationReason || '',
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to reach AI concierge service.';
      console.error('Gemini API error:', msg);
      res.status(502).json({
        error: `Concierge service error: ${msg}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Saffron & Ember server running on http://localhost:${PORT}`);
  });
}

startServer();
