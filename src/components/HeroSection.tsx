import { ArrowRight, MessageSquare } from 'lucide-react';
import { RESTAURANT_PROFILE } from '../data/seedData.ts';

interface HeroSectionProps {
  onStartChat: () => void;
  onExploreMenu: () => void;
}

export function HeroSection({ onStartChat, onExploreMenu }: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-stone-200 bg-[#FAF9F7]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Headline & Proposition */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-amber-900">
              Gulberg III, Lahore · Dine-In, Family Deals &amp; Event Catering
            </p>
            <h1
              className="mt-3 font-display font-semibold tracking-tight text-stone-950 [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', lineHeight: 1.08 }}
            >
              Authentic Desi Kitchen &amp; Affordable Event Catering
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Freshly cooked Chicken Biryani, sizzling Chicken Karahi, charcoal Seekh Kababs,
              comforting Tadka Daal, and warm Tandoori Naan. Check illustrative PKR menu rates, dish
              photos, family deals, and allergy precautions instantly with our culinary concierge.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartChat}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-amber-800 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-900 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
              >
                <MessageSquare className="h-4 w-4" />
                Chat with Culinary Concierge
              </button>

              <button
                type="button"
                onClick={onExploreMenu}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Menu &amp; Deals
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Hero Pakistani Banquet Image */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-stone-200 bg-stone-200 sm:min-h-[360px]">
              <img
                src={RESTAURANT_PROFILE.heroImage}
                alt="Saffron & Ember Pakistani dining table with Chicken Biryani, Desi Chicken Karahi, charcoal Seekh Kababs, Roghni Naan, mint raita, and kachumber salad"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-950/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
                <p className="text-xs font-medium text-amber-200">
                  Saffron &amp; Ember Kitchen · 24-B MM Alam Road, Lahore
                </p>
                <p className="mt-1 font-display text-lg font-medium sm:text-xl">
                  100% Zabiha Halal Fresh Daily · Family Deals from Rs. 850/guest (Illustrative)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Operational Facts Strip */}
        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-stone-200 pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div>
            <p className="text-xs font-medium text-stone-500">Dining &amp; Catering Hours</p>
            <p className="mt-1 text-sm font-semibold text-stone-900">
              Open Daily 12:00 PM – 11:30 PM
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              Catering delivery 7 days, 8:00 AM – 11:00 PM
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-stone-500">Affordable Minimums &amp; Notice</p>
            <p className="mt-1 font-mono-tabular text-sm font-semibold text-stone-900">
              12 hrs Family Deal · 48 hrs Buffet
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              Packages from 10 guests (Illustrative: Rs. 850/guest)
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-stone-500">Freshness &amp; Allergy Care</p>
            <p className="mt-1 text-sm font-semibold text-stone-900">
              Separate Veg Pots &amp; Nut-Free Sides
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              Mild spice, low-oil &amp; dairy-free options available
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-stone-500">Verified Guest Rating</p>
            <p className="mt-1 font-mono-tabular text-sm font-semibold text-stone-900">
              4.9 / 5.0 Stars · 312 Events
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              60-minute Freshness Guarantee on local deliveries
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
