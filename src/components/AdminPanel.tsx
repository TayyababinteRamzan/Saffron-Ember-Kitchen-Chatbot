import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Inbox,
  Loader2,
  MessageSquare,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { formatPKR } from '../data/seedData.ts';
import type {
  CateringPackage,
  InquiryStatus,
  MenuItem,
  QACategory,
  QAEntry,
  SupportInquiry,
} from '../types/restaurant.ts';

interface AdminPanelProps {
  qaEntries: QAEntry[];
  inquiries: SupportInquiry[];
  menuItems: MenuItem[];
  cateringPackages: CateringPackage[];
  onRefreshKB: (entries: QAEntry[]) => void;
  onRefreshInquiries: (inquiries: SupportInquiry[]) => void;
  onRefreshPricing: (menuItems: MenuItem[], cateringPackages: CateringPackage[]) => void;
  onReturnToStorefront: () => void;
}

const CATEGORIES: QACategory[] = [
  'Catering',
  'Schedules',
  'Menu & Prices',
  'Quantities & Availability',
  'Quality & Varieties',
  'Reviews & Complaints',
  'Allergies & Precautions',
  'General',
];

type AdminTab = 'kb' | 'pricing' | 'inquiries' | 'sandbox';

export function AdminPanel({
  qaEntries,
  inquiries,
  menuItems,
  cateringPackages,
  onRefreshKB,
  onRefreshInquiries,
  onRefreshPricing,
  onReturnToStorefront,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('kb');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<'All' | QACategory>('All');

  // Form state for Add / Edit Q&A
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState<QACategory>('Catering');
  const [keywordsText, setKeywordsText] = useState('');
  const [answer, setAnswer] = useState('');
  const [linkedDishIds, setLinkedDishIds] = useState<string[]>([]);
  const [followUpsText, setFollowUpsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Sample PKR Pricing Draft State
  const [draftPackages, setDraftPackages] = useState<CateringPackage[]>(cateringPackages);
  const [draftMenu, setDraftMenu] = useState<MenuItem[]>(menuItems);
  const [savingPricing, setSavingPricing] = useState(false);
  const [confirmPricingReset, setConfirmPricingReset] = useState(false);

  useEffect(() => {
    setDraftPackages(cateringPackages);
  }, [cateringPackages]);

  useEffect(() => {
    setDraftMenu(menuItems);
  }, [menuItems]);

  // Support Inbox notes state
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [updatingInquiryId, setUpdatingInquiryId] = useState<string | null>(null);

  // Live Test Sandbox state
  const [testQuery, setTestQuery] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<{
    answer: string;
    needsHumanSupport: boolean;
    matchedDishIds: string[];
  } | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  const openCount = inquiries.filter((i) => i.status !== 'Resolved').length;

  const filteredEntries = qaEntries.filter((entry) => {
    const matchesCat = filterCategory === 'All' || entry.category === filterCategory;
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !term ||
      entry.question.toLowerCase().includes(term) ||
      entry.answer.toLowerCase().includes(term) ||
      entry.keywords.some((k) => k.toLowerCase().includes(term));
    return matchesCat && matchesSearch;
  });

  const startCreate = () => {
    setEditingId(null);
    setQuestion('');
    setCategory('Catering');
    setKeywordsText('');
    setAnswer('');
    setLinkedDishIds([]);
    setFollowUpsText('');
    setErrorMsg(null);
    setShowEditor(true);
  };

  const startEdit = (entry: QAEntry) => {
    setEditingId(entry.id);
    setQuestion(entry.question);
    setCategory(entry.category);
    setKeywordsText(entry.keywords.join(', '));
    setAnswer(entry.answer);
    setLinkedDishIds(entry.linkedDishIds ?? []);
    setFollowUpsText((entry.suggestedFollowUps ?? []).join('\n'));
    setErrorMsg(null);
    setShowEditor(true);
  };

  const toggleDishLink = (dishId: string) => {
    setLinkedDishIds((prev) =>
      prev.includes(dishId) ? prev.filter((id) => id !== dishId) : [...prev, dishId],
    );
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) {
      setErrorMsg('Please provide both a customer question and an answer.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setFeedbackMsg(null);

    const payload = {
      question: question.trim(),
      category,
      keywords: keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      answer: answer.trim(),
      linkedDishIds,
      suggestedFollowUps: followUpsText
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean)
        .slice(0, 3),
    };

    try {
      const url = editingId ? `/api/kb/${editingId}` : '/api/kb';
      const method = editingId ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save Q&A entry.');
      }

      onRefreshKB(data.qaEntries);
      setShowEditor(false);
      setFeedbackMsg(
        editingId
          ? 'Q&A updated and synced to the live chatbot.'
          : 'New Q&A added and synced to the live chatbot.',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    setErrorMsg(null);
    try {
      const response = await fetch(`/api/kb/${id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete entry.');
      }
      onRefreshKB(data.qaEntries);
      setConfirmDeleteId(null);
      setFeedbackMsg('Q&A entry deleted from persistent knowledge base.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not delete entry.');
    }
  };

  const handleResetDefaults = async () => {
    try {
      const response = await fetch('/api/kb/reset', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset knowledge base.');
      }
      onRefreshKB(data.qaEntries);
      setConfirmReset(false);
      setFeedbackMsg('Knowledge base restored to default restaurant policies (PKR).');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reset knowledge base.');
    }
  };

  const handlePackageFieldChange = (
    pkgId: string,
    field: 'pricePerGuest' | 'minGuests',
    rawValue: string,
  ) => {
    const parsed = Math.max(0, Math.round(Number(rawValue) || 0));
    setDraftPackages((prev) =>
      prev.map((pkg) => (pkg.id === pkgId ? { ...pkg, [field]: parsed } : pkg)),
    );
  };

  const handleMenuPriceChange = (
    dishId: string,
    field: 'individualPrice' | 'halfTrayPrice' | 'fullTrayPrice',
    rawValue: string,
  ) => {
    const parsed = Math.max(0, Math.round(Number(rawValue) || 0));
    setDraftMenu((prev) =>
      prev.map((dish) => (dish.id === dishId ? { ...dish, [field]: parsed } : dish)),
    );
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPricing(true);
    setErrorMsg(null);
    setFeedbackMsg(null);

    try {
      const response = await fetch('/api/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          menuItems: draftMenu,
          cateringPackages: draftPackages,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save PKR sample prices.');
      }
      onRefreshPricing(data.menuItems, data.cateringPackages);
      setFeedbackMsg(
        'Sample PKR (Rs.) menu and catering prices saved and synced to the storefront & chatbot.',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save PKR prices.');
    } finally {
      setSavingPricing(false);
    }
  };

  const handleResetPricing = async () => {
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      const response = await fetch('/api/pricing/reset', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset PKR sample prices.');
      }
      onRefreshPricing(data.menuItems, data.cateringPackages);
      setConfirmPricingReset(false);
      setFeedbackMsg('Sample menu and catering package prices restored to default PKR (Rs.) rates.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reset sample prices.');
    }
  };

  const handleUpdateInquiry = async (id: string, status: InquiryStatus) => {
    setUpdatingInquiryId(id);
    try {
      const response = await fetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          staffNote: noteDrafts[id],
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update inquiry.');
      }
      onRefreshInquiries(data.inquiries);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update support ticket.');
    } finally {
      setUpdatingInquiryId(null);
    }
  };

  const handleRunSandboxTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testQuery.trim() || testLoading) return;
    setTestLoading(true);
    setTestError(null);
    setTestResult(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: testQuery.trim(), history: [] }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Sandbox query failed.');
      }
      setTestResult({
        answer: data.answer,
        needsHumanSupport: Boolean(data.needsHumanSupport),
        matchedDishIds: Array.isArray(data.matchedDishIds) ? data.matchedDishIds : [],
      });
    } catch (err) {
      setTestError(err instanceof Error ? err.message : 'Unable to test chatbot.');
    } finally {
      setTestLoading(false);
    }
  };

  return (
    <main className="min-h-[80vh] bg-[#FAF9F7]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        {/* Admin Header */}
        <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-amber-900">
              Saffron &amp; Ember Operations Console · Currency: Pakistani Rupees (PKR / Rs.)
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">
              Chatbot Knowledge Base &amp; Pricing Admin
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              Add, edit, or delete chatbot Q&amp;As and update editable sample PKR (Rs.) menu and
              catering prices. Changes save persistently and update live concierge responses
              immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onReturnToStorefront}
            className="min-h-[42px] rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            Back to Customer Storefront
          </button>
        </div>

        {/* Summary Metrics Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-medium text-stone-500">Published Chatbot Q&amp;As</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-stone-950">
              {qaEntries.length}
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-medium text-stone-500">Open Human Support Tickets</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-amber-900">
              {openCount}
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-medium text-stone-500">Menu &amp; Package Catalog (PKR)</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-stone-950">
              {menuItems.length} Dishes · {cateringPackages.length} Tiers
            </p>
          </div>
        </div>

        {/* Workspace Tab Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-1 rounded-lg bg-stone-200/70 p-1 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('kb')}
            className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'kb'
                ? 'bg-white text-stone-950 shadow-sm'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            Chatbot Q&amp;A Manager ({qaEntries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pricing')}
            className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'pricing'
                ? 'bg-white text-stone-950 shadow-sm'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            Sample Prices (PKR / Rs.)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'inquiries'
                ? 'bg-white text-stone-950 shadow-sm'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            Human Support Inbox ({openCount} open)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sandbox')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'sandbox'
                ? 'bg-white text-stone-950 shadow-sm'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Live KB Test Bench
          </button>
        </div>

        {/* Feedback / Error Banners */}
        {feedbackMsg && (
          <div className="mt-5 flex items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {feedbackMsg}
            </span>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              className="underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
          >
            {errorMsg}
          </div>
        )}

        {/* TAB 1: Chatbot Q&A Knowledge Base Manager */}
        {activeTab === 'kb' && (
          <div className="mt-6 space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1 max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search questions, answers, or keywords..."
                    className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-[#FAF9F7] pl-9 pr-3 text-sm text-stone-900 focus:border-amber-800 focus:bg-white focus:outline-none"
                  />
                </div>
                <select
                  aria-label="Filter Q&A by category"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as 'All' | QACategory)}
                  className="min-h-[40px] rounded-lg border border-stone-300 bg-[#FAF9F7] px-3 text-xs font-medium text-stone-800 focus:border-amber-800 focus:outline-none"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {confirmReset ? (
                  <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
                    <span className="font-medium text-red-900">Restore defaults?</span>
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      className="font-semibold text-red-800 underline cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-stone-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Defaults
                  </button>
                )}

                <button
                  type="button"
                  onClick={startCreate}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-800 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  Add New Q&amp;A
                </button>
              </div>
            </div>

            {/* Add / Edit Q&A Editor Form */}
            {showEditor && (
              <form
                onSubmit={handleSaveEntry}
                className="rounded-xl border border-amber-800/30 bg-white p-6 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h2 className="font-display text-xl font-semibold text-stone-950">
                    {editingId ? 'Edit Chatbot Q&A Entry' : 'Create New Chatbot Q&A Entry'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowEditor(false)}
                    className="text-xs font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="qa-question" className="block text-xs font-medium text-stone-700">
                      Customer Question / Prompt *
                    </label>
                    <input
                      id="qa-question"
                      type="text"
                      required
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="e.g., Do you offer live tandoor naan service for home dholkis?"
                      className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="qa-category" className="block text-xs font-medium text-stone-700">
                      Category
                    </label>
                    <select
                      id="qa-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as QACategory)}
                      className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="qa-keywords" className="block text-xs font-medium text-stone-700">
                    Keywords &amp; Trigger Phrases (comma-separated)
                  </label>
                  <input
                    id="qa-keywords"
                    type="text"
                    value={keywordsText}
                    onChange={(e) => setKeywordsText(e.target.value)}
                    placeholder="e.g., tandoor, live naan, dholki, pkr"
                    className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="qa-answer" className="block text-xs font-medium text-stone-700">
                    Authoritative Chatbot Answer (use illustrative PKR / Rs. for prices) *
                  </label>
                  <textarea
                    id="qa-answer"
                    required
                    rows={4}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="e.g., Live tandoor naan service is included in our Mehfil package (Rs. 2,100/guest) or can be added to Daawat events for Rs. 3,500 setup fee (illustrative PKR rate)."
                    className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700">
                    Optional: Attach Menu Dish Photos When Answering
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {menuItems
                      .filter((m) => Boolean(m.imageUrl))
                      .map((dish) => {
                        const active = linkedDishIds.includes(dish.id);
                        return (
                          <button
                            key={dish.id}
                            type="button"
                            onClick={() => toggleDishLink(dish.id)}
                            className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'border-amber-800 bg-amber-800 text-white'
                                : 'border-stone-300 bg-[#FAF9F7] text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            {dish.name}
                          </button>
                        );
                      })}
                  </div>
                </div>

                <div>
                  <label htmlFor="qa-followups" className="block text-xs font-medium text-stone-700">
                    Optional Suggested Follow-Up Buttons (one per line, max 3)
                  </label>
                  <textarea
                    id="qa-followups"
                    rows={2}
                    value={followUpsText}
                    onChange={(e) => setFollowUpsText(e.target.value)}
                    placeholder={'View Halal mains in PKR\nCheck catering packages'}
                    className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEditor(false)}
                    className="min-h-[40px] rounded-lg border border-stone-300 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[40px] rounded-lg bg-amber-800 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-900 disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Q&A Entry'}
                  </button>
                </div>
              </form>
            )}

            {/* Q&A List */}
            <div className="space-y-4">
              {filteredEntries.length === 0 ? (
                <div className="rounded-xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-600">
                  No knowledge base entries match your filter.
                </div>
              ) : (
                filteredEntries.map((entry) => (
                  <article
                    key={entry.id}
                    className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                          <span className="font-semibold text-amber-900">{entry.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            Updated {new Date(entry.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-semibold text-stone-950">
                          {entry.question}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(entry)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-100 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>

                        {confirmDeleteId === entry.id ? (
                          <div className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs">
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(entry.id)}
                              className="font-semibold text-red-800 hover:underline cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-stone-600 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-stone-700">{entry.answer}</p>

                    {entry.keywords.length > 0 && (
                      <p className="mt-3 text-xs text-stone-500">
                        <strong className="font-medium text-stone-700">Keywords:</strong>{' '}
                        {entry.keywords.join(', ')}
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Editable Sample Menu & Package Prices in PKR */}
        {activeTab === 'pricing' && (
          <form onSubmit={handleSavePricing} className="mt-6 space-y-8">
            <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-stone-950">
                  Editable Sample Prices in Pakistani Rupees (PKR / Rs.)
                </h2>
                <p className="mt-1 text-xs text-stone-600">
                  All figures below are sample PKR rates. Update any menu item or catering package
                  price and save to update the storefront and chatbot immediately.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {confirmPricingReset ? (
                  <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
                    <span className="font-medium text-red-900">Restore sample PKR?</span>
                    <button
                      type="button"
                      onClick={handleResetPricing}
                      className="font-semibold text-red-800 underline cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmPricingReset(false)}
                      className="text-stone-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmPricingReset(true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Sample Prices
                  </button>
                )}

                <button
                  type="submit"
                  disabled={savingPricing}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-800 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-900 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingPricing ? 'Saving PKR Prices...' : 'Save All PKR Prices'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <h3 className="font-display text-lg font-semibold text-stone-950">
                Family Deals &amp; Catering Packages (Illustrative PKR / Rs. per Guest)
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                {draftPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="rounded-lg border border-stone-200 bg-[#FAF9F7] p-4 space-y-3"
                  >
                    <p className="font-display text-base font-semibold text-stone-950">
                      {pkg.name}
                    </p>
                    <div>
                      <label
                        htmlFor={`pkg-price-${pkg.id}`}
                        className="block text-xs font-medium text-stone-700"
                      >
                        Illustrative Price per Guest (PKR / Rs.)
                      </label>
                      <div className="mt-1 flex items-center rounded-lg border border-stone-300 bg-white px-3">
                        <span className="text-xs font-semibold text-stone-500 mr-2">Rs.</span>
                        <input
                          id={`pkg-price-${pkg.id}`}
                          type="number"
                          min={0}
                          step={50}
                          value={pkg.pricePerGuest}
                          onChange={(e) =>
                            handlePackageFieldChange(pkg.id, 'pricePerGuest', e.target.value)
                          }
                          className="min-h-[38px] w-full bg-transparent font-mono-tabular text-sm text-stone-900 focus:outline-none"
                        />
                      </div>
                      <p className="mt-1 font-mono-tabular text-[11px] text-stone-500">
                        Displayed as {formatPKR(pkg.pricePerGuest)} / guest
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor={`pkg-min-${pkg.id}`}
                        className="block text-xs font-medium text-stone-700"
                      >
                        Minimum Guests
                      </label>
                      <input
                        id={`pkg-min-${pkg.id}`}
                        type="number"
                        min={1}
                        step={1}
                        value={pkg.minGuests}
                        onChange={(e) =>
                          handlePackageFieldChange(pkg.id, 'minGuests', e.target.value)
                        }
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 bg-white px-3 font-mono-tabular text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Menu Items PKR Fields */}
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <h3 className="font-display text-lg font-semibold text-stone-950">
                Menu Items, Degs &amp; Catering Trays (Illustrative PKR / Rs.)
              </h3>
              <div className="mt-4 space-y-4">
                {draftMenu.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-stone-200 bg-[#FAF9F7] p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-base font-semibold text-stone-950">
                        {item.name}
                      </p>
                      <span className="text-xs text-stone-500">{item.category}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor={`dish-ind-${item.id}`}
                          className="block text-xs font-medium text-stone-700"
                        >
                          {item.individualLabel || 'Single Serving'} (Rs.)
                        </label>
                        <div className="mt-1 flex items-center rounded-lg border border-stone-300 bg-white px-3">
                          <span className="text-xs font-semibold text-stone-500 mr-2">Rs.</span>
                          <input
                            id={`dish-ind-${item.id}`}
                            type="number"
                            min={0}
                            step={20}
                            value={item.individualPrice}
                            onChange={(e) =>
                              handleMenuPriceChange(item.id, 'individualPrice', e.target.value)
                            }
                            className="min-h-[38px] w-full bg-transparent font-mono-tabular text-sm text-stone-900 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor={`dish-half-${item.id}`}
                          className="block text-xs font-medium text-stone-700"
                        >
                          {item.halfLabel || 'Half Tray'} ({item.halfTrayServings}) (Rs.)
                        </label>
                        <div className="mt-1 flex items-center rounded-lg border border-stone-300 bg-white px-3">
                          <span className="text-xs font-semibold text-stone-500 mr-2">Rs.</span>
                          <input
                            id={`dish-half-${item.id}`}
                            type="number"
                            min={0}
                            step={50}
                            value={item.halfTrayPrice}
                            onChange={(e) =>
                              handleMenuPriceChange(item.id, 'halfTrayPrice', e.target.value)
                            }
                            className="min-h-[38px] w-full bg-transparent font-mono-tabular text-sm text-stone-900 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor={`dish-full-${item.id}`}
                          className="block text-xs font-medium text-stone-700"
                        >
                          {item.fullLabel || 'Full Tray'} ({item.fullTrayServings}) (Rs.)
                        </label>
                        <div className="mt-1 flex items-center rounded-lg border border-stone-300 bg-white px-3">
                          <span className="text-xs font-semibold text-stone-500 mr-2">Rs.</span>
                          <input
                            id={`dish-full-${item.id}`}
                            type="number"
                            min={0}
                            step={100}
                            value={item.fullTrayPrice}
                            onChange={(e) =>
                              handleMenuPriceChange(item.id, 'fullTrayPrice', e.target.value)
                            }
                            className="min-h-[38px] w-full bg-transparent font-mono-tabular text-sm text-stone-900 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </form>
        )}

        {/* TAB 3: Human Support & Complaint Inbox */}
        {activeTab === 'inquiries' && (
          <div className="mt-6 space-y-4">
            {inquiries.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-600">
                No customer inquiries or escalations have been logged yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <article
                  key={inq.id}
                  className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                        <span className="font-mono-tabular font-semibold text-stone-900">
                          {inq.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-amber-900">{inq.inquiryType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {new Date(inq.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-semibold text-stone-950">
                        {inq.customerName} — {inq.contactInfo}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
                        inq.status === 'Resolved'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : inq.status === 'In Progress'
                            ? 'bg-amber-50 text-amber-900 border border-amber-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                      }`}
                    >
                      Status: {inq.status}
                    </span>
                  </div>

                  {(inq.eventDate || inq.guestCount) && (
                    <p className="mt-2 text-xs text-stone-600 font-mono-tabular">
                      Event Date: {inq.eventDate || 'Not specified'} · Guests:{' '}
                      {inq.guestCount || 'TBD'}
                    </p>
                  )}

                  {inq.originalQuestion && (
                    <p className="mt-3 rounded-lg border border-stone-200 bg-[#FAF9F7] px-3.5 py-2 text-xs text-stone-700">
                      <strong className="font-semibold">Escalated Chat Question:</strong> “
                      {inq.originalQuestion}”
                    </p>
                  )}

                  <p className="mt-3 text-sm leading-relaxed text-stone-800">{inq.message}</p>

                  <div className="mt-4 flex flex-col gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <input
                      type="text"
                      aria-label={`Staff note for ${inq.id}`}
                      value={noteDrafts[inq.id] ?? inq.staffNote ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                      }
                      placeholder="Add internal staff follow-up note..."
                      className="min-h-[38px] flex-1 rounded-lg border border-stone-300 bg-[#FAF9F7] px-3 py-1.5 text-xs text-stone-900 focus:border-amber-800 focus:bg-white focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {(['Open', 'In Progress', 'Resolved'] as InquiryStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={updatingInquiryId === inq.id}
                          onClick={() => handleUpdateInquiry(inq.id, st)}
                          className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            inq.status === st
                              ? 'bg-stone-900 text-white'
                              : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* TAB 4: Live KB Test Bench */}
        {activeTab === 'sandbox' && (
          <div className="mt-6 rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-stone-950">
              Test Live Chatbot Against Current Knowledge Base &amp; PKR Prices
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Ask a question below to verify how the AI Concierge applies your newly edited Q&amp;As
              and PKR sample rates.
            </p>

            <form onSubmit={handleRunSandboxTest} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                placeholder="Type a customer question to test your live KB & PKR edits..."
                className="min-h-[44px] flex-1 rounded-lg border border-stone-300 bg-[#FAF9F7] px-4 py-2 text-sm text-stone-900 focus:border-amber-800 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={testLoading || !testQuery.trim()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-amber-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-amber-900 disabled:opacity-50 cursor-pointer"
              >
                {testLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Run Test Query
              </button>
            </form>

            {testError && (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                {testError}
              </p>
            )}

            {testResult && (
              <div className="mt-5 rounded-xl border border-stone-200 bg-[#FAF9F7] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                  <span className="font-semibold text-amber-900">Simulated Concierge Output</span>
                  <span>
                    Escalation Triggered:{' '}
                    <strong className="text-stone-900">
                      {testResult.needsHumanSupport ? 'Yes (Human Staff Recommended)' : 'No'}
                    </strong>
                  </span>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-stone-900">
                  {testResult.answer}
                </p>
                {testResult.matchedDishIds.length > 0 && (
                  <p className="text-xs text-stone-600">
                    Attached Dish Photos:{' '}
                    {menuItems
                      .filter((m) => testResult.matchedDishIds.includes(m.id))
                      .map((m) => m.name)
                      .join(', ')}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
