export type NicheType = 
  | 'RESTAURANT'
  | 'MEDICAL_CLINIC'
  | 'COACH'
  | 'HOME_RENOVATION'
  | 'AUTO_SERVICE';

export type CountryType = 'USA' | 'AUSTRALIA';

export type LeadStatus = 
  | 'NEW'
  | 'QUALIFIED'
  | 'CONTACTED'
  | 'REPLIED'
  | 'BOOKED'
  | 'UNSUBSCRIBED'
  | 'FAILED';

export interface Lead {
  id?: string;
  name: string;
  companyName: string;
  niche: NicheType;
  country: CountryType;
  email: string;
  phone: string;
  website?: string;
  status: LeadStatus;
  hasWhatsApp?: boolean;
  score?: number;
  qualificationSummary?: string;
  aiPersonalizedNote?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  source: 'CSV_IMPORT' | 'APIFY_SCRAPER';
  createdAt?: string;
}

export interface Campaign {
  id?: string;
  title: string;
  targetNiche: NicheType;
  targetCountry: CountryType;
  channel: 'WHATSAPP';
  templateId?: string;
  customPitch?: string;
  status: 'DRAFT' | 'SCHEDULED' | 'RUNNING' | 'PAUSED' | 'COMPLETED';
  dailyLimit: number;
  minDelaySeconds: number;
  maxDelaySeconds: number;
  stats: {
    totalLeads: number;
    sentCount: number;
    deliveredCount: number;
    replyCount: number;
    failedCount: number;
  };
  createdAt?: string;
}

export interface Template {
  id?: string;
  name: string;
  channel: 'WHATSAPP';
  body: string;
  niche: NicheType;
  attachmentUrl?: string;
  attachmentName?: string;
  aiEnhanceEnabled: boolean;
  createdAt?: string;
}

export interface AppSettings {
  openaiApiKey?: string;
  apifyApiKey?: string;
  greenApiInstanceId?: string;
  greenApiToken?: string;
}
