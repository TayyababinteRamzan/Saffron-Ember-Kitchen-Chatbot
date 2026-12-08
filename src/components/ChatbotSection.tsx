import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  PhoneCall,
  RotateCcw,
  Send,
  UserRoundCheck,
} from 'lucide-react';
import { formatPKR, RESTAURANT_PROFILE } from '../data/seedData.ts';
import type { ChatMessage, InquiryType, MenuItem, QAEntry } from '../types/restaurant.ts';
import { DishVisual } from './DishVisual.tsx';

interface ChatbotSectionProps {
  qaEntries: QAEntry[];
  menuItems: MenuItem[];
  pendingPrompt: { text: string; id: number } | null;
  onConsumePendingPrompt: () => void;
  onOpenSupportModal: (
    defaultType?: InquiryType,
    prefillMessage?: string,
    originalQuestion?: string,
  ) => void;
}

const STARTER_TOPICS: Array<{ label: string; prompt: string }> = [
  {
    label: 'Family deals & catering (PKR)',
    prompt: 'What affordable family deals and catering packages do you offer in PKR?',
  },
  {
    label: 'Biryani, Karahi & BBQ photos',
    prompt: 'Show me your Chicken Biryani, Chicken Karahi, and BBQ platter with PKR prices and pictures.',
  },
  {
    label: 'Hours & delivery schedule',
    prompt: 'What are your restaurant hours, Friday timing, and catering delivery hours?',
  },
  {
    label: 'Minimum guests & deg sizes',
    prompt: 'What are the minimum guest quantities and how many people does a half or full deg/tray serve?',
  },
  {
    label: 'Daal, Sabzi, Naan & Drinks',
    prompt: 'What vegetarian daal, sabzi, naan, roti, raita, salad, dessert, and drink options do you have?',
  },
  {
    label: 'Availability & booking notice',
    prompt: 'How far in advance do I need to book a family deal or buffet catering?',
  },
  {
    label: 'Allergies & spice precautions',
    prompt: 'How do you handle nut allergies, dairy-free options, and mild or low-oil food requests?',
  },
  {
    label: 'Reviews & complaint policy',
    prompt: 'What are your customer ratings and how do you handle complaints or missing items?',
  },
];

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: 'msg-welcome',
  role: 'assistant',
  text: 'Assalam-o-Alaikum and welcome to Saffron & Ember Kitchen & Catering. Ask me about our Biryani, Chicken Karahi, BBQ platters, Daal & Sabzi, Tandoori Naan, desserts, affordable family deals in PKR (Rs.), deg/tray quantities, item pictures, or allergy precautions.',
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  suggestedFollowUps: [
    'Show Biryani, Karahi & BBQ photos',
    'Compare catering deals for 25 guests in PKR',
    'Show Daal, Naan, Raita & Desserts',
  ],
};

