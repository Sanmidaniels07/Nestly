// Invite your vendor + Admin -> Leads (backend modules vendor-invite, lead).

export type InviteStage = "SENT" | "OPENED" | "SIGNED_UP" | "STORE_OPEN" | "FIRST_SALE";

export interface InviteStore {
  name: string | null;
  slug: string;
  openedAt?: string | null;
}

export interface VendorInvite {
  id: string;
  code: string;
  /** "/join?invite=CODE" */
  path: string;
  vendorLabel: string | null;
  showName: boolean;
  stage: InviteStage;
  openCount: number;
  openedAt: string | null;
  joinedAt: string | null;
  store: InviteStore | null;
  firstSaleAt: string | null;
  createdAt: string;
}

export interface MyVendorInvites {
  invites: VendorInvite[];
  summary: { sent: number; opened: number; joined: number; selling: number };
}

export interface PublicVendorInvite {
  code: string;
  inviterFirstName: string | null;
  from: "CUSTOMER" | "NESTLY";
}

export type LeadPlatform = "INSTAGRAM" | "TIKTOK" | "WHATSAPP" | "FACEBOOK" | "X" | "NAIRALAND" | "OTHER";
export type LeadStatus = "FOUND" | "MESSAGED" | "REPLIED" | "NOT_INTERESTED";
export type LeadStage = LeadStatus | "SIGNED_UP" | "STORE_OPEN" | "FIRST_SALE";

export interface Lead {
  id: string;
  platform: LeadPlatform;
  handle: string;
  profileUrl: string | null;
  name: string | null;
  category: string | null;
  state: string | null;
  area: string | null;
  foundWhere: string | null;
  notes: string | null;
  status: LeadStatus;
  stage: LeadStage;
  messagedAt: string | null;
  repliedAt: string | null;
  template: { id: string; name: string } | null;
  followUpAt: string | null;
  followUpDue: boolean;
  invite: { code: string; path: string; openCount: number; openedAt: string | null; joinedAt: string | null } | null;
  store: InviteStore | null;
  firstSaleAt: string | null;
  createdBy: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface Funnel {
  leads: number;
  messaged: number;
  replied: number;
  joined: number;
  selling: number;
}

export interface LeadsResponse {
  leads: Lead[];
  total: number;
  page: number;
  pages: number;
  results: {
    funnel: Funnel;
    followUpsDue: number;
    byPlatform: (Funnel & { key: string })[];
    byCategory: (Funnel & { key: string })[];
    byTemplate: (Funnel & { key: string })[];
  };
}

export interface LeadInput {
  link?: string;
  platform?: LeadPlatform;
  handle?: string;
  name?: string | null;
  category?: string | null;
  state?: string | null;
  area?: string | null;
  foundWhere?: string | null;
  notes?: string | null;
  followUpAt?: string | null;
}

export interface LeadUpdate extends LeadInput {
  status?: LeadStatus;
  templateId?: string | null;
}

export interface LeadImportRow {
  link?: string;
  platform?: string;
  handle?: string;
  name?: string;
  category?: string;
  state?: string;
  area?: string;
  foundWhere?: string;
  notes?: string;
}

export interface LeadImportResult {
  added: number;
  skipped: { row: number; reason: string }[];
}

export interface LeadTemplate {
  id: string;
  name: string;
  body: string;
  isActive: boolean;
  _count?: { leads: number };
  createdAt: string;
}

export interface BuyerInvitesResponse {
  invites: {
    id: string;
    vendorLabel: string | null;
    invitedBy: { id: string; name: string } | null;
    stage: InviteStage;
    openCount: number;
    openedAt: string | null;
    joinedAt: string | null;
    store: InviteStore | null;
    firstSaleAt: string | null;
    createdAt: string;
  }[];
  total: number;
  page: number;
  pages: number;
  results: { sent: number; buyers: number; opened: number; signedUp: number; joined: number; selling: number };
}
