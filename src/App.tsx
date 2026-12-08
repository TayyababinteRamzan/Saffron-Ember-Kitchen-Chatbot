import { useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel.tsx';
import { ChatbotSection } from './components/ChatbotSection.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { MenuAndCatering } from './components/MenuAndCatering.tsx';
import { Navbar, type ActivePage } from './components/Navbar.tsx';
import { ReviewsAndTransparency } from './components/ReviewsAndTransparency.tsx';
import { SupportModal } from './components/SupportModal.tsx';
import {
  CATERING_PACKAGES,
  DEFAULT_INQUIRIES,
  DEFAULT_QA_ENTRIES,
  MENU_ITEMS,
} from './data/seedData.ts';
import type {
  CateringPackage,
  InquiryType,
  MenuItem,
  QAEntry,
  SupportInquiry,
} from './types/restaurant.ts';

const KB_STORAGE_KEY = 'saffron_ember_kb_v3_pk';
const INQUIRIES_STORAGE_KEY = 'saffron_ember_inquiries_v3_pk';
const PRICING_STORAGE_KEY = 'saffron_ember_pricing_v3_pk';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [qaEntries, setQaEntries] = useState<QAEntry[]>(() => {
    try {
      const saved = localStorage.getItem(KB_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as QAEntry[]) : DEFAULT_QA_ENTRIES;
    } catch {
      return DEFAULT_QA_ENTRIES;
    }
  });
  const [inquiries, setInquiries] = useState<SupportInquiry[]>(() => {
    try {
      const saved = localStorage.getItem(INQUIRIES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SupportInquiry[]) : DEFAULT_INQUIRIES;
    } catch {
      return DEFAULT_INQUIRIES;
    }
  });
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const saved = localStorage.getItem(PRICING_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { menuItems?: MenuItem[] };
        if (Array.isArray(parsed.menuItems) && parsed.menuItems.length > 0) {
          return parsed.menuItems;
        }
      }
      return MENU_ITEMS;
    } catch {
      return MENU_ITEMS;
    }
  });
  const [cateringPackages, setCateringPackages] = useState<CateringPackage[]>(() => {
    try {
      const saved = localStorage.getItem(PRICING_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { cateringPackages?: CateringPackage[] };
        if (Array.isArray(parsed.cateringPackages) && parsed.cateringPackages.length > 0) {
          return parsed.cateringPackages;
        }
      }
      return CATERING_PACKAGES;
    } catch {
      return CATERING_PACKAGES;
    }
  });

  const [pendingPrompt, setPendingPrompt] = useState<{ text: string; id: number } | null>(null);

  // Support Modal State
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportModalType, setSupportModalType] = useState<InquiryType>('Catering Quote');
  const [supportModalMessage, setSupportModalMessage] = useState('');
  const [supportModalOriginalQ, setSupportModalOriginalQ] = useState('');

  // Load persisted KB, Inquiries & PKR Pricing from Express backend on mount
  useEffect(() => {
    let active = true;
    const loadServerData = async () => {
      try {
        const [kbRes, inqRes, priceRes] = await Promise.all([
          fetch('/api/kb'),
          fetch('/api/inquiries'),
          fetch('/api/pricing'),
        ]);
        if (kbRes.ok && active) {
          const kbData = await kbRes.json();
          if (Array.isArray(kbData.qaEntries)) {
            setQaEntries(kbData.qaEntries);
            localStorage.setItem(KB_STORAGE_KEY, JSON.stringify(kbData.qaEntries));
          }
        }
        if (inqRes.ok && active) {
          const inqData = await inqRes.json();
          if (Array.isArray(inqData.inquiries)) {
            setInquiries(inqData.inquiries);
            localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(inqData.inquiries));
          }
        }
        if (priceRes.ok && active) {
          const priceData = await priceRes.json();
          if (Array.isArray(priceData.menuItems) && Array.isArray(priceData.cateringPackages)) {
            setMenuItems(priceData.menuItems);
            setCateringPackages(priceData.cateringPackages);
            localStorage.setItem(
              PRICING_STORAGE_KEY,
              JSON.stringify({
                menuItems: priceData.menuItems,
                cateringPackages: priceData.cateringPackages,
              }),
            );
          }
        }
      } catch {
        // Fallback to localStorage cached state if network unavailable
      }
    };
    void loadServerData();
    return () => {
      active = false;
    };
  }, []);

  const handleRefreshKB = (entries: QAEntry[]) => {
    setQaEntries(entries);
    try {
      localStorage.setItem(KB_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleRefreshInquiries = (updated: SupportInquiry[]) => {
    setInquiries(updated);
    try {
      localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleRefreshPricing = (updatedMenu: MenuItem[], updatedPackages: CateringPackage[]) => {
    setMenuItems(updatedMenu);
    setCateringPackages(updatedPackages);
    try {
      localStorage.setItem(
        PRICING_STORAGE_KEY,
        JSON.stringify({ menuItems: updatedMenu, cateringPackages: updatedPackages }),
      );
    } catch {
      // ignore storage quota errors
    }
  };

  const scrollToSection = (sectionId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const handleNavigatePage = (page: ActivePage, sectionId?: string) => {
    setActivePage(page);
    if (page === 'admin') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sectionId) {
      scrollToSection(sectionId);
    }
  };

  const triggerChatPrompt = (text: string) => {
    setActivePage('home');
    setPendingPrompt({ text, id: Date.now() });
    scrollToSection('concierge');
  };

  const handleOpenSupportModal = (
    defaultType: InquiryType = 'Catering Quote',
    prefillMessage = '',
    originalQuestion = '',
  ) => {
    setSupportModalType(defaultType);
    setSupportModalMessage(prefillMessage);
    setSupportModalOriginalQ(originalQuestion);
    setSupportModalOpen(true);
  };

  const handleAskAboutDish = (dish: MenuItem) => {
    triggerChatPrompt(
      `Tell me about ${dish.name}, including sample PKR tray prices, guest servings, allergy precautions, and show its picture.`,
    );
  };

  const handleAskAboutPackage = (pkg: CateringPackage, guestCount: number) => {
    triggerChatPrompt(
      `Tell me more about the ${pkg.name} package for ${guestCount} guests, including total estimated PKR pricing, staffing, lead time, and included courses.`,
    );
  };

  const handleRequestCustomQuote = (pkg: CateringPackage, guestCount: number) => {
    handleOpenSupportModal(
      'Schedule / Availability',
      `Please check live kitchen availability for ${pkg.name} for approximately ${guestCount} guests.`,
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-stone-900">
      <Navbar
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenConcierge={() => {
          setActivePage('home');
          scrollToSection('concierge');
        }}
      />

      {activePage === 'admin' ? (
        <AdminPanel
          qaEntries={qaEntries}
          inquiries={inquiries}
          menuItems={menuItems}
          cateringPackages={cateringPackages}
          onRefreshKB={handleRefreshKB}
          onRefreshInquiries={handleRefreshInquiries}
          onRefreshPricing={handleRefreshPricing}
          onReturnToStorefront={() => handleNavigatePage('home', 'top')}
        />
      ) : (
        <main className="flex-1">
          <HeroSection
            onStartChat={() => scrollToSection('concierge')}
            onExploreMenu={() => scrollToSection('menu-section')}
          />

          <ChatbotSection
            qaEntries={qaEntries}
            menuItems={menuItems}
            pendingPrompt={pendingPrompt}
            onConsumePendingPrompt={() => setPendingPrompt(null)}
            onOpenSupportModal={handleOpenSupportModal}
          />

          <MenuAndCatering
            menuItems={menuItems}
            cateringPackages={cateringPackages}
            onAskAboutDish={handleAskAboutDish}
            onAskAboutPackage={handleAskAboutPackage}
            onRequestCustomQuote={handleRequestCustomQuote}
          />

          <ReviewsAndTransparency
            onOpenSupportModal={(type, msg) => handleOpenSupportModal(type, msg)}
          />
        </main>
      )}

      <Footer
        onNavigatePage={handleNavigatePage}
        onOpenSupportModal={() => handleOpenSupportModal('Catering Quote', '')}
      />

      <SupportModal
        isOpen={supportModalOpen}
        initialType={supportModalType}
        initialMessage={supportModalMessage}
        initialQuestion={supportModalOriginalQ}
        onClose={() => setSupportModalOpen(false)}
        onSubmitted={(newTicket) => handleRefreshInquiries([newTicket, ...inquiries])}
      />
    </div>
  );
}