export function ChatbotSection({
  qaEntries,
  menuItems,
  pendingPrompt,
  onConsumePendingPrompt,
  onOpenSupportModal,
}: ChatbotSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_ASSISTANT_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isSending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowLabel,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInputValue('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory
            .filter((m) => !m.isError)
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to reach our concierge right now.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        matchedDishIds: Array.isArray(data.matchedDishIds) ? data.matchedDishIds : [],
        suggestedFollowUps: Array.isArray(data.suggestedFollowUps) ? data.suggestedFollowUps : [],
        needsHumanSupport: Boolean(data.needsHumanSupport),
        escalationReason: data.escalationReason || '',
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errMessage =
        err instanceof Error ? err.message : 'Unable to connect to the culinary concierge.';
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        text: errMessage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        needsHumanSupport: true,
        escalationReason: 'Connect directly with our catering team so we can help you right away.',
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      const text = pendingPrompt.text;
      onConsumePendingPrompt();
      void sendMessage(text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleResetChat = () => {
    setMessages([
      {
        ...INITIAL_ASSISTANT_MESSAGE,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const lastAssistantIndex = [...messages].reverse().findIndex((m) => m.role === 'assistant');
  const activeAssistantIdx =
    lastAssistantIndex === -1 ? -1 : messages.length - 1 - lastAssistantIndex;

  return (
    <section id="concierge" className="border-b border-stone-200 bg-[#F3F1ED]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-amber-900">
              Interactive Culinary &amp; Catering Concierge
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl [text-wrap:balance]">
              Ask About Biryani, Karahi, BBQ, Deals &amp; PKR Rates
            </h2>
          </div>
          <p className="text-xs text-stone-600 font-mono-tabular">
            Synced with {qaEntries.length} admin-managed knowledge entries · Illustrative PKR (Rs.) rates
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Rail: Suggested Questions & Human Support */}
          <aside className="flex flex-col justify-between gap-6 rounded-xl border border-stone-200 bg-white p-5 sm:p-6 lg:col-span-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-stone-950">
                Suggested Questions
              </h3>
              <p className="mt-1 text-xs text-stone-600">
                Select a topic for instant answers, deg/tray math, and dish photos.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {STARTER_TOPICS.map((topic) => (
                  <button
                    key={topic.label}
                    type="button"
                    disabled={isSending}
                    onClick={() => void sendMessage(topic.prompt)}
                    className="min-h-[42px] w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3.5 py-2 text-left text-xs font-medium text-stone-800 hover:border-amber-800/40 hover:bg-amber-800/5 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {topic.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-stone-200 bg-[#FAF9F7] p-4">
              <div className="flex items-center gap-2 text-stone-950">
                <UserRoundCheck className="h-4 w-4 text-amber-800" />
                <p className="text-xs font-semibold">Need Human Staff?</p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                For custom event menus, same-day kitchen checks, severe allergy verification, or
                complaints, contact our staff directly.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSupportModal('Catering Quote', '')}
                  className="min-h-[40px] w-full rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  Contact Catering Staff
                </button>
                <a
                  href={`tel:${RESTAURANT_PROFILE.phone}`}
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-mono-tabular text-xs font-medium text-stone-800 hover:bg-stone-100 transition-colors"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-amber-800" />
                  {RESTAURANT_PROFILE.phone}
                </a>
              </div>
            </div>
          </aside>

          {/* Right Main Chat Interface */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white lg:col-span-8">
            {/* Chat Header */}
            <div className="flex items-center justify-between gap-4 border-b border-stone-200 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold text-stone-950">
                  Saffron &amp; Ember Virtual Concierge
                </h3>
                <p className="text-xs text-stone-500">
                  Instant menu, family deals (PKR / Rs.), allergen &amp; scheduling assistant
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetChat}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                New Chat
              </button>
            </div>

            {/* Chat Message Thread */}
            <div
              ref={scrollContainerRef}
              className="h-[460px] space-y-5 overflow-y-auto bg-[#FAF9F7] p-4 sm:h-[520px] sm:p-6"
            >
              {messages.map((msg, index) => {
                const isUser = msg.role === 'user';
                const matchedDishes =
                  msg.matchedDishIds && msg.matchedDishIds.length > 0
                    ? menuItems.filter((d) => msg.matchedDishIds?.includes(d.id))
                    : [];

                const precedingUserMessage =
                  index > 0 && messages[index - 1]?.role === 'user'
                    ? messages[index - 1].text
                    : '';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[92%] rounded-xl px-4 py-3.5 sm:max-w-[82%] ${
                        isUser
                          ? 'bg-stone-900 text-white'
                          : msg.isError
                            ? 'border border-red-200 bg-red-50 text-stone-900'
                            : 'border border-stone-200 bg-white text-stone-900'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-4 text-[11px]">
                        <span
                          className={`font-semibold ${
                            isUser ? 'text-stone-300' : 'text-amber-900'
                          }`}
                        >
                          {isUser ? 'You' : 'Culinary Concierge'}
                        </span>
                        <span className="font-mono-tabular text-stone-400">{msg.timestamp}</span>
                      </div>

                      {msg.isError && (
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-red-800">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>Service Notice</span>
                        </div>
                      )}

                      <p className="whitespace-pre-line text-sm leading-relaxed">{msg.text}</p>

                      {/* Matched Dish Picture Cards inside chat */}
                      {matchedDishes.length > 0 && (
                        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-stone-200 pt-3 sm:grid-cols-2">
                          {matchedDishes.map((dish) => (
                            <div
                              key={dish.id}
                              className="overflow-hidden rounded-lg border border-stone-200 bg-[#FAF9F7]"
                            >
                              <DishVisual item={dish} className="aspect-[4/3] w-full" />
                              <div className="p-3">
                                <p className="font-display text-sm font-semibold text-stone-950">
                                  {dish.name}
                                </p>
                                <p className="mt-1 font-mono-tabular text-xs text-amber-900">
                                  Illustrative: {formatPKR(dish.individualPrice)} ·{' '}
                                  {formatPKR(dish.halfTrayPrice)} ({dish.halfLabel || 'Half Tray'})
                                </p>
                                <p className="mt-1 text-[11px] text-stone-600">
                                  Allergens: {dish.allergens.join(', ')}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Human Staff Escalation Card when needed */}
                      {msg.needsHumanSupport && (
                        <div className="mt-4 rounded-lg border border-amber-800/25 bg-amber-50/70 p-3.5">
                          <p className="text-xs font-semibold text-stone-950">
                            Human Staff Verification Recommended
                          </p>
                          <p className="mt-1 text-xs text-stone-700">
                            {msg.escalationReason ||
                              'Our catering coordinators or kitchen chefs can confirm this directly for you.'}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                onOpenSupportModal(
                                  precedingUserMessage.toLowerCase().includes('allerg')
                                    ? 'Allergy Verification'
                                    : precedingUserMessage.toLowerCase().includes('complaint') ||
                                        precedingUserMessage.toLowerCase().includes('refund') ||
                                        precedingUserMessage.toLowerCase().includes('cold')
                                      ? 'Complaint / Service Recovery'
                                      : 'Unanswered Chatbot Question',
                                  precedingUserMessage
                                    ? `Follow-up regarding: "${precedingUserMessage}"`
                                    : '',
                                  precedingUserMessage,
                                )
                              }
                              className="min-h-[36px] rounded-lg bg-amber-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-900 transition-colors cursor-pointer"
                            >
                              Send Question to Human Staff
                            </button>
                            <a
                              href={`tel:${RESTAURANT_PROFILE.phone}`}
                              className="inline-flex min-h-[36px] items-center rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-mono-tabular text-xs font-medium text-stone-800 hover:bg-stone-100"
                            >
                              Call {RESTAURANT_PROFILE.phone}
                            </a>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Quick-Reply Follow-Up Buttons under the latest assistant reply */}
                    {!isUser &&
                      index === activeAssistantIdx &&
                      msg.suggestedFollowUps &&
                      msg.suggestedFollowUps.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {msg.suggestedFollowUps.map((followUp) => (
                            <button
                              key={followUp}
                              type="button"
                              disabled={isSending}
                              onClick={() => {
                                if (
                                  followUp.toLowerCase().includes('human staff') ||
                                  followUp.toLowerCase().includes('duty manager')
                                ) {
                                  onOpenSupportModal('Catering Quote', '');
                                } else if (
                                  followUp.toLowerCase().includes('report a service issue')
                                ) {
                                  onOpenSupportModal('Complaint / Service Recovery', '');
                                } else {
                                  void sendMessage(followUp);
                                }
                              }}
                              className="min-h-[36px] rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:border-amber-800 hover:text-amber-900 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              {followUp}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs font-medium text-stone-600">
                    <Loader2 className="h-4 w-4 animate-spin text-amber-800" />
                    Checking kitchen menu &amp; knowledge base...
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-t border-stone-200 bg-white p-3.5 sm:px-5"
            >
              <label htmlFor="concierge-chat-input" className="sr-only">
                Ask Saffron &amp; Ember concierge a question
              </label>
              <input
                id="concierge-chat-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about Biryani, Karahi, BBQ, family deals in PKR, allergies, or dish photos..."
                className="min-h-[44px] flex-1 rounded-lg border border-stone-300 bg-[#FAF9F7] px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-500 focus:border-amber-800 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSending || !inputValue.trim()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-900 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
