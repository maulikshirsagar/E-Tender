// ============================================================
// E-Tender Platform - TypeScript Models
// ============================================================

export interface User {
  id: number;
  fullName: string;
  email: string;
  mobile?: string;
  organizationName?: string;
  role: string;
  status: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  fullName: string;
  email: string;
  role: string;
  status: string;
}

export interface Tender {
  id: number;
  title: string;
  description?: string;
  category?: string;
  budget?: number;
  deadline?: string;
  eligibility?: string;
  status: 'DRAFT' | 'OPEN' | 'CLOSED' | 'AWARDED' | 'CANCELLED';
  createdByName?: string;
  createdById?: number;
  createdAt?: string;
}

export interface Bid {
  id: number;
  tenderId: number;
  tenderTitle?: string;
  userId: number;
  userName?: string;
  userOrganization?: string;
  bidAmount: number;
  proposalText?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';
  evaluationRemark?: string;
  submittedAt?: string;
}

export interface Document {
  id: number;
  fileName: string;
  fileType?: string;
  tenderId?: number;
  bidId?: number;
  uploadedBy?: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt?: string;
}

export interface Contract {
  id: number;
  tenderId: number;
  tenderTitle?: string;
  bidId: number;
  bidAmount?: number;
  allottedTo?: string;
  allottedToOrg?: string;
  contractStatus: string;
  awardDate?: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  targetRole: string;
  createdAt?: string;
}

export interface Feedback {
  id: number;
  userName?: string;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface ContactMessage {
  id?: number;
  name: string;
  email: string;
  subject?: string;
  message: string;
  createdAt?: string;
}

export interface AboutContent {
  id?: number;
  title: string;
  description: string;
  updatedAt?: string;
}

export interface AdminDashboard {
  totalTenders: number;
  activeTenders: number;
  closedTenders: number;
  totalBids: number;
  pendingBids: number;
  approvedBids: number;
  verifiedDocuments: number;
  pendingDocuments: number;
  totalUsers: number;
  totalNotifications: number;
  totalContracts: number;
}

export interface UserDashboard {
  appliedTenders: number;
  submittedBids: number;
  approvedBids: number;
  rejectedBids: number;
  pendingBids: number;
  awardedContracts: number;
  uploadedDocuments: number;
  notificationsCount: number;
}
