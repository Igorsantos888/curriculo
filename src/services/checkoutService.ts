import { PaymentProvider, PlanTier } from '../types/subscription';

export interface CheckoutSessionResult {
  ok: boolean;
  provider: PaymentProvider;
  plan: Exclude<PlanTier, 'free'>;
  pixCopyPaste?: string;
  transactionId: string;
  message: string;
}

export function generatePixPayload(plan: Exclude<PlanTier, 'free'>): string {
  const amount = plan === 'pass_7d' ? '9.90' : '19.90';
  const txId = `CJ${Date.now().toString().slice(-8)}`;
  return `00020126580014BR.GOV.BCB.PIX0136curriculoja-pagamentos@pix.com.br5204000053039865405${amount}5802BR5913CURRICULOJA6009SAO PAULO62120508${txId}6304A1B2`;
}

export async function processCheckoutMock(
  plan: Exclude<PlanTier, 'free'>,
  provider: PaymentProvider,
  isDevSandbox = true
): Promise<CheckoutSessionResult> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  const transactionId = `tx_${provider}_${Date.now().toString(36)}`;

  if (!isDevSandbox) {
    // Ponto de integração para SDKs reais (Stripe Checkout / Mercado Pago Preference)
    return {
      ok: false,
      provider,
      plan,
      transactionId,
      message: `Modo produção selecionado para ${provider}. Configure seu endpoint de checkout no backend.`,
    };
  }

  if (provider === 'pix') {
    return {
      ok: true,
      provider,
      plan,
      pixCopyPaste: generatePixPayload(plan),
      transactionId,
      message: 'Pagamento Pix confirmado no modo simulação!',
    };
  }

  return {
    ok: true,
    provider,
    plan,
    transactionId,
    message: `Assinatura ativada com sucesso via ${
      provider === 'stripe' ? 'Stripe' : 'Mercado Pago'
    } (Modo Dev).`,
  };
}
