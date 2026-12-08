import { useState } from 'react';
import { MessageSquare, Minus, Plus } from 'lucide-react';
import { formatPKR } from '../data/seedData.ts';
import type { CateringPackage, MenuCategory, MenuItem } from '../types/restaurant.ts';
import { DishVisual } from './DishVisual.tsx';

interface MenuAndCateringProps {
  menuItems: MenuItem[];
  cateringPackages: CateringPackage[];
  onAskAboutDish: (dish: MenuItem) => void;
  onAskAboutPackage: (pkg: CateringPackage, guestCount: number) => void;
  onRequestCustomQuote: (pkg: CateringPackage, guestCount: number) => void;
}

const MENU_CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Biryani & Pulao',
  'Karahi & Handi',
  'BBQ & Grill',
  'Daal & Vegetables',
  'Roti, Naan & Sides',
  'Desserts & Drinks',
];

const DIETARY_FILTERS = ['All', 'Vegetarian', 'Gluten-Free', 'Nut-Free', 'Halal Certified'] as const;

export function MenuAndCatering({
  menuItems,
  cateringPackages,
  onAskAboutDish,
  onAskAboutPackage,
  onRequestCustomQuote,
}: MenuAndCateringProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [selectedDietary, setSelectedDietary] = useState<(typeof DIETARY_FILTERS)[number]>('All');
  const [guestCount, setGuestCount] = useState<number>(30);

  const filteredDishes = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesDietary =
      selectedDietary === 'All' ||
      item.dietary.some((tag) => tag.toLowerCase().includes(selectedDietary.toLowerCase()));
    return matchesCategory && matchesDietary;
  });

  return (
    <>
      {/* Menu & Item Pictures Section */}
      <section id="menu-section" className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-amber-900">
                01. Fresh Desi Menu, Family Trays &amp; Degs · Illustrative PKR (Rs.)
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl [text-wrap:balance]">
                Affordable Menu &amp; Catering Tray Pricing
              </h2>
              <p className="mt-3 text-base text-stone-600">
                Order individual plates for dine-in or scale up to half and full trays/degs for
                home gatherings. All displayed figures are illustrative sample prices in Pakistani
                Rupees (PKR / Rs.) that the admin can edit anytime in the Admin Panel.
              </p>
            </div>

            {/* Dietary Filter Segmented Bar */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone-100 p-1">
              {DIETARY_FILTERS.map((diet) => (
                <button
                  key={diet}
                  type="button"
                  onClick={() => setSelectedDietary(diet)}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedDietary === diet
                      ? 'bg-white text-stone-950 shadow-sm'
                      : 'text-stone-600 hover:text-stone-950'
                  }`}
                >
                  {diet === 'All' ? 'All Dietary' : diet}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
            {MENU_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Dish Grid */}
          {filteredDishes.length === 0 ? (
            <div className="mt-10 rounded-xl border border-stone-200 bg-[#FAF9F7] p-10 text-center">
              <p className="font-display text-xl font-medium text-stone-900">
                No dishes match that exact filter combination
              </p>
              <p className="mt-2 text-sm text-stone-600">
                Reset filters to view our full menu, or ask our concierge about custom vegetarian
                or spice-adjusted orders.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedDietary('All');
                }}
                className="mt-5 min-h-[40px] rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 cursor-pointer"
              >
                Reset Menu Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredDishes.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-stone-200 bg-[#FAF9F7] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <DishVisual item={item} className="aspect-[4/3] w-full border-b border-stone-200" />
                    <div className="p-5 sm:p-6">
                      {/* Unboxed Metadata with typographic separators */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                        <span className="font-medium text-amber-900">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.dietary.slice(0, 2).join(' · ')}</span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-semibold text-stone-950">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-stone-600">
                        {item.description}
                      </p>

                      {/* Pricing & Quantity Table */}
                      <div className="mt-4 space-y-1.5 border-t border-stone-200 pt-4 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-600">
                            {item.individualLabel || 'Single Serving'} (Illustrative)
                          </span>
                          <span className="font-mono-tabular font-semibold text-stone-950 whitespace-nowrap">
                            {formatPKR(item.individualPrice)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-600">
                            {item.halfLabel || 'Half Tray'} ({item.halfTrayServings})
                          </span>
                          <span className="font-mono-tabular font-semibold text-stone-950 whitespace-nowrap">
                            {formatPKR(item.halfTrayPrice)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-600">
                            {item.fullLabel || 'Full Tray'} ({item.fullTrayServings})
                          </span>
                          <span className="font-mono-tabular font-semibold text-stone-950 whitespace-nowrap">
                            {formatPKR(item.fullTrayPrice)}
                          </span>
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-stone-500">
                        <strong className="font-medium text-stone-700">Allergens &amp; Notes:</strong>{' '}
                        {item.allergens.join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-stone-200 px-5 py-3.5 sm:px-6">
                    <button
                      type="button"
                      onClick={() => onAskAboutDish(item)}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-amber-800" />
                      Ask Concierge About Dish
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Affordable Family Deals & Catering Packages */}
      <section id="catering-section" className="border-b border-stone-200 bg-[#FAF9F7]">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-amber-900">
                02. Family Deals &amp; Event Catering · Illustrative PKR (Rs.)
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl [text-wrap:balance]">
                Affordable Family Deals &amp; Catering Packages
              </h2>
              <p className="mt-3 text-base text-stone-600">
                Slide or tap your guest count below to estimate per-head totals in Pakistani Rupees
                (PKR / Rs.). All package rates and minimums are illustrative sample figures that the
                admin can update anytime.
              </p>
            </div>

            {/* Interactive Guest Count Stepper */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3">
              <div>
                <p className="text-xs font-medium text-stone-500">Estimated Guest Count</p>
                <p className="font-mono-tabular text-lg font-semibold text-stone-950">
                  {guestCount} Guests
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease guest count by 5"
                  onClick={() => setGuestCount((g) => Math.max(10, g - 5))}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-800 hover:bg-stone-100 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="range"
                  aria-label="Guest count slider"
                  min={10}
                  max={250}
                  step={5}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-28 accent-amber-800 sm:w-36 cursor-pointer"
                />
                <button
                  type="button"
                  aria-label="Increase guest count by 5"
                  onClick={() => setGuestCount((g) => Math.min(250, g + 5))}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-800 hover:bg-stone-100 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Packages Grid */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            {cateringPackages.map((pkg) => {
              const billableGuests = Math.max(guestCount, pkg.minGuests);
              const estimatedTotal = billableGuests * pkg.pricePerGuest;
              const belowMinimum = guestCount < pkg.minGuests;

              return (
                <div
                  key={pkg.id}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-xs font-medium text-amber-900">
                        Min {pkg.minGuests} guests · {pkg.leadTime}
                      </span>
                      <span className="font-mono-tabular text-lg font-semibold text-stone-950 whitespace-nowrap">
                        {formatPKR(pkg.pricePerGuest)}
                        <span className="text-xs font-normal text-stone-500">/guest</span>
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-semibold text-stone-950">
                      {pkg.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-stone-600">{pkg.subtitle}</p>

                    <div className="mt-5 rounded-lg bg-[#FAF9F7] border border-stone-200 p-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-stone-600">
                          Illustrative Estimate ({billableGuests} guests)
                        </span>
                        <span className="font-mono-tabular text-lg font-semibold text-amber-900 whitespace-nowrap">
                          {formatPKR(estimatedTotal)}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-stone-500">
                        Illustrative PKR rate · Editable in Admin Panel
                        {belowMinimum ? ` · Minimum ${pkg.minGuests} guests applies` : ''}
                      </p>
                    </div>

                    <dl className="mt-5 space-y-2.5 text-xs text-stone-600">
                      <div>
                        <dt className="font-semibold text-stone-900">Service Format</dt>
                        <dd className="mt-0.5">{pkg.serviceStyle}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-stone-900">Staffing &amp; Setup</dt>
                        <dd className="mt-0.5">{pkg.staffingIncluded}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-stone-900">Included Menu</dt>
                        <dd className="mt-1">
                          <ul className="space-y-1">
                            {pkg.courses.map((course) => (
                              <li key={course} className="flex items-start gap-2">
                                <span aria-hidden="true" className="text-amber-800">
                                  ·
                                </span>
                                <span>{course}</span>
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-col gap-2 border-t border-stone-200 pt-5">
                    <button
                      type="button"
                      onClick={() => onAskAboutPackage(pkg, billableGuests)}
                      className="min-h-[42px] w-full rounded-lg bg-amber-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-900 transition-colors cursor-pointer"
                    >
                      Ask Concierge About {pkg.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestCustomQuote(pkg, billableGuests)}
                      className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      Request Staff Availability Check
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
