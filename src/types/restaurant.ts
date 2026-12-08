export type QACategory =
  | 'Catering'
  | 'Schedules'
  | 'Menu & Prices'
  | 'Quantities & Availability'
  | 'Quality & Varieties'
  | 'Reviews & Complaints'
  | 'Allergies & Precautions'
  | 'General';

export interface QAEntry {
  id: string;
  question: string;
  category: QACategory;
  keywords: string[];
  answer: string;
  linkedDishIds?: string[];
  suggestedFollowUps?: string[];
  updatedAt: string;
}

export type MenuCategory =
  | 'Biryani & Pulao'
  | 'Karahi & Handi'
  | 'BBQ & Grill'
  | 'Daal & Vegetables'
  | 'Roti, Naan & Sides'
  | 'Desserts & Drinks';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  individualLabel?: string;
  individualPrice: number;
  halfLabel?: string;
  halfTrayPrice: number;
  halfTrayServings: string;
  fullLabel?: string;
  fullTrayPrice: number;
  fullTrayServings: string;
  dietary: string[];
  allergens: string[];
  prepNotes: string;
  imageUrl?: string;
  illustrationVariant?: 'rice' | 'karahi' | 'naan' | 'drink' | 'kebab';
  featured?: boolean;
}

export interface CateringPackage {
  id: string;
  name: string;
  subtitle: string;
  pricePerGuest: number;
  minGuests: number;
  serviceStyle: string;
  leadTime: string;
  staffingIncluded: string;
  courses: string[];
  bestFor: string;
}

export interface CustomerReview {
  id: string;
  authorName: string;
  roleOrEvent: string;
  rating: number;
  date: string;
  packageUsed: string;
  quote: string;
  outcome: string;
}

export type InquiryType =
  | 'Catering Quote'
  | 'Allergy Verification'
  | 'Complaint / Service Recovery'
  | 'Schedule / Availability'
  | 'Unanswered Chatbot Question';

export type InquiryStatus = 'Open' | 'In Progress' | 'Resolved';

export interface SupportInquiry {
  id: string;
  customerName: string;
  contactInfo: string;
  inquiryType: InquiryType;
  eventDate?: string;
  guestCount?: string;
  originalQuestion?: string;
  message: string;
  status: InquiryStatus;
  staffNote?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  matchedDishIds?: string[];
  suggestedFollowUps?: string[];
  needsHumanSupport?: boolean;
  escalationReason?: string;
  isError?: boolean;
}
