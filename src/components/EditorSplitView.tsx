import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Eye,
  FileEdit,
  GraduationCap,
  Palette,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  UserCheck,
  Wand2,
} from 'lucide-react';
import {
  BaseProfile,
  CurriculoDocument,
  DocumentPayload,
  TemplateId,
} from '../types/document';
import { Entitlements } from '../types/subscription';
import { generateId, TEMPLATE_METADATA } from '../data/starterTemplates';
import { canUseAiOperation, getRemainingAiQuota } from '../engine/entitlementsEngine';
import {
  adaptToJobWithAi,
  improveTextWithAi,
  JobAdaptationResult,
} from '../services/documentAiService';
import { analyzeAtsReadiness } from '../engine/atsAnalyzer';
import { AtsScannerPanel } from './AtsScannerPanel';
import { DocumentA4Preview } from './DocumentA4Preview';

interface EditorSplitViewProps {
  document: CurriculoDocument;
  baseProfile: BaseProfile;
  entitlements: Entitlements;
  onChange: (updated: CurriculoDocument) => void;
  onBackHome: () => void;
  onConsumeAiQuota: () => void;
  onOpenPaywall: () => void;
}

const COLOR_PALETTES = [
  { name: 'Brand Navy', hex: '#1E3A8A' },
  { name: 'Grafite Executivo', hex: '#1F2937' },
  { name: 'Esmeralda', hex: '#065F46' },
  { name: 'Bordô Editorial', hex: '#881337' },
  { name: 'Âmbar Profundo', hex: '#B45309' },
];

