import { GoogleGenAI } from '@google/genai';

export interface AiImproveResult {
  improvedText: string;
  source: 'gemini' | 'heuristic';
}

export interface JobAdaptationResult {
  matchedKeywords: string[];
  missingKeywords: string[];
  matchPercentage: number;
  suggestedSummary: string;
  source: 'gemini' | 'heuristic';
}

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

function hasValidGeminiKey(): boolean {
  return Boolean(
    geminiApiKey &&
      geminiApiKey.trim().length > 10 &&
      !geminiApiKey.includes('sua_chave')
  );
}

const ACTION_VERB_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\b(?:fiz|fazia|faço)\b/gi, 'Executei'],
  [/\b(?:ajudei|ajudava|ajudo)\b/gi, 'Colaborei para impulsionar'],
  [/\b(?:cuidei|cuidava)\b/gi, 'Gerenciei'],
  [/\b(?:trabalhei com|trabalhava com)\b/gi, 'Atuei estrategicamente com'],
  [/\b(?:atendi|atendia)\b/gi, 'Conduzi o atendimento de'],
  [/\b(?:melhorei|melhorava)\b/gi, 'Otimizei'],
  [/\b(?:criei|criava)\b/gi, 'Estruturei e implementei'],
  [/\b(?:organizei|organizava)\b/gi, 'Padronizei e coordenei'],
  [/\b(?:vendi|vendia)\b/gi, 'Converti e expandi receitas em'],
  [/\b(?:responsável por)\b/gi, 'Liderança direta em'],
];

function heuristicImproveText(rawText: string, context: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return context === 'summary'
      ? 'Profissional orientado a resultados com sólida experiência em execução estratégica, melhoria contínua de processos e entrega consistente de metas em ambientes dinâmicos.'
      : '• Estruturei processos operacionais com foco em eficiência, reduzindo retrabalho e elevando a qualidade das entregas.\n• Colaborei com equipes multidisciplinares para cumprir prazos críticos e metas de desempenho.';
  }

  const lines = trimmed
    .split(/\n+/)
    .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);

  const transformed = lines.map((line) => {
    let updated = line;
    for (const [pattern, replacement] of ACTION_VERB_REPLACEMENTS) {
      updated = updated.replace(pattern, replacement);
    }
    updated = updated.charAt(0).toUpperCase() + updated.slice(1);
    if (!/[.!?]$/.test(updated)) {
      updated += '.';
    }
    return context === 'summary' ? updated : `• ${updated}`;
  });

  return transformed.join(context === 'summary' ? ' ' : '\n');
}

const STOPWORDS_PT = new Set([
  'para', 'como', 'com', 'dos', 'das', 'que', 'uma', 'por', 'mais', 'sobre',
  'vaga', 'empresa', 'anos', 'experiência', 'atuar', 'área', 'buscamos',
  'requisitos', 'diferencial', 'trabalho', 'equipe', 'profissional', 'seja',
  'nosso', 'nossa', 'seus', 'suas', 'pelo', 'pela', 'entre', 'assim', 'será',
]);

function extractKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS_PT.has(w));

  const counts = new Map<string, number>();
  for (const w of words) {
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14)
    .map(([word]) => word);
}

function heuristicAdaptToJob(
  currentSummary: string,
  currentSkills: string[],
  jobDescription: string
): JobAdaptationResult {
  const jobKeywords = extractKeywords(jobDescription);
  const resumeBlob = `${currentSummary} ${currentSkills.join(' ')}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of jobKeywords) {
    if (resumeBlob.includes(kw)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const total = Math.max(1, jobKeywords.length);
  const matchPercentage = Math.round((matchedKeywords.length / total) * 100);

  const topMissing = missingKeywords.slice(0, 4).join(', ');
  const suggestedSummary = topMissing
    ? `${currentSummary.trim()} Experiência alinhada a competências-chave da posição, incluindo ${topMissing}, com foco em entrega de impacto mensurável.`
    : currentSummary.trim();

  return {
    matchedKeywords,
    missingKeywords,
    matchPercentage,
    suggestedSummary,
    source: 'heuristic',
  };
}

export async function improveTextWithAi(
  rawText: string,
  context: 'summary' | 'experience' | 'letter' | 'proposal' = 'experience'
): Promise<AiImproveResult> {
  if (!hasValidGeminiKey()) {
    return {
      improvedText: heuristicImproveText(rawText, context),
      source: 'heuristic',
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: geminiApiKey! });
    const prompt = `Você é um especialista em recrutamento executivo e redação corporativa no Brasil.
Reescreva o texto abaixo para um(a) ${context === 'summary' ? 'resumo profissional de currículo' : context === 'letter' ? 'carta de apresentação persuasiva' : context === 'proposal' ? 'escopo de proposta comercial' : 'lista de realizações profissionais em currículo'}.
Regras:
- Use verbos de ação no passado ou presente ativo, tom executivo, direto e quantificável quando possível.
- Mantenha em português do Brasil.
- Para experiências, retorne 2 a 4 bullets iniciados por "• ".
- Não invente empresas ou números falsos; se não houver número, foque em impacto claro.
- Retorne APENAS o texto final reescrito, sem explicações.

Texto original:
${rawText}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text?.trim();
    if (text) {
      return { improvedText: text, source: 'gemini' };
    }
  } catch {
    // Fallback automático para heurística local
  }

  return {
    improvedText: heuristicImproveText(rawText, context),
    source: 'heuristic',
  };
}

export async function adaptToJobWithAi(
  currentSummary: string,
  currentSkills: string[],
  jobDescription: string
): Promise<JobAdaptationResult> {
  const baseAnalysis = heuristicAdaptToJob(currentSummary, currentSkills, jobDescription);

  if (!hasValidGeminiKey() || !jobDescription.trim()) {
    return baseAnalysis;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: geminiApiKey! });
    const prompt = `Analise a descrição da vaga e o resumo atual do candidato.
Retorne um JSON válido com as chaves:
- "matchedKeywords": array de até 8 palavras-chave presentes no perfil
- "missingKeywords": array de até 8 palavras-chave da vaga que faltam no perfil
- "suggestedSummary": resumo profissional adaptado em português do Brasil (máximo 4 linhas), incorporando naturalmente termos compatíveis com ATS sem inventar mentiras.

Resumo atual: ${currentSummary}
Competências atuais: ${currentSkills.join(', ')}
Descrição da vaga: ${jobDescription}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const raw = response.text?.trim();
    if (raw) {
      const parsed = JSON.parse(raw);
      const matched = Array.isArray(parsed.matchedKeywords)
        ? parsed.matchedKeywords
        : baseAnalysis.matchedKeywords;
      const missing = Array.isArray(parsed.missingKeywords)
        ? parsed.missingKeywords
        : baseAnalysis.missingKeywords;
      const total = Math.max(1, matched.length + missing.length);
      return {
        matchedKeywords: matched,
        missingKeywords: missing,
        matchPercentage: Math.round((matched.length / total) * 100),
        suggestedSummary:
          typeof parsed.suggestedSummary === 'string' && parsed.suggestedSummary.trim()
            ? parsed.suggestedSummary.trim()
            : baseAnalysis.suggestedSummary,
        source: 'gemini',
      };
    }
  } catch {
    // Fallback automático para heurística local
  }

  return baseAnalysis;
}
