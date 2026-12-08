import { useEffect, useState } from 'react';
import { CheckCircle2, Mail, Phone, X } from 'lucide-react';
import { RESTAURANT_PROFILE } from '../data/seedData.ts';
import type { InquiryType, SupportInquiry } from '../types/restaurant.ts';

interface SupportModalProps {
  isOpen: boolean;
  initialType?: InquiryType;
  initialQuestion?: string;
  initialMessage?: string;
  onClose: () => void;
  onSubmitted: (inquiry: SupportInquiry) => void;
}

const INQUIRY_TYPES: InquiryType[] = [
  'Catering Quote',
  'Allergy Verification',
  'Complaint / Service Recovery',
  'Schedule / Availability',
  'Unanswered Chatbot Question',
];

export function SupportModal({
  isOpen,
  initialType = 'Catering Quote',
  initialQuestion = '',
  initialMessage = '',
  onClose,
  onSubmitted,
}: SupportModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [inquiryType, setInquiryType] = useState<InquiryType>(initialType);
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [message, setMessage] = useState(initialMessage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<SupportInquiry | null>(null);

  useEffect(() => {
    if (isOpen) {
      setInquiryType(initialType);
      setMessage(initialMessage);
      setError(null);
      setCreatedTicket(null);
    }
  }, [isOpen, initialType, initialMessage]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !contactInfo.trim() || !message.trim()) {
      setError('Please enter your name, email or phone number, and message.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          contactInfo: contactInfo.trim(),
          inquiryType,
          eventDate: eventDate.trim() || undefined,
          guestCount: guestCount.trim() || undefined,
          originalQuestion: initialQuestion || undefined,
          message: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not submit inquiry.');
      }
      setCreatedTicket(data.inquiry);
      onSubmitted(data.inquiry);
      setCustomerName('');
      setContactInfo('');
      setEventDate('');
      setGuestCount('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-stone-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <p className="text-xs font-medium text-amber-900">Human Hospitality Desk</p>
            <h2 id="support-modal-title" className="mt-1 font-display text-2xl font-semibold text-stone-950">
              Connect With Our Catering &amp; Kitchen Team
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close support modal"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg bg-[#FAF9F7] border border-stone-200 px-4 py-3 text-xs text-stone-700">
          <span className="inline-flex items-center gap-1.5 font-mono-tabular">
            <Phone className="h-3.5 w-3.5 text-amber-800" />
            {RESTAURANT_PROFILE.phone}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-amber-800" />
            {RESTAURANT_PROFILE.email}
          </span>
        </div>

        {createdTicket ? (
          <div className="mt-6 rounded-xl border border-stone-200 bg-[#FAF9F7] p-6">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              <h3 className="font-display text-xl font-semibold text-stone-950">
                Request Logged — Ticket {createdTicket.id}
              </h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-stone-700">
              Our Catering Coordinator or Duty Manager has received your message and logged it in our
              Admin Support Inbox. Standard response time is under 2 hours during operating hours.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-lg bg-stone-900 px-5 py-2 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {initialQuestion && (
              <div className="rounded-lg border border-stone-200 bg-[#FAF9F7] px-3.5 py-2.5 text-xs text-stone-600">
                <span className="font-semibold text-stone-800">Forwarded from chat:</span> “
                {initialQuestion}”
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="support-name" className="block text-xs font-medium text-stone-700">
                  Full Name *
                </label>
                <input
                  id="support-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Hamza Raza"
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="support-contact" className="block text-xs font-medium text-stone-700">
                  Email or Phone *
                </label>
                <input
                  id="support-contact"
                  type="text"
                  required
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="name@domain.pk or +92 300 555..."
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label htmlFor="support-type" className="block text-xs font-medium text-stone-700">
                  Topic
                </label>
                <select
                  id="support-type"
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value as InquiryType)}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                >
                  {INQUIRY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="support-date" className="block text-xs font-medium text-stone-700">
                  Event Date (Optional)
                </label>
                <input
                  id="support-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="support-guests" className="block text-xs font-medium text-stone-700">
                  Guest Count (Optional)
                </label>
                <input
                  id="support-guests"
                  type="text"
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  placeholder="e.g., 60"
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="support-message" className="block text-xs font-medium text-stone-700">
                Details, Dietary Notes, or Issue Description *
              </label>
              <textarea
                id="support-message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share event timing, specific allergy protocols needed, or details about an order issue..."
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 focus:border-amber-800 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[42px] rounded-lg bg-amber-800 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-900 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending to Staff...' : 'Submit to Human Staff'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
