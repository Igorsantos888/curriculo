import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Crown,
  QrCode,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { PLAN_OPTIONS } from '../engine/entitlementsEngine';
import { generatePixPayload, processCheckoutMock } from '../services/checkoutService';
import { PaymentProvider, PlanTier } from '../types/subscription';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgradeSuccess: (plan: Exclude<PlanTier, 'free'>) => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  isOpen,
  onClose,
  onUpgradeSuccess,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<Exclude<PlanTier, 'free'>>('pass_7d');
  const [provider, setProvider] = useState<PaymentProvider>('pix');
  const [isDevMock, setIsDevMock] = useState(true);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pixCopied, setPixCopied] = useState(false);

  if (!isOpen) return null;

  const pixCode = generatePixPayload(selectedPlan);

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(pixCode);
      setPixCopied(true);
      setTimeout(() => setPixCopied(false), 2000);
    } catch {
      // ignora
    }
  };

  const handleConfirmPayment = async () => {
    setLoading(true);
    setFeedback(null);
    const result = await processCheckoutMock(selectedPlan, provider, isDevMock);
    setLoading(false);

    if (result.ok) {
      setFeedback(result.message);
      setTimeout(() => {
        onUpgradeSuccess(selectedPlan);
        onClose();
      }, 650);
    } else {
      setFeedback(result.message);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-surface-card border border-surface-border rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="bg-brand-navy text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-xs font-semibold mb-2">
              <Crown className="w-3.5 h-3.5" />
              CurrículoJá Pro
            </span>
            <h2 className="text-xl font-bold tracking-tight">
              Desbloqueie modelos executivos, propostas e IA ilimitada
            </h2>
            <p className="text-xs text-blue-100 mt-1">
              Exporte em PDF A4 limpo, remova a marca d’água e adapte seu currículo para qualquer vaga.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-blue-100 hover:bg-white/10 transition-colors"
            aria-label="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Seleção de Plano */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PLAN_OPTIONS.map((plan) => {
              const active = selectedPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    active
                      ? 'border-brand-navy bg-blue-50/50 shadow-sm'
                      : 'border-surface-border hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-text-primary">{plan.name}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        plan.id === 'pass_7d'
                          ? 'bg-amber-100 text-accent-amber'
                          : 'bg-blue-100 text-brand-navy'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold text-text-primary font-mono tabular-nums whitespace-nowrap">
                      {plan.priceLabel}
                    </span>
                    <span className="text-xs text-text-muted">{plan.periodLabel}</span>
                  </div>
                  <p className="text-xs text-text-muted mt-1.5">{plan.description}</p>
                  <ul className="mt-3 space-y-1.5">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-text-primary">
                        <CheckCircle2 className="w-3.5 h-3.5 text-success-emerald shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          {/* Método de Pagamento */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Forma de pagamento
              </span>
              <label className="inline-flex items-center gap-2 text-xs text-text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDevMock}
                  onChange={(e) => setIsDevMock(e.target.checked)}
                  className="rounded border-gray-300 text-brand-navy focus:ring-brand-navy"
                />
                Modo Simulação (Dev)
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setProvider('pix')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  provider === 'pix'
                    ? 'border-success-emerald bg-emerald-50 text-success-emerald'
                    : 'border-surface-border text-text-muted hover:text-text-primary'
                }`}
              >
                <QrCode className="w-4 h-4" />
                Pix Instantâneo
              </button>
              <button
                type="button"
                onClick={() => setProvider('mercadopago')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  provider === 'mercadopago'
                    ? 'border-brand-navy bg-blue-50 text-brand-navy'
                    : 'border-surface-border text-text-muted hover:text-text-primary'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Mercado Pago
              </button>
              <button
                type="button"
                onClick={() => setProvider('stripe')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  provider === 'stripe'
                    ? 'border-brand-navy bg-blue-50 text-brand-navy'
                    : 'border-surface-border text-text-muted hover:text-text-primary'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Cartão (Stripe)
              </button>
            </div>

            {provider === 'pix' && (
              <div className="bg-neutral-light border border-surface-border rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-white border border-surface-border flex items-center justify-center shrink-0">
                    <QrCode className="w-8 h-8 text-text-primary" />
                  </div>
                  <div className="text-xs">
                    <p className="font-semibold text-text-primary">Pix Copia e Cola</p>
                    <p className="font-mono text-[11px] text-text-muted truncate max-w-[260px]">
                      {pixCode}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-surface-border text-xs font-semibold hover:bg-gray-50 shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {pixCopied ? 'Copiado!' : 'Copiar código'}
                </button>
              </div>
            )}
          </div>

          {feedback && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-success-emerald shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-surface-border">
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <ShieldCheck className="w-4 h-4 text-success-emerald" />
              <span>Liberação imediata no navegador</span>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-surface-border text-xs font-semibold text-text-muted hover:text-text-primary"
              >
                Continuar no Gratuito
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmPayment}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent-amber text-white text-xs font-bold shadow-sm hover:bg-amber-700 disabled:opacity-60 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                {loading
                  ? 'Processando...'
                  : isDevMock
                  ? 'Simular Pagamento & Ativar Pro'
                  : 'Finalizar Pagamento'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
