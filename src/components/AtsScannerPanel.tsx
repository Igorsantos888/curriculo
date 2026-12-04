import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { AtsAuditReport, AtsCheckItem } from '../engine/atsAnalyzer';
import { CurriculoDocument } from '../types/document';

interface AtsScannerPanelProps {
  document: CurriculoDocument;
  report: AtsAuditReport;
  onSwitchToClassicAts: () => void;
  onNavigateStep: (step: 1 | 2 | 3 | 4) => void;
  onAddSkill: (skill: string) => void;
  onUpdateJobDescription: (text: string) => void;
  onAdaptSummaryWithAi: () => void;
  aiBusy: boolean;
}

export const AtsScannerPanel: React.FC<AtsScannerPanelProps> = ({
  document,
  report,
  onSwitchToClassicAts,
  onNavigateStep,
  onAddSkill,
  onUpdateJobDescription,
  onAdaptSummaryWithAi,
  aiBusy,
}) => {
  const scoreColor =
    report.overallScore >= 80
      ? 'text-success-emerald'
      : report.overallScore >= 55
      ? 'text-accent-amber'
      : 'text-state-danger';

  const barColor =
    report.overallScore >= 80
      ? 'bg-success-emerald'
      : report.overallScore >= 55
      ? 'bg-accent-amber'
      : 'bg-state-danger';

  const handleAction = (actionId?: AtsCheckItem['actionId']) => {
    if (actionId === 'switch_ats') onSwitchToClassicAts();
    if (actionId === 'go_step_1') onNavigateStep(1);
    if (actionId === 'go_step_2') onNavigateStep(2);
    if (actionId === 'go_step_3') onNavigateStep(3);
    if (actionId === 'go_step_4') onNavigateStep(4);
  };

  return (
    <div className="space-y-5">
      {/* Placar Geral Gupy / ATS */}
      <div className="p-4 rounded-2xl bg-neutral-light border border-surface-border space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className={`w-5 h-5 ${scoreColor}`} />
            <div>
              <h3 className="text-sm font-bold text-text-primary">
                Termômetro Gupy / ATS
              </h3>
              <p className="text-[11px] text-text-muted">{report.grade}</p>
            </div>
          </div>
          <div className="text-right">
            <span className={`text-2xl font-bold font-mono tabular-nums ${scoreColor}`}>
              {report.overallScore}%
            </span>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-gray-200 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${barColor}`}
            style={{ width: `${report.overallScore}%` }}
          />
        </div>

        {document.type === 'resume' && document.templateId !== 'classic_ats' && (
          <button
            type="button"
            onClick={onSwitchToClassicAts}
            className="w-full py-2 px-3 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-blue-900 transition-colors"
          >
            Ativar Modo Anti-Filtro Gupy (Template Clássico ATS)
          </button>
        )}
      </div>

      {/* Checklist de Auditoria ATS */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">
          Diagnóstico de Leitura Automática
        </h4>
        <div className="space-y-2">
          {report.checks.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl border border-surface-border bg-white flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                {item.status === 'pass' && (
                  <CheckCircle2 className="w-4 h-4 text-success-emerald shrink-0 mt-0.5" />
                )}
                {item.status === 'warn' && (
                  <AlertTriangle className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
                )}
                {item.status === 'fail' && (
                  <XCircle className="w-4 h-4 text-state-danger shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-xs font-bold text-text-primary">{item.label}</p>
                  <p className="text-[11px] text-text-muted mt-0.5">{item.detail}</p>
                </div>
              </div>
              {item.actionLabel && item.actionId && (
                <button
                  type="button"
                  onClick={() => handleAction(item.actionId)}
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-neutral-light border border-surface-border text-[11px] font-semibold text-brand-navy hover:bg-blue-50"
                >
                  {item.actionLabel}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Simulador de Vaga Gupy / Workday / LinkedIn */}
      {document.type !== 'proposal' && (
        <div className="pt-4 border-t border-surface-border space-y-3">
          <div className="flex items-center gap-1.5">
            <Target className="w-4 h-4 text-brand-navy" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary">
              Simulador de Match com a Vaga (Gupy / LinkedIn)
            </h4>
          </div>
          <textarea
            rows={4}
            className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-xs text-text-primary placeholder:text-gray-400 focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy/15"
            value={document.payload.jobDescription || ''}
            onChange={(e) => onUpdateJobDescription(e.target.value)}
            placeholder="Cole aqui os requisitos e descrição da vaga da Gupy, Workday ou LinkedIn para ver seu Match % em tempo real..."
          />

          {report.jobMatch && (
            <div className="p-3.5 rounded-xl bg-neutral-light border border-surface-border space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-text-primary">
                  Aderência às Palavras-Chave da Vaga:
                </span>
                <span className="text-sm font-bold font-mono tabular-nums text-brand-navy">
                  {report.jobMatch.matchPercentage}%
                </span>
              </div>

              {report.jobMatch.matchedKeywords.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-success-emerald mb-1">
                    Encontradas no seu currículo:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {report.jobMatch.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] text-success-emerald font-medium"
                      >
                        ✓ {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {report.jobMatch.missingKeywords.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-state-danger mb-1">
                    Faltando no seu currículo (clique para adicionar às competências):
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {report.jobMatch.missingKeywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => onAddSkill(kw)}
                        className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[11px] text-state-danger hover:bg-red-100 font-medium"
                      >
                        <Plus className="w-3 h-3" />
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={aiBusy}
                onClick={onAdaptSummaryWithAi}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-accent-amber text-white text-xs font-bold hover:bg-amber-700 disabled:opacity-50 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiBusy ? 'Adaptando resumo...' : 'Adaptar Resumo para esta Vaga com IA'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