export const EditorSplitView: React.FC<EditorSplitViewProps> = ({
  document,
  baseProfile,
  entitlements,
  onChange,
  onBackHome,
  onConsumeAiQuota,
  onOpenPaywall,
}) => {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4 | 'ats'>(1);
  const [mobileMode, setMobileMode] = useState<'edit' | 'preview'>('edit');
  const [aiBusyKey, setAiBusyKey] = useState<string | null>(null);
  const [aiToast, setAiToast] = useState<string | null>(null);
  const [jobAnalysis, setJobAnalysis] = useState<JobAdaptationResult | null>(null);
  const [newSkill, setNewSkill] = useState('');
  const [newDeliverable, setNewDeliverable] = useState('');

  const { payload, type } = document;
  const remainingAi = getRemainingAiQuota(entitlements);
  const atsReport = useMemo(() => analyzeAtsReadiness(document), [document]);

  const updatePayload = (patch: Partial<DocumentPayload>) => {
    onChange({
      ...document,
      payload: { ...payload, ...patch },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleFillFromProfile = () => {
    if (!baseProfile.fullName && !baseProfile.email) {
      setAiToast('Seu Perfil Base ainda está vazio. Preencha-o na tela inicial.');
      setTimeout(() => setAiToast(null), 2800);
      return;
    }
    updatePayload({
      fullName: baseProfile.fullName || payload.fullName,
      targetRole: baseProfile.targetRole || payload.targetRole,
      email: baseProfile.email || payload.email,
      phone: baseProfile.phone || payload.phone,
      city: baseProfile.city || payload.city,
      linkedin: baseProfile.linkedin || payload.linkedin,
      website: baseProfile.website || payload.website,
      summary: baseProfile.summary || payload.summary,
      experiences:
        baseProfile.experiences.length > 0
          ? baseProfile.experiences.map((e) => ({ ...e, id: generateId() }))
          : payload.experiences,
      education:
        baseProfile.education.length > 0
          ? baseProfile.education.map((e) => ({ ...e, id: generateId() }))
          : payload.education,
      skills: baseProfile.skills.length > 0 ? [...baseProfile.skills] : payload.skills,
    });
    setAiToast('Dados preenchidos com seu Perfil Base!');
    setTimeout(() => setAiToast(null), 2400);
  };

  const handleImproveText = async (
    key: string,
    rawText: string,
    context: 'summary' | 'experience' | 'letter' | 'proposal',
    applyFn: (improved: string) => void
  ) => {
    if (!canUseAiOperation(entitlements)) {
      onOpenPaywall();
      return;
    }
    setAiBusyKey(key);
    const res = await improveTextWithAi(rawText, context);
    applyFn(res.improvedText);
    onConsumeAiQuota();
    setAiBusyKey(null);
    setAiToast(
      res.source === 'gemini'
        ? 'Texto otimizado com Gemini 2.5 Flash!'
        : 'Texto otimizado com motor heurístico local!'
    );
    setTimeout(() => setAiToast(null), 2600);
  };

  const handleAnalyzeJob = async () => {
    if (!payload.jobDescription?.trim()) return;
    if (!canUseAiOperation(entitlements)) {
      onOpenPaywall();
      return;
    }
    setAiBusyKey('job-adapt');
    const result = await adaptToJobWithAi(
      payload.summary,
      payload.skills,
      payload.jobDescription
    );
    setJobAnalysis(result);
    onConsumeAiQuota();
    setAiBusyKey(null);
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    return copy;
  };

  const steps = [
    { id: 1 as const, label: '1. Dados', icon: UserCheck },
    {
      id: 2 as const,
      label: type === 'proposal' ? '2. Escopo' : type === 'cover_letter' ? '2. Texto' : '2. Experiência',
      icon: Briefcase,
    },
    {
      id: 3 as const,
      label: type === 'proposal' ? '3. Valores' : '3. Formação',
      icon: GraduationCap,
    },
    { id: 4 as const, label: '4. Visual', icon: Palette },
    { id: 'ats' as const, label: `ATS ${atsReport.overallScore}%`, icon: ShieldCheck },
  ];

  const inputClass =
    'w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-sm text-text-primary placeholder:text-gray-400 focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy/15 transition-all';
  const labelClass = 'block text-xs font-semibold text-text-muted mb-1';

  return (
    <div className="min-h-screen flex flex-col bg-neutral-light">
      {/* Sub-barra do Editor (oculta na impressão) */}
      <div className="no-print sticky top-0 z-30 bg-surface-card border-b border-surface-border px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-surface-border text-xs font-semibold text-text-muted hover:text-text-primary hover:bg-neutral-light transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Início
          </button>
          <input
            type="text"
            value={document.title}
            onChange={(e) =>
              onChange({
                ...document,
                title: e.target.value,
                updatedAt: new Date().toISOString(),
              })
            }
            className="font-semibold text-sm text-text-primary bg-transparent border-b border-transparent hover:border-surface-border focus:border-brand-navy focus:outline-none px-1 py-0.5 truncate max-w-[220px] sm:max-w-xs"
            aria-label="Título do documento"
          />
        </div>

        <div className="flex items-center gap-2 text-xs shrink-0">
          {type !== 'proposal' && (
            <button
              type="button"
              onClick={() => setActiveStep('ats')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold border transition-colors ${
                atsReport.overallScore >= 80
                  ? 'bg-emerald-50 text-success-emerald border-emerald-200'
                  : 'bg-amber-50 text-accent-amber border-amber-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Gupy/ATS: {atsReport.overallScore}%
            </button>
          )}
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-accent-amber font-semibold border border-amber-200">
            <Sparkles className="w-3 h-3" />
            {entitlements.isPro ? 'IA Ilimitada' : `IA: ${remainingAi} restante(s)`}
          </span>
        </div>
      </div>

      {aiToast && (
        <div className="no-print fixed top-16 right-4 z-40 bg-text-primary text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{aiToast}</span>
        </div>
      )}

      {/* Split-Screen Principal */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 print:block">
        {/* Coluna de Edição (Esquerda) */}
        <div
          className={`editor-column no-print lg:col-span-5 xl:col-span-5 bg-surface-card border-r border-surface-border flex flex-col ${
            mobileMode === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Navegação das Etapas */}
          <div className="grid grid-cols-5 border-b border-surface-border bg-neutral-light/60 p-1.5 gap-1">
            {steps.map((step) => {
              const Icon = step.icon;
              const active = activeStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(step.id)}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-white text-brand-navy shadow-sm border border-surface-border'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{step.label}</span>
                </button>
              );
            })}
          </div>

          {/* Conteúdo do Formulário */}
          <div className="p-4 sm:p-5 space-y-5 overflow-y-auto pb-24 lg:pb-8">
            {/* ETAPA 1: DADOS PESSOAIS & OBJETIVO */}
            {activeStep === 1 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 bg-blue-50/70 border border-blue-200 rounded-xl p-3">
                  <div>
                    <p className="text-xs font-bold text-brand-navy">Autopreenchimento Rápido</p>
                    <p className="text-[11px] text-text-muted">
                      Puxe seus dados salvos do Perfil Base em 1 clique.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillFromProfile}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-navy text-white text-xs font-semibold hover:bg-blue-900 transition-colors"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Preencher com Perfil Base
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      {type === 'proposal' ? 'Seu Nome / Empresa Prestadora' : 'Nome Completo'}
                    </label>
                    <input
                      type="text"
                      className={inputClass}
                      value={payload.fullName}
                      onChange={(e) => updatePayload({ fullName: e.target.value })}
                      placeholder="Ex: Ana Clara Mendes"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      {type === 'proposal' ? 'Especialidade / Título' : 'Cargo-Alvo / Título Profissional'}
                    </label>
                    <input
                      type="text"
                      className={inputClass}
                      value={payload.targetRole}
                      onChange={(e) => updatePayload({ targetRole: e.target.value })}
                      placeholder="Ex: Analista de Operações & Projetos"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>E-mail</label>
                    <input
                      type="email"
                      className={inputClass}
                      value={payload.email}
                      onChange={(e) => updatePayload({ email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>WhatsApp / Telefone</label>
                    <input
                      type="text"
                      className={inputClass}
                      value={payload.phone}
                      onChange={(e) => updatePayload({ phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Cidade / UF</label>
                    <input
                      type="text"
                      className={inputClass}
                      value={payload.city}
                      onChange={(e) => updatePayload({ city: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>LinkedIn ou Portfólio</label>
                    <input
                      type="text"
                      className={inputClass}
                      value={payload.linkedin}
                      onChange={(e) => updatePayload({ linkedin: e.target.value })}
                    />
                  </div>
                </div>

                {type === 'proposal' && (
                  <div className="pt-3 border-t border-surface-border grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Título da Proposta</label>
                      <input
                        type="text"
                        className={inputClass}
                        value={payload.proposalTitle}
                        onChange={(e) => updatePayload({ proposalTitle: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Nome do Cliente</label>
                      <input
                        type="text"
                        className={inputClass}
                        value={payload.clientName}
                        onChange={(e) => updatePayload({ clientName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Empresa do Cliente</label>
                      <input
                        type="text"
                        className={inputClass}
                        value={payload.clientCompany}
                        onChange={(e) => updatePayload({ clientCompany: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {type === 'cover_letter' && (
                  <div className="pt-3 border-t border-surface-border grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Destinatário / Recrutador</label>
                      <input
                        type="text"
                        className={inputClass}
                        value={payload.recipientName}
                        onChange={(e) => updatePayload({ recipientName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Empresa Destino</label>
                      <input
                        type="text"
                        className={inputClass}
                        value={payload.companyName}
                        onChange={(e) => updatePayload({ companyName: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Vaga Pretendida</label>
                      <input
                        type="text"
                        className={inputClass}
                        value={payload.jobTitle}
                        onChange={(e) => updatePayload({ jobTitle: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {type === 'resume' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-text-muted">
                        Resumo / Objetivo Profissional
                      </label>
                      <button
                        type="button"
                        disabled={aiBusyKey === 'summary'}
                        onClick={() =>
                          handleImproveText('summary', payload.summary, 'summary', (improved) =>
                            updatePayload({ summary: improved })
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-accent-amber border border-amber-200 text-[11px] font-bold hover:bg-amber-100 transition-colors"
                      >
                        <Wand2 className="w-3 h-3" />
                        {aiBusyKey === 'summary' ? 'Melhorando...' : 'Melhorar com IA'}
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      className={inputClass}
                      value={payload.summary}
                      onChange={(e) => updatePayload({ summary: e.target.value })}
                      placeholder="Resuma sua experiência e principais resultados..."
                    />
                  </div>
                )}
              </div>
            )}

            {/* ETAPA 2: EXPERIÊNCIAS / ESCOPO / TEXTO DA CARTA */}
            {activeStep === 2 && type === 'resume' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-text-primary">
                    Experiências Profissionais
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updatePayload({
                        experiences: [
                          ...payload.experiences,
                          {
                            id: generateId(),
                            role: '',
                            company: '',
                            period: '',
                            achievements: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-navy text-white text-xs font-semibold hover:bg-blue-900"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar Cargo
                  </button>
                </div>

                {payload.experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-3.5 rounded-xl border border-surface-border bg-neutral-light/40 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-text-muted">
                        Experiência #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updatePayload({
                              experiences: moveItem(payload.experiences, idx, -1),
                            })
                          }
                          disabled={idx === 0}
                          className="p-1 rounded hover:bg-white disabled:opacity-30"
                          title="Mover para cima"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePayload({
                              experiences: moveItem(payload.experiences, idx, 1),
                            })
                          }
                          disabled={idx === payload.experiences.length - 1}
                          className="p-1 rounded hover:bg-white disabled:opacity-30"
                          title="Mover para baixo"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePayload({
                              experiences: payload.experiences.filter((e) => e.id !== exp.id),
                            })
                          }
                          className="p-1 rounded text-state-danger hover:bg-red-50"
                          title="Remover"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Cargo (ex: Analista Pleno)"
                        className={inputClass}
                        value={exp.role}
                        onChange={(e) => {
                          const next = [...payload.experiences];
                          next[idx] = { ...exp, role: e.target.value };
                          updatePayload({ experiences: next });
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Empresa"
                        className={inputClass}
                        value={exp.company}
                        onChange={(e) => {
                          const next = [...payload.experiences];
                          next[idx] = { ...exp, company: e.target.value };
                          updatePayload({ experiences: next });
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Período (ex: Jan 2022 – Atual)"
                        className={`${inputClass} sm:col-span-2`}
                        value={exp.period}
                        onChange={(e) => {
                          const next = [...payload.experiences];
                          next[idx] = { ...exp, period: e.target.value };
                          updatePayload({ experiences: next });
                        }}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-text-muted">
                          Realizações e Impacto
                        </label>
                        <button
                          type="button"
                          disabled={aiBusyKey === exp.id}
                          onClick={() =>
                            handleImproveText(exp.id, exp.achievements, 'experience', (improved) => {
                              const next = [...payload.experiences];
                              next[idx] = { ...exp, achievements: improved };
                              updatePayload({ experiences: next });
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-accent-amber border border-amber-200 text-[11px] font-bold hover:bg-amber-100"
                        >
                          <Wand2 className="w-3 h-3" />
                          {aiBusyKey === exp.id ? 'Otimizando...' : 'Melhorar Texto com IA'}
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        className={inputClass}
                        value={exp.achievements}
                        onChange={(e) => {
                          const next = [...payload.experiences];
                          next[idx] = { ...exp, achievements: e.target.value };
                          updatePayload({ experiences: next });
                        }}
                        placeholder="Descreva suas entregas ou anotações brutas e clique em Melhorar com IA..."
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 2 && type === 'cover_letter' && (
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Abertura</label>
                  <textarea
                    rows={3}
                    className={inputClass}
                    value={payload.letterOpening}
                    onChange={(e) => updatePayload({ letterOpening: e.target.value })}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-text-muted">
                      Argumentação Principal
                    </label>
                    <button
                      type="button"
                      disabled={aiBusyKey === 'letter-body'}
                      onClick={() =>
                        handleImproveText('letter-body', payload.letterBody, 'letter', (improved) =>
                          updatePayload({ letterBody: improved })
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-accent-amber border border-amber-200 text-[11px] font-bold"
                    >
                      <Wand2 className="w-3 h-3" />
                      {aiBusyKey === 'letter-body' ? 'Melhorando...' : 'Melhorar com IA'}
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    className={inputClass}
                    value={payload.letterBody}
                    onChange={(e) => updatePayload({ letterBody: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Fechamento</label>
                  <textarea
                    rows={3}
                    className={inputClass}
                    value={payload.letterClosing}
                    onChange={(e) => updatePayload({ letterClosing: e.target.value })}
                  />
                </div>
              </div>
            )}

            {activeStep === 2 && type === 'proposal' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-text-muted">
                      Escopo & Objetivo do Projeto
                    </label>
                    <button
                      type="button"
                      disabled={aiBusyKey === 'proposal-scope'}
                      onClick={() =>
                        handleImproveText(
                          'proposal-scope',
                          payload.proposalScope,
                          'proposal',
                          (improved) => updatePayload({ proposalScope: improved })
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-accent-amber border border-amber-200 text-[11px] font-bold"
                    >
                      <Wand2 className="w-3 h-3" />
                      {aiBusyKey === 'proposal-scope' ? 'Melhorando...' : 'Melhorar com IA'}
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    className={inputClass}
                    value={payload.proposalScope}
                    onChange={(e) => updatePayload({ proposalScope: e.target.value })}
                  />
                </div>

                <div>
                  <label className={labelClass}>Entregáveis Inclusos</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      className={inputClass}
                      value={newDeliverable}
                      onChange={(e) => setNewDeliverable(e.target.value)}
                      placeholder="Novo entregável..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newDeliverable.trim()) {
                          e.preventDefault();
                          updatePayload({
                            deliverables: [...payload.deliverables, newDeliverable.trim()],
                          });
                          setNewDeliverable('');
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newDeliverable.trim()) return;
                        updatePayload({
                          deliverables: [...payload.deliverables, newDeliverable.trim()],
                        });
                        setNewDeliverable('');
                      }}
                      className="px-3 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold shrink-0"
                    >
                      Adicionar
                    </button>
                  </div>
                  <ul className="space-y-1.5">
                    {payload.deliverables.map((del, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 bg-neutral-light px-3 py-1.5 rounded-lg text-xs"
                      >
                        <span>{del}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updatePayload({
                              deliverables: payload.deliverables.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-state-danger hover:underline"
                        >
                          Remover
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* ETAPA 3: FORMAÇÃO & COMPETÊNCIAS OU ITENS FINANCEIROS */}
            {activeStep === 3 && type !== 'proposal' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-text-primary">Formação Acadêmica</h3>
                    <button
                      type="button"
                      onClick={() =>
                        updatePayload({
                          education: [
                            ...payload.education,
                            { id: generateId(), degree: '', institution: '', period: '' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-navy text-white text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar
                    </button>
                  </div>
                  {payload.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="p-3 rounded-xl border border-surface-border bg-neutral-light/40 space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-text-muted">
                          Curso #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updatePayload({
                              education: payload.education.filter((e) => e.id !== edu.id),
                            })
                          }
                          className="text-state-danger text-xs"
                        >
                          Remover
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Curso / Grau"
                        className={inputClass}
                        value={edu.degree}
                        onChange={(e) => {
                          const next = [...payload.education];
                          next[idx] = { ...edu, degree: e.target.value };
                          updatePayload({ education: next });
                        }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Instituição"
                          className={inputClass}
                          value={edu.institution}
                          onChange={(e) => {
                            const next = [...payload.education];
                            next[idx] = { ...edu, institution: e.target.value };
                            updatePayload({ education: next });
                          }}
                        />
                        <input
                          type="text"
                          placeholder="Período"
                          className={inputClass}
                          value={edu.period}
                          onChange={(e) => {
                            const next = [...payload.education];
                            next[idx] = { ...edu, period: e.target.value };
                            updatePayload({ education: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Competências */}
                <div className="space-y-2 pt-3 border-t border-surface-border">
                  <h3 className="text-sm font-bold text-text-primary">Competências & Ferramentas</h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className={inputClass}
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="Ex: Power BI, Scrum, Inglês..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newSkill.trim()) {
                          e.preventDefault();
                          updatePayload({ skills: [...payload.skills, newSkill.trim()] });
                          setNewSkill('');
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newSkill.trim()) return;
                        updatePayload({ skills: [...payload.skills, newSkill.trim()] });
                        setNewSkill('');
                      }}
                      className="px-3 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold shrink-0"
                    >
                      Incluir
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {payload.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-light border border-surface-border text-xs font-medium"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() =>
                            updatePayload({
                              skills: payload.skills.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-text-muted hover:text-state-danger"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeStep === 3 && type === 'proposal' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-text-primary">Itens do Orçamento</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updatePayload({
                        proposalItems: [
                          ...payload.proposalItems,
                          { id: generateId(), description: '', quantity: 1, unitPrice: 0 },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-navy text-white text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Novo Item
                  </button>
                </div>

                {payload.proposalItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-surface-border bg-neutral-light/40 space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-text-muted">Item #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updatePayload({
                            proposalItems: payload.proposalItems.filter((i) => i.id !== item.id),
                          })
                        }
                        className="text-state-danger text-xs"
                      >
                        Remover
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Descrição do serviço"
                      className={inputClass}
                      value={item.description}
                      onChange={(e) => {
                        const next = [...payload.proposalItems];
                        next[idx] = { ...item, description: e.target.value };
                        updatePayload({ proposalItems: next });
                      }}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelClass}>Quantidade</label>
                        <input
                          type="number"
                          min={1}
                          className={`${inputClass} font-mono tabular-nums`}
                          value={item.quantity}
                          onChange={(e) => {
                            const next = [...payload.proposalItems];
                            next[idx] = { ...item, quantity: Number(e.target.value) || 0 };
                            updatePayload({ proposalItems: next });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Valor Unitário (R$)</label>
                        <input
                          type="number"
                          min={0}
                          step="10"
                          className={`${inputClass} font-mono tabular-nums`}
                          value={item.unitPrice}
                          onChange={(e) => {
                            const next = [...payload.proposalItems];
                            next[idx] = { ...item, unitPrice: Number(e.target.value) || 0 };
                            updatePayload({ proposalItems: next });
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-surface-border">
                  <div>
                    <label className={labelClass}>Desconto (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className={`${inputClass} font-mono tabular-nums`}
                      value={payload.discountPercent}
                      onChange={(e) =>
                        updatePayload({ discountPercent: Number(e.target.value) || 0 })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Validade (dias)</label>
                    <input
                      type="number"
                      min={1}
                      className={`${inputClass} font-mono tabular-nums`}
                      value={payload.validityDays}
                      onChange={(e) =>
                        updatePayload({ validityDays: Number(e.target.value) || 15 })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Prazo de Entrega</label>
                    <input
                      type="text"
                      className={inputClass}
                      value={payload.timeline}
                      onChange={(e) => updatePayload({ timeline: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Condições de Pagamento</label>
                    <input
                      type="text"
                      className={inputClass}
                      value={payload.paymentTerms}
                      onChange={(e) => updatePayload({ paymentTerms: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Chave Pix para Recebimento</label>
                    <input
                      type="text"
                      className={`${inputClass} font-mono`}
                      value={payload.pixKey}
                      onChange={(e) => updatePayload({ pixKey: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA 4: CONFIGURAÇÃO VISUAL & ADAPTAR PARA A VAGA */}
            {activeStep === 4 && (
              <div className="space-y-5">
                <div>
                  <label className={labelClass}>Modelo de Documento</label>
                  <div className="grid grid-cols-1 gap-2">
                    {TEMPLATE_METADATA.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...document,
                            templateId: tpl.id as TemplateId,
                            updatedAt: new Date().toISOString(),
                          })
                        }
                        className={`text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                          document.templateId === tpl.id
                            ? 'border-brand-navy bg-blue-50/60'
                            : 'border-surface-border hover:bg-neutral-light'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-text-primary">{tpl.name}</p>
                          <p className="text-[11px] text-text-muted">{tpl.description}</p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            tpl.isPro
                              ? 'bg-amber-100 text-accent-amber'
                              : 'bg-emerald-100 text-success-emerald'
                          }`}
                        >
                          {tpl.badge}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Margens da Folha A4</label>
                    <select
                      className={inputClass}
                      value={payload.marginSize}
                      onChange={(e) =>
                        updatePayload({
                          marginSize: e.target.value as 'compact' | 'normal' | 'relaxed',
                        })
                      }
                    >
                      <option value="compact">Compacta (14mm)</option>
                      <option value="normal">Padrão (20mm)</option>
                      <option value="relaxed">Ampla (24mm)</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Cor Primária do Cabeçalho</label>
                    <div className="flex items-center gap-2 pt-1.5">
                      {COLOR_PALETTES.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          title={c.name}
                          onClick={() => updatePayload({ accentColor: c.hex })}
                          className={`w-7 h-7 rounded-full border-2 transition-transform ${
                            payload.accentColor === c.hex
                              ? 'border-text-primary scale-110'
                              : 'border-white shadow'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Adaptar para a Vaga (ATS Keyword Analysis) */}
                {type !== 'proposal' && (
                  <div className="pt-4 border-t border-surface-border space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Target className="w-4 h-4 text-accent-amber" />
                        <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                          Adaptar para a Vaga (ATS)
                        </h3>
                      </div>
                    </div>
                    <textarea
                      rows={4}
                      className={inputClass}
                      value={payload.jobDescription || ''}
                      onChange={(e) => updatePayload({ jobDescription: e.target.value })}
                      placeholder="Cole aqui a descrição da vaga para analisar lacunas de palavras-chave compatíveis com ATS..."
                    />
                    <button
                      type="button"
                      disabled={aiBusyKey === 'job-adapt' || !payload.jobDescription?.trim()}
                      onClick={handleAnalyzeJob}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accent-amber text-white text-xs font-bold hover:bg-amber-700 disabled:opacity-50 transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                      {aiBusyKey === 'job-adapt'
                        ? 'Analisando requisitos...'
                        : 'Analisar Lacunas & Adaptar Resumo'}
                    </button>

                    {jobAnalysis && (
                      <div className="p-3.5 rounded-xl bg-neutral-light border border-surface-border space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-text-primary">
                            Aderência ATS Estimada:
                          </span>
                          <span className="font-mono font-bold text-brand-navy">
                            {jobAnalysis.matchPercentage}%
                          </span>
                        </div>
                        {jobAnalysis.missingKeywords.length > 0 && (
                          <div>
                            <p className="text-[11px] font-semibold text-state-danger mb-1">
                              Palavras-chave ausentes (clique para adicionar):
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {jobAnalysis.missingKeywords.map((kw) => (
                                <button
                                  key={kw}
                                  type="button"
                                  onClick={() => {
                                    if (!payload.skills.includes(kw)) {
                                      updatePayload({ skills: [...payload.skills, kw] });
                                    }
                                  }}
                                  className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-state-danger hover:bg-red-100"
                                >
                                  + {kw}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => updatePayload({ summary: jobAnalysis.suggestedSummary })}
                          className="w-full py-1.5 rounded-lg bg-brand-navy text-white font-semibold text-[11px]"
                        >
                          Aplicar Resumo Adaptado no Currículo
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ETAPA 5: RADAR GUPY / ATS */}
            {activeStep === 'ats' && (
              <AtsScannerPanel
                document={document}
                report={atsReport}
                onSwitchToClassicAts={() =>
                  onChange({
                    ...document,
                    templateId: 'classic_ats',
                    updatedAt: new Date().toISOString(),
                  })
                }
                onNavigateStep={(step) => setActiveStep(step)}
                onAddSkill={(kw) => {
                  if (!payload.skills.includes(kw)) {
                    updatePayload({ skills: [...payload.skills, kw] });
                  }
                }}
                onUpdateJobDescription={(text) => updatePayload({ jobDescription: text })}
                onAdaptSummaryWithAi={async () => {
                  if (!payload.jobDescription?.trim()) return;
                  if (!canUseAiOperation(entitlements)) {
                    onOpenPaywall();
                    return;
                  }
                  setAiBusyKey('job-adapt');
                  const result = await adaptToJobWithAi(
                    payload.summary,
                    payload.skills,
                    payload.jobDescription
                  );
                  updatePayload({ summary: result.suggestedSummary });
                  onConsumeAiQuota();
                  setAiBusyKey(null);
                  setAiToast('Resumo adaptado para os filtros da vaga!');
                  setTimeout(() => setAiToast(null), 2600);
                }}
                aiBusy={aiBusyKey === 'job-adapt'}
              />
            )}
          </div>
        </div>

        {/* Coluna de Renderização A4 (Direita) */}
        <div
          className={`lg:col-span-7 xl:col-span-7 bg-neutral-light p-4 sm:p-6 overflow-y-auto pb-24 lg:pb-10 print:block print:p-0 print:bg-white print:overflow-visible ${
            mobileMode === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          <DocumentA4Preview
            document={document}
            entitlements={entitlements}
            onChangeTemplate={(templateId) =>
              onChange({
                ...document,
                templateId,
                updatedAt: new Date().toISOString(),
              })
            }
            onOpenPaywall={onOpenPaywall}
          />
        </div>
      </div>

      {/* Alternador Unificado Mobile (Editar / Ver PDF) */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-card border-t border-surface-border px-4 py-2.5 flex items-center gap-2 shadow-lg">
        <button
          type="button"
          onClick={() => setMobileMode('edit')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            mobileMode === 'edit'
              ? 'bg-brand-navy text-white'
              : 'bg-neutral-light text-text-muted'
          }`}
        >
          <FileEdit className="w-4 h-4" />
          Editar
        </button>
        <button
          type="button"
          onClick={() => setMobileMode('preview')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            mobileMode === 'preview'
              ? 'bg-brand-navy text-white'
              : 'bg-neutral-light text-text-muted'
          }`}
        >
          <Eye className="w-4 h-4" />
          Ver PDF
        </button>
      </div>
    </div>
  );
};
