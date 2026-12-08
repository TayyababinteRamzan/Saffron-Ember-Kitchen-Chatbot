import { Mail, Phone, ShieldCheck, Star, UserCheck } from 'lucide-react';
import { CUSTOMER_REVIEWS, RESTAURANT_PROFILE } from '../data/seedData.ts';
import type { InquiryType } from '../types/restaurant.ts';

interface ReviewsAndTransparencyProps {
  onOpenSupportModal: (defaultType?: InquiryType, prefillMessage?: string) => void;
}

export function ReviewsAndTransparency({ onOpenSupportModal }: ReviewsAndTransparencyProps) {
  return (
    <>
      {/* Customer Reviews & Service Guarantee */}
      <section id="reviews-section" className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-amber-900">
                04. Verified Event Testimonials &amp; Quality Assurance
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl [text-wrap:balance]">
                Guest Reviews &amp; Service Recovery Guarantee
              </h2>
              <p className="mt-3 text-base text-stone-600">
                Every catering order is backed by our 60-minute Freshness Guarantee and direct
                Duty Manager follow-up within 2 hours for any service concern.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 rounded-xl border border-stone-200 bg-[#FAF9F7] px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-2xl font-semibold text-stone-950">
                    {RESTAURANT_PROFILE.averageRating.toFixed(1)}
                  </span>
                  <div className="flex items-center text-amber-700" aria-label="4.9 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-700" />
                    ))}
                  </div>
                </div>
                <p className="mt-0.5 text-xs text-stone-600 font-mono-tabular">
                  {RESTAURANT_PROFILE.totalVerifiedEvents} verified events
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenSupportModal(
                    'Complaint / Service Recovery',
                    'I would like to report a service issue or share feedback on a recent order:',
                  )
                }
                className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Report Issue / Feedback
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-[#FAF9F7] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1 text-amber-700">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-amber-700" />
                      ))}
                      <span className="ml-1.5 font-mono-tabular text-xs font-semibold text-stone-700">
                        {review.rating}.0
                      </span>
                    </div>
                    <span className="text-xs text-stone-500">
                      {review.packageUsed} · {review.date}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-stone-800">
                    “{review.quote}”
                  </p>
                </div>

                <div className="mt-5 border-t border-stone-200 pt-4">
                  <p className="text-sm font-semibold text-stone-950">{review.authorName}</p>
                  <p className="text-xs text-stone-600">{review.roleOrEvent}</p>
                  <p className="mt-1.5 text-xs font-medium text-amber-900">{review.outcome}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Chatbot Advantages, Limitations & Human Staff Involvement (Requirement 9) */}
      <section id="concierge-guide" className="border-b border-stone-200 bg-[#FAF9F7]">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-900">
              05. Transparency &amp; Hospitality Standards
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl [text-wrap:balance]">
              How Our Virtual Concierge Works With Our Staff
            </h2>
            <p className="mt-3 text-base text-stone-600">
              Technology accelerates event planning, while real chefs and catering coordinators
              safeguard quality, calendar accuracy, and severe allergy safety.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            <div className="rounded-xl border border-stone-200 bg-white p-6">
              <div className="flex items-center gap-2.5 text-stone-950">
                <ShieldCheck className="h-5 w-5 text-amber-800" />
                <h3 className="font-display text-xl font-semibold">Concierge Advantages</h3>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-600">
                <li>· Instant 24/7 answers on family deals, deg/tray pricing in PKR, and serving counts.</li>
                <li>· Immediate dish photos, vegetarian/daal options, spice notes, and allergen lists.</li>
                <li>· Always synced with our kitchen’s latest Admin Panel price and Q&amp;A updates.</li>
              </ul>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-6">
              <div className="flex items-center gap-2.5 text-stone-950">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-stone-300 font-mono-tabular text-xs font-semibold text-stone-700">
                  !
                </span>
                <h3 className="font-display text-xl font-semibold">Clear Limitations</h3>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-600">
                <li>· Cannot confirm same-day urgent kitchen capacity or live tandoor booking slots.</li>
                <li>· Cannot finalize custom venue marquee menus or negotiate bulk event discounts.</li>
                <li>· Cannot replace direct chef confirmation for severe nut, dairy, or wheat allergies.</li>
              </ul>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-6">
              <div className="flex items-center gap-2.5 text-stone-950">
                <UserCheck className="h-5 w-5 text-amber-800" />
                <h3 className="font-display text-xl font-semibold">Human Staff Involvement</h3>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-600">
                <li>· <strong>Head Chef Ustad Tariq Mahmood</strong> oversees separate veg pots &amp; severe allergy prep.</li>
                <li>· <strong>Catering Coordinator Sana Siddiqui</strong> confirms delivery times, tastings &amp; staffing.</li>
                <li>· <strong>Duty Manager Bilal Ahmed</strong> resolves any order complaints within 2 hours (60 min live).</li>
              </ul>
            </div>
          </div>

          {/* Direct Human Contact Strip */}
          <div className="mt-8 flex flex-col justify-between gap-6 rounded-xl border border-stone-200 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h3 className="font-display text-2xl font-semibold text-stone-950">
                Need Direct Human Assistance?
              </h3>
              <p className="mt-1.5 text-sm text-stone-600">
                Catering Desk open daily 9:00 AM – 10:00 PM PKT · Live Event Duty Line active during all deliveries.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone-800">
                <a
                  href={`tel:${RESTAURANT_PROFILE.phone}`}
                  className="inline-flex items-center gap-2 font-mono-tabular hover:text-amber-800 transition-colors"
                >
                  <Phone className="h-4 w-4 text-amber-800" />
                  {RESTAURANT_PROFILE.phone}
                </a>
                <a
                  href={`mailto:${RESTAURANT_PROFILE.email}`}
                  className="inline-flex items-center gap-2 hover:text-amber-800 transition-colors"
                >
                  <Mail className="h-4 w-4 text-amber-800" />
                  {RESTAURANT_PROFILE.email}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenSupportModal('Catering Quote', '')}
                className="min-h-[44px] rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Send Message to Staff
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
