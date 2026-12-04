import { CurriculoDocument } from '../types/document';

export interface AtsCheckItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
  actionLabel?: string;
  actionId?: 'switch_ats' | 'go_step_1' | 'go_step_2' | 'go_step_3' | 'go_step_4';
}

export interface AtsAuditReport {
  overallScore: number;
  grade: 'Excelente para Gupy/ATS' | 'Bom, mas pode melhorar' | 'Risco de reprovação automática';
  checks: AtsCheckItem[];
  jobMatch?: {
    matchPercentage: number;
    matchedKeywords: string[];
    missingKeywords: string[];
  };
}

const STOPWORDS = new Set([
  'para', 'como', 'com', 'dos', 'das', 'que', 'uma', 'por', 'mais', 'sobre',
  'vaga', 'empresa', 'anos', 'experiencia', 'atuar', 'area', 'buscamos',
  'requisitos', 'diferencial', 'trabalho', 'equipe', 'profissional', 'seja',
  'nosso', 'nossa', 'seus', 'suas', 'pelo', 'pela', 'entre', 'assim', 'sera',
  'voce', 'sobre', 'atraves', 'junto', 'partir', 'dentro', 'todas', 'todos',
  'fazer', 'ter', 'nao', 'sim', 'muito', 'bem', 'dia', 'dias', 'local',
  'hibrido', 'remoto', 'presencial', 'beneficios', 'salario', 'clt', 'pj',
]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function extractAtsKeywords(text: string): string[] {
  const tokens = normalizeText(text)
    .replace(/[^a-z0-9+#.\s/-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));

  const freq = new Map<string, number>();
  for (const token of tokens) {
    freq.set(token, (freq.get(token) || 0) + 1);
  }

  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([word]) => word);
}

export function analyzeAtsReadiness(doc: CurriculoDocument): AtsAuditReport {
  const { payload, templateId, type } = doc;
  const checks: AtsCheckItem[] = [];
  let earnedPoints = 0;
  const maxPoints = 100;

  // 1. Template compatível com parser ATS (20 pts)
  if (type === 'resume') {
    if (templateId === 'classic_ats' || templateId === 'first_job') {
      earnedPoints += 20;
      checks.push({
        id: 'template',
        label: 'Layout 100% legível por robôs (Gupy / Workday)',
        status: 'pass',
        detail: 'Coluna única sem tabelas ou gráficos complexos que quebram a leitura automática.',
      });
    } else {
      earnedPoints += 8;
      checks.push({
        id: 'template',
        label: 'Modelo visual pode reduzir leitura em ATS antigos',
        status: 'warn',
        detail: 'Para processos na Gupy, Kenoby e Workday, o modelo Clássico ATS garante 100% de indexação.',
        actionLabel: 'Mudar para Clássico ATS',
        actionId: 'switch_ats',
      });
    }
  } else {
    earnedPoints += 20;
  }

  // 2. Dados de contato completos (15 pts)
  const hasName = payload.fullName.trim().length >= 3;
  const hasEmail = /@/.test(payload.email);
  const hasPhone = payload.phone.replace(/\D/g, '').length >= 8;
  const hasCity = payload.city.trim().length >= 2;
  const contactCount = [hasName, hasEmail, hasPhone, hasCity].filter(Boolean).length;

  if (contactCount === 4) {
    earnedPoints += 15;
    checks.push({
      id: 'contact',
      label: 'Cabeçalho e contatos parseáveis',
      status: 'pass',
      detail: 'Nome, e-mail, telefone e cidade preenchidos corretamente.',
    });
  } else {
    earnedPoints += Math.round((contactCount / 4) * 15);
    checks.push({
      id: 'contact',
      label: 'Dados de contato incompletos',
      status: contactCount >= 2 ? 'warn' : 'fail',
      detail: 'Preencha nome, e-mail, telefone e cidade para evitar descarte na triagem.',
      actionLabel: 'Completar dados',
      actionId: 'go_step_1',
    });
  }

  // 3. Cargo-alvo e Resumo claro (15 pts)
  const hasRole = payload.targetRole.trim().length >= 3;
  const hasSummary = payload.summary.trim().length >= 60;
  if (hasRole && hasSummary) {
    earnedPoints += 15;
    checks.push({
      id: 'summary',
      label: 'Cargo-alvo e Resumo Profissional objetivos',
      status: 'pass',
      detail: 'Título claro e resumo com boa densidade de contexto para indexação.',
    });
  } else {
    earnedPoints += hasRole || hasSummary ? 7 : 0;
    checks.push({
      id: 'summary',
      label: 'Resumo ou Cargo-alvo muito curto',
      status: 'warn',
      detail: 'Inclua o cargo exato da vaga e um resumo de 3 a 4 linhas com suas especialidades.',
      actionLabel: 'Editar resumo',
      actionId: 'go_step_1',
    });
  }

  // 4. Experiências com realizações e métricas (25 pts)
  const allAchievements = payload.experiences.map((e) => e.achievements).join('\n');
  const hasMetrics = /(\d+%|\b\d+\b|r\$|\$\d+)/i.test(allAchievements);
  const hasActionVerbs =
    /\b(reduzi|aumentei|liderei|implantei|estruturei|otimizei|executei|gerenciei|desenvolvi|alcancei|coordenei|criei|atuei)\b/i.test(
      normalizeText(allAchievements)
    );

  if (payload.experiences.length > 0 && hasMetrics && hasActionVerbs) {
    earnedPoints += 25;
    checks.push({
      id: 'experiences',
      label: 'Experiências com verbos de ação e métricas',
      status: 'pass',
      detail: 'Resultados quantificados (números/%) aumentam significativamente a pontuação na triagem.',
    });
  } else if (payload.experiences.length > 0) {
    earnedPoints += 14;
    checks.push({
      id: 'experiences',
      label: 'Faltam números ou verbos de impacto nas experiências',
      status: 'warn',
      detail: 'Use "Melhorar Texto com IA" e adicione números (%, prazos, volume atendido).',
      actionLabel: 'Revisar experiências',
      actionId: 'go_step_2',
    });
  } else {
    checks.push({
      id: 'experiences',
      label: 'Nenhuma experiência cadastrada',
      status: 'fail',
      detail: 'Adicione suas experiências ou projetos práticos para pontuar nos filtros.',
      actionLabel: 'Adicionar experiência',
      actionId: 'go_step_2',
    });
  }

  // 5. Competências / Palavras-chave (15 pts)
  if (payload.skills.length >= 5) {
    earnedPoints += 15;
    checks.push({
      id: 'skills',
      label: `${payload.skills.length} competências indexáveis cadastradas`,
      status: 'pass',
      detail: 'Boa cobertura de palavras-chave técnicas e comportamentais.',
    });
  } else if (payload.skills.length >= 2) {
    earnedPoints += 8;
    checks.push({
      id: 'skills',
      label: 'Poucas competências listadas',
      status: 'warn',
      detail: 'Adicione pelo menos 5 ferramentas ou competências-chave da sua área.',
      actionLabel: 'Adicionar competências',
      actionId: 'go_step_3',
    });
  } else {
    checks.push({
      id: 'skills',
      label: 'Seção de competências vazia',
      status: 'fail',
      detail: 'Sistemas como a Gupy ranqueiam candidatos pelas competências listadas.',
      actionLabel: 'Adicionar competências',
      actionId: 'go_step_3',
    });
  }

  // 6. Formação Acadêmica (10 pts)
  if (payload.education.length > 0) {
    earnedPoints += 10;
    checks.push({
      id: 'education',
      label: 'Formação acadêmica estruturada',
      status: 'pass',
      detail: 'Curso, instituição e período preenchidos.',
    });
  } else {
    checks.push({
      id: 'education',
      label: 'Formação acadêmica não informada',
      status: 'warn',
      detail: 'Muitas vagas na Gupy possuem filtro eliminatório por escolaridade.',
      actionLabel: 'Informar formação',
      actionId: 'go_step_3',
    });
  }

  // 7. Match com a Descrição da Vaga (opcional, ajusta percepção)
  let jobMatch: AtsAuditReport['jobMatch'];
  if (payload.jobDescription && payload.jobDescription.trim().length > 20) {
    const jobKeywords = extractAtsKeywords(payload.jobDescription);
    const resumeCorpus = normalizeText(
      [
        payload.targetRole,
        payload.summary,
        payload.skills.join(' '),
        payload.experiences.map((e) => `${e.role} ${e.achievements}`).join(' '),
        payload.education.map((e) => e.degree).join(' '),
      ].join(' ')
    );

    const matchedKeywords: string[] = [];
    const missingKeywords: string[] = [];

    for (const kw of jobKeywords) {
      if (resumeCorpus.includes(kw)) {
        matchedKeywords.push(kw);
      } else {
        missingKeywords.push(kw);
      }
    }

    const matchPercentage = Math.round(
      (matchedKeywords.length / Math.max(1, jobKeywords.length)) * 100
    );

    jobMatch = {
      matchPercentage,
      matchedKeywords,
      missingKeywords,
    };
  }

  const overallScore = Math.min(100, Math.max(0, Math.round((earnedPoints / maxPoints) * 100)));
  const grade =
    overallScore >= 80
      ? 'Excelente para Gupy/ATS'
      : overallScore >= 55
      ? 'Bom, mas pode melhorar'
      : 'Risco de reprovação automática';

  return {
    overallScore,
    grade,
    checks,
    jobMatch,
  };
}
