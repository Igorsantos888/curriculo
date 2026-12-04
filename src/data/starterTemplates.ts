import {
  BaseProfile,
  CurriculoDocument,
  DocumentPayload,
  DocumentType,
  TemplateId,
} from '../types/document';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'id-' + Math.random().toString(36).slice(2, 11) + '-' + Date.now().toString(36);
}

export const DEFAULT_BASE_PROFILE: BaseProfile = {
  fullName: '',
  targetRole: '',
  email: '',
  phone: '',
  city: '',
  linkedin: '',
  website: '',
  summary: '',
  experiences: [],
  education: [],
  skills: [],
  updatedAt: new Date().toISOString(),
};

export function createEmptyPayload(profile?: BaseProfile): DocumentPayload {
  const hasProfile = Boolean(profile && profile.fullName.trim());
  return {
    fullName: hasProfile ? profile!.fullName : '',
    targetRole: hasProfile ? profile!.targetRole : '',
    email: hasProfile ? profile!.email : '',
    phone: hasProfile ? profile!.phone : '',
    city: hasProfile ? profile!.city : '',
    linkedin: hasProfile ? profile!.linkedin : '',
    website: hasProfile ? profile?.website || '' : '',
    summary: hasProfile && profile!.summary ? profile!.summary : '',
    experiences:
      hasProfile && profile!.experiences.length > 0
        ? profile!.experiences.map((exp) => ({ ...exp, id: generateId() }))
        : [],
    education:
      hasProfile && profile!.education.length > 0
        ? profile!.education.map((edu) => ({ ...edu, id: generateId() }))
        : [],
    skills:
      hasProfile && profile!.skills.length > 0
        ? [...profile!.skills]
        : [],
    projects: [],
    recipientName: '',
    companyName: '',
    jobTitle: '',
    letterOpening: '',
    letterBody: '',
    letterClosing: '',
    clientName: '',
    clientCompany: '',
    proposalTitle: '',
    proposalScope: '',
    deliverables: [],
    proposalItems: [
      {
        id: generateId(),
        description: '',
        quantity: 1,
        unitPrice: 0,
      },
    ],
    discountPercent: 0,
    timeline: '',
    paymentTerms: '',
    pixKey: '',
    validityDays: 15,
    marginSize: 'normal',
    accentColor: '#1E3A8A',
    jobDescription: '',
  };
}

export function createNewDocument(
  type: DocumentType,
  profile?: BaseProfile
): CurriculoDocument {
  const now = new Date().toISOString();
  const templateByType: Record<DocumentType, TemplateId> = {
    resume: 'classic_ats',
    cover_letter: 'executive',
    proposal: 'proposal',
  };

  const titleByType: Record<DocumentType, string> = {
    resume: profile?.targetRole
      ? `Currículo — ${profile.targetRole}`
      : 'Currículo Profissional',
    cover_letter: 'Carta de Apresentação',
    proposal: 'Proposta Comercial / Orçamento',
  };

  return {
    id: generateId(),
    title: titleByType[type],
    type,
    templateId: templateByType[type],
    payload: createEmptyPayload(profile),
    isPro: false,
    createdAt: now,
    updatedAt: now,
  };
}

export const TEMPLATE_METADATA: Array<{
  id: TemplateId;
  name: string;
  badge: string;
  isPro: boolean;
  previewFree?: boolean;
  description: string;
}> = [
  {
    id: 'classic_ats',
    name: 'Clássico ATS',
    badge: 'Gratuito',
    isPro: false,
    description: 'Coluna única, 100% indexável por Gupy, Workday e LinkedIn.',
  },
  {
    id: 'executive',
    name: 'Executivo Moderno',
    badge: 'Pro',
    isPro: true,
    description: 'Cabeçalho azul marinho, tipografia editorial e destaque executivo.',
  },
  {
    id: 'first_job',
    name: 'Primeiro Emprego',
    badge: 'Pro',
    isPro: true,
    description: 'Prioriza competências, formação e projetos acadêmicos.',
  },
  {
    id: 'proposal',
    name: 'Proposta Comercial',
    badge: 'Pro',
    isPro: true,
    previewFree: true,
    description: 'Orçamento limpo com tabela automática, Pix e termo de aceite.',
  },
];
