import { TemplateId } from '../types/document';
import { Entitlements, PlanOption, PlanTier } from '../types/subscription';

export const PLAN_OPTIONS: PlanOption[] = [
  {
    id: 'pass_7d',
    name: 'Passe Rápido 7 Dias',
    badge: 'Mais Popular',
    priceLabel: 'R$ 9,90',
    periodLabel: 'pagamento único • 7 dias',
    priceCents: 990,
    description: 'Ideal para quem precisa enviar currículos e propostas esta semana.',
    features: [
      'Todos os modelos Pro (Executivo, Primeiro Emprego, Proposta)',
      'Remoção total da marca d’água no rodapé',
      'IA ilimitada (Melhorar Texto + Adaptar para Vaga)',
      'Exportação limpa em PDF A4 e texto WhatsApp',
    ],
  },
  {
    id: 'pro_monthly',
    name: 'CurrículoJá Pro Mensal',
    badge: 'Uso Contínuo',
    priceLabel: 'R$ 19,90',
    periodLabel: '/mês • cancele quando quiser',
    priceCents: 1990,
    description: 'Para freelancers, consultores e profissionais em constante evolução.',
    features: [
      'Tudo do Passe Rápido sem limite de tempo',
      'Propostas comerciais ilimitadas com Pix e soma automática',
      'Sincronização em nuvem opcional via Supabase',
      'Prioridade em novos modelos executivos',
    ],
  },
];

export function canUseTemplate(templateId: TemplateId, entitlements: Entitlements): boolean {
  if (entitlements.isPro) return true;
  // Clássico ATS é 100% gratuito; Proposta tem preview liberado no editor
  return templateId === 'classic_ats';
}

export function canExportTemplate(templateId: TemplateId, entitlements: Entitlements): boolean {
  if (entitlements.isPro) return true;
  return templateId === 'classic_ats';
}

export function canUseAiOperation(entitlements: Entitlements): boolean {
  if (entitlements.isPro) return true;
  return entitlements.aiQuotaUsed < entitlements.aiQuotaLimit;
}

export function getRemainingAiQuota(entitlements: Entitlements): number {
  if (entitlements.isPro) return Infinity;
  return Math.max(0, entitlements.aiQuotaLimit - entitlements.aiQuotaUsed);
}

export function activatePlan(
  current: Entitlements,
  plan: Exclude<PlanTier, 'free'>
): Entitlements {
  const now = new Date();
  const expires = new Date(now);
  if (plan === 'pass_7d') {
    expires.setDate(expires.getDate() + 7);
  } else {
    expires.setMonth(expires.getMonth() + 1);
  }

  return {
    ...current,
    plan,
    isPro: true,
    proExpiresAt: expires.toISOString(),
    aiQuotaLimit: 9999,
    updatedAt: now.toISOString(),
  };
}
