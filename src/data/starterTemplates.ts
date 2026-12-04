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
    fullName: hasProfile ? profile!.fullName : 'Ana Clara Mendes',
    targetRole: hasProfile ? profile!.targetRole : 'Analista de Operações & Projetos',
    email: hasProfile ? profile!.email : 'ana.mendes@email.com',
    phone: hasProfile ? profile!.phone : '(11) 98765-4321',
    city: hasProfile ? profile!.city : 'São Paulo, SP',
    linkedin: hasProfile ? profile!.linkedin : 'linkedin.com/in/anaclaramendes',
    website: hasProfile ? profile?.website || '' : '',
    summary: hasProfile && profile!.summary
      ? profile!.summary
      : 'Profissional com 5+ anos de experiência em otimização de processos, gestão de projetos ágeis e análise de indicadores. Histórico comprovado de redução de custos operacionais e aumento de produtividade em equipes multidisciplinares.',
    experiences:
      hasProfile && profile!.experiences.length > 0
        ? profile!.experiences.map((exp) => ({ ...exp, id: generateId() }))
        : [
            {
              id: generateId(),
              role: 'Analista de Operações Pleno',
              company: 'TechFlow Soluções',
              period: 'Jan 2022 – Atual',
              achievements:
                '• Reduzi o tempo de ciclo de atendimento em 28% através da automação de fluxos internos.\n• Liderei a implantação de dashboards de SLA para 4 squads, elevando a pontualidade de entregas para 96%.',
            },
            {
              id: generateId(),
              role: 'Assistente de Projetos',
              company: 'Grupo Horizonte',
              period: 'Mar 2020 – Dez 2021',
              achievements:
                '• Apoiei o cronograma e orçamento de 12 projetos simultâneos com 100% de aderência a prazos.\n• Padronizei relatórios semanais de status para a diretoria executiva.',
            },
          ],
    education:
      hasProfile && profile!.education.length > 0
        ? profile!.education.map((edu) => ({ ...edu, id: generateId() }))
        : [
            {
              id: generateId(),
              degree: 'Bacharelado em Administração de Empresas',
              institution: 'Universidade Presbiteriana Mackenzie',
              period: '2016 – 2020',
              details: 'Ênfase em Gestão de Operações e Estratégia.',
            },
          ],
    skills:
      hasProfile && profile!.skills.length > 0
        ? [...profile!.skills]
        : [
            'Gestão de Projetos (Scrum/Kanban)',
            'Análise de Dados (Excel / Power BI)',
            'Mapeamento de Processos (BPMN)',
            'Comunicação Executiva',
            'Inglês Avançado',
          ],
    projects: [
      {
        id: generateId(),
        title: 'Automação de Onboarding de Clientes',
        description: 'Projeto interno que diminuiu de 5 dias para 4 horas o tempo de ativação de novas contas.',
      },
    ],
    recipientName: 'Equipe de Recrutamento',
    companyName: 'Empresa Destino S.A.',
    jobTitle: 'Especialista em Operações',
    letterOpening:
      'Prezada equipe de Seleção,\n\nEscrevo com grande entusiasmo para me candidatar à posição de Especialista em Operações. Acompanho o crescimento da empresa e acredito que minha trajetória em eficiência operacional e liderança de projetos pode contribuir diretamente para os próximos resultados do time.',
    letterBody:
      'Nos últimos 5 anos, atuei na estruturação de processos críticos, reduzindo gargalos em 28% e garantindo entregas consistentes acima de 95% de SLA. Tenho facilidade em traduzir dados complexos em planos de ação práticos, trabalhando em parceria próxima com áreas de produto, tecnologia e negócios.',
    letterClosing:
      'Agradeço pela atenção e coloco-me à inteira disposição para uma conversa sobre como posso agregar valor aos desafios da equipe.\n\nAtenciosamente,',
    clientName: 'Carlos Eduardo Silva',
    clientCompany: 'Silva & Associados Ltda.',
    proposalTitle: 'Consultoria em Otimização de Processos & Automação',
    proposalScope:
      'Diagnóstico completo dos fluxos atuais de atendimento e operação, desenho de novos processos padronizados e implantação de painel de acompanhamento de metas.',
    deliverables: [
      'Mapeamento AS-IS / TO-BE em notação BPMN',
      'Manual de Procedimentos Operacionais Padrão (POP)',
      'Dashboard de indicadores em tempo real',
      'Treinamento prático de 4h para a equipe',
    ],
    proposalItems: [
      {
        id: generateId(),
        description: 'Diagnóstico Operacional & Mapeamento de Processos',
        quantity: 1,
        unitPrice: 1800,
      },
      {
        id: generateId(),
        description: 'Implantação de Fluxos e Painel de Indicadores',
        quantity: 1,
        unitPrice: 2400,
      },
      {
        id: generateId(),
        description: 'Treinamento e Acompanhamento Assistido (horas)',
        quantity: 6,
        unitPrice: 250,
      },
    ],
    discountPercent: 0,
    timeline: '15 dias úteis após a aprovação',
    paymentTerms: '50% na aprovação e 50% na entrega final',
    pixKey: 'chave@seuemail.com.br',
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
