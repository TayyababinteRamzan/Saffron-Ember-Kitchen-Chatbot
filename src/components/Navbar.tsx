import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type ActivePage = 'home' | 'admin';

interface NavbarProps {
  activePage: ActivePage;
  onNavigatePage: (page: ActivePage, sectionId?: string) => void;
  onOpenConcierge: () => void;
}

export function Navbar({ activePage, onNavigatePage, onOpenConcierge }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (page: ActivePage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigatePage(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FAF9F7]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home', 'top')}
          className="font-display text-xl font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-amber-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 rounded"
        >
          Saffron &amp; Ember
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'menu-section')}
            className="whitespace-nowrap shrink-0 cursor-pointer py-1 hover:text-stone-950 hover:underline underline-offset-4 transition-colors"
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'catering-section')}
            className="whitespace-nowrap shrink-0 cursor-pointer py-1 hover:text-stone-950 hover:underline underline-offset-4 transition-colors"
          >
            Catering
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'reviews-section')}
            className="whitespace-nowrap shrink-0 cursor-pointer py-1 hover:text-stone-950 hover:underline underline-offset-4 transition-colors"
          >
            Reviews
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'concierge-guide')}
            className="whitespace-nowrap shrink-0 cursor-pointer py-1 hover:text-stone-950 hover:underline underline-offset-4 transition-colors"
          >
            About AI
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors ${
              activePage === 'admin'
                ? 'text-amber-800 font-semibold underline underline-offset-4'
                : 'hover:text-stone-950 hover:underline underline-offset-4'
            }`}
          >
            Admin Panel
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenConcierge();
            }}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-amber-800 hover:bg-amber-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
          >
            Ask Concierge
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-stone-200 text-stone-800 hover:bg-stone-100 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-[#FAF9F7] px-4 py-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'menu-section')}
              className="min-h-[44px] w-full text-left px-3 py-2 text-sm font-medium text-stone-800 rounded-lg hover:bg-stone-100"
            >
              Menu &amp; Dishes
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'catering-section')}
              className="min-h-[44px] w-full text-left px-3 py-2 text-sm font-medium text-stone-800 rounded-lg hover:bg-stone-100"
            >
              Catering Packages
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'reviews-section')}
              className="min-h-[44px] w-full text-left px-3 py-2 text-sm font-medium text-stone-800 rounded-lg hover:bg-stone-100"
            >
              Reviews &amp; Ratings
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'concierge-guide')}
              className="min-h-[44px] w-full text-left px-3 py-2 text-sm font-medium text-stone-800 rounded-lg hover:bg-stone-100"
            >
              About AI &amp; Staff
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className={`min-h-[44px] w-full text-left px-3 py-2 text-sm font-medium rounded-lg ${
                activePage === 'admin'
                  ? 'bg-amber-800/10 text-amber-900 font-semibold'
                  : 'text-stone-800 hover:bg-stone-100'
              }`}
            >
              Admin Panel
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
