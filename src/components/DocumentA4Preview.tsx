import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Crown, Mail, MessageCircle, Printer, Share2 } from 'lucide-react';
import { CurriculoDocument, TemplateId } from '../types/document';
import { Entitlements } from '../types/subscription';
import { canExportTemplate } from '../engine/entitlementsEngine';
import { formatDocumentForChannel, ShareChannel } from '../engine/whatsappFormatter';
import { TemplateClassicATS } from './TemplateClassicATS';
import { TemplateExecutive } from './TemplateExecutive';
import { TemplateProposal } from './TemplateProposal';
import { TemplateSwitcher } from './TemplateSwitcher';

interface DocumentA4PreviewProps {
  document: CurriculoDocument;
  entitlements: Entitlements;
  onChangeTemplate: (templateId: TemplateId) => void;
  onOpenPaywall: () => void;
}

export const DocumentA4Preview: React.FC<DocumentA4PreviewProps> = ({
  document,
  entitlements,
  onChangeTemplate,
  onOpenPaywall,
}) => {
  const [copiedChannel, setCopiedChannel] = useState<ShareChannel | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const A4_WIDTH_PX = 794; // 210mm @ 96dpi
    const updateScale = () => {
      const available = el.clientWidth - 8;
      if (available > 0 && available < A4_WIDTH_PX) {
        setScale(Math.max(0.4, available / A4_WIDTH_PX));
      } else {
        setScale(1);
      }
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const canExport = canExportTemplate(document.templateId, entitlements);

  const marginPaddingClass =
    document.payload.marginSize === 'compact'
      ? 'p-[14mm]'
      : document.payload.marginSize === 'relaxed'
      ? 'p-[24mm]'
      : 'p-[20mm]';

  const handlePrint = () => {
    if (!canExport) {
      onOpenPaywall();
      return;
    }
    window.print();
  };

  const handleCopy = async (channel: ShareChannel) => {
    const formatted = formatDocumentForChannel(document, channel);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedChannel(channel);
      setTimeout(() => setCopiedChannel(null), 2200);
    } catch {
      // fallback para navegadores sem clipboard API
      const textarea = window.document.createElement('textarea');
      textarea.value = formatted;
      window.document.body.appendChild(textarea);
      textarea.select();
      window.document.execCommand('copy');
      window.document.body.removeChild(textarea);
      setCopiedChannel(channel);
      setTimeout(() => setCopiedChannel(null), 2200);
    }
  };

  const renderTemplate = () => {
    if (document.type === 'proposal' || document.templateId === 'proposal') {
      return <TemplateProposal document={document} />;
    }
    if (document.templateId === 'executive') {
      return <TemplateExecutive document={document} />;
    }
    if (document.templateId === 'first_job') {
      return <TemplateClassicATS document={document} variant="first_job" />;
    }
    return <TemplateClassicATS document={document} variant="classic_ats" />;
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Barra superior do Preview (oculta na impressão) */}
      <div className="no-print w-full max-w-[210mm] mb-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TemplateSwitcher
            activeTemplate={document.templateId}
            entitlements={entitlements}
            onSelect={onChangeTemplate}
            onOpenPaywall={onOpenPaywall}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold shadow-sm hover:bg-blue-900 transition-colors"
            >
              <Printer className="w-4 h-4" />
              {canExport ? 'Exportar PDF (A4)' : 'Desbloquear PDF Pro'}
            </button>
          </div>
        </div>

        {/* Barra de compartilhamento rápido */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-card border border-surface-border rounded-xl px-3 py-2 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-text-muted">
            <Share2 className="w-3.5 h-3.5" />
            Copiar texto pronto:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleCopy('whatsapp')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-surface-border hover:bg-emerald-50 hover:border-emerald-300 text-text-primary font-medium transition-colors"
            >
              {copiedChannel === 'whatsapp' ? (
                <Check className="w-3.5 h-3.5 text-success-emerald" />
              ) : (
                <MessageCircle className="w-3.5 h-3.5 text-success-emerald" />
              )}
              {copiedChannel === 'whatsapp' ? 'Copiado!' : 'WhatsApp'}
            </button>
            <button
              type="button"
              onClick={() => handleCopy('email')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-surface-border hover:bg-blue-50 hover:border-blue-300 text-text-primary font-medium transition-colors"
            >
              {copiedChannel === 'email' ? (
                <Check className="w-3.5 h-3.5 text-success-emerald" />
              ) : (
                <Mail className="w-3.5 h-3.5 text-brand-navy" />
              )}
              {copiedChannel === 'email' ? 'Copiado!' : 'E-mail'}
            </button>
            <button
              type="button"
              onClick={() => handleCopy('linkedin')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-surface-border hover:bg-blue-50 hover:border-blue-300 text-text-primary font-medium transition-colors"
            >
              {copiedChannel === 'linkedin' ? (
                <Check className="w-3.5 h-3.5 text-success-emerald" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-text-muted" />
              )}
              {copiedChannel === 'linkedin' ? 'Copiado!' : 'LinkedIn'}
            </button>
          </div>
        </div>

        {!canExport && (
          <div className="flex items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-amber-900">
              <Crown className="w-4 h-4 text-accent-amber shrink-0" />
              <span>
                Você está visualizando um modelo <strong>Pro</strong>. Libere a exportação limpa em PDF sem marca d’água a partir de <strong>R$ 9,90</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenPaywall}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-accent-amber text-white font-semibold hover:bg-amber-700 transition-colors"
            >
              Liberar Pro
            </button>
          </div>
        )}
      </div>

      {/* Folha física A4 (210mm x 297mm) */}
      <div ref={containerRef} className="w-full pb-8 flex justify-center overflow-hidden print:block print:p-0 print:pb-0 print:overflow-visible">
        <div
          className="origin-top print-reset-transform"
          style={{
            transform: scale < 1 ? `scale(${scale})` : undefined,
            height: scale < 1 ? `calc(297mm * ${scale})` : undefined,
          }}
        >
          <div
            className={`a4-page relative bg-white border border-surface-border shadow-md w-[210mm] min-h-[297mm] ${marginPaddingClass} flex flex-col justify-between shrink-0`}
          >
            <div>{renderTemplate()}</div>

            {!entitlements.isPro && (
              <div className="mt-6 pt-2 border-t border-gray-100 flex items-center justify-between text-[7.5pt] text-gray-400 font-sans">
                <span>Gerado com CurrículoJá • curriculoja.app</span>
                <span>Versão Gratuita</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
