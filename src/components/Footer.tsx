import { RESTAURANT_PROFILE } from '../data/seedData.ts';
import type { ActivePage } from './Navbar.tsx';

interface FooterProps {
  onNavigatePage: (page: ActivePage, sectionId?: string) => void;
  onOpenSupportModal: () => void;
}

export function Footer({ onNavigatePage, onOpenSupportModal }: FooterProps) {
  return (
    <footer className="bg-stone-950 text-stone-300">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold text-white">
              {RESTAURANT_PROFILE.shortName}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-400">
              {RESTAURANT_PROFILE.tagline}. Open Tuesday–Sunday for dining room service and
              7 days a week for scheduled catering deliveries.
            </p>
            <p className="mt-4 text-xs text-stone-400">
              {RESTAURANT_PROFILE.address} · {RESTAURANT_PROFILE.phone}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-white">Explore</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('home', 'concierge')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Virtual Concierge
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('home', 'menu-section')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Menu &amp; Tray Pricing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('home', 'catering-section')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Catering Packages
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('home', 'reviews-section')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Verified Guest Reviews
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-white">Hospitality &amp; Operations</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('home', 'concierge-guide')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Chatbot Capabilities &amp; Staff Oversight
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSupportModal}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact Catering Staff / Report Issue
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('admin')}
                  className="text-amber-300 hover:text-amber-200 transition-colors cursor-pointer"
                >
                  Admin Knowledge Base Panel
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-stone-800 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {RESTAURANT_PROFILE.name}. All rights reserved.</p>
          <p>{RESTAURANT_PROFILE.email}</p>
        </div>
      </div>
    </footer>
  );
}
