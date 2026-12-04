export type DocumentType = 'resume' | 'cover_letter' | 'proposal';

export type TemplateId = 'classic_ats' | 'executive' | 'first_job' | 'proposal';

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  achievements: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
}

export interface ProposalItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface BaseProfile {
  fullName: string;
  targetRole: string;
  email: string;
  phone: string;
  city: string;
  linkedin: string;
  website?: string;
  summary: string;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  updatedAt: string;
}

export interface DocumentPayload {
  // Dados pessoais / prestador
  fullName: string;
  targetRole: string;
  email: string;
  phone: string;
  city: string;
  linkedin: string;
  website?: string;
  summary: string;

  // Currículo
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];

  // Carta de Apresentação
  recipientName: string;
  companyName: string;
  jobTitle: string;
  letterOpening: string;
  letterBody: string;
  letterClosing: string;

  // Proposta Comercial / Orçamento
  clientName: string;
  clientCompany: string;
  proposalTitle: string;
  proposalScope: string;
  deliverables: string[];
  proposalItems: ProposalItem[];
  discountPercent: number;
  timeline: string;
  paymentTerms: string;
  pixKey: string;
  validityDays: number;

  // Configuração visual & ATS
  marginSize: 'compact' | 'normal' | 'relaxed';
  accentColor: string;
  jobDescription?: string;
}

export interface CurriculoDocument {
  id: string;
  title: string;
  type: DocumentType;
  templateId: TemplateId;
  payload: DocumentPayload;
  isPro: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline';
