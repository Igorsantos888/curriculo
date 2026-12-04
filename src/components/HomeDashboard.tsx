import React, { useRef, useState } from 'react';
import {
  Cloud,
  Copy,
  Crown,
  Download,
  FileSignature,
  FileSpreadsheet,
  FileText,
  HardDrive,
  Plus,
  Printer,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  BaseProfile,
  CurriculoDocument,
  DocumentType,
  SyncStatus,
} from '../types/document';
import { Entitlements } from '../types/subscription';
import { generateId } from '../data/starterTemplates';
import { isSupabaseConfigured, signInWithMagicLink, signOutSupabase } from '../lib/supabase';

interface HomeDashboardProps {
  documents: CurriculoDocument[];
  baseProfile: BaseProfile;
  entitlements: Entitlements;
  syncStatus: SyncStatus;
  supabaseUserEmail: string | null;
  onCreateDocument: (type: DocumentType) => void;
  onEditDocument: (doc: CurriculoDocument) => void;
  onDuplicateDocument: (doc: CurriculoDocument) => void;
  onPrintDocument: (doc: CurriculoDocument) => void;
  onDeleteDocument: (id: string) => void;
  onSaveProfile: (profile: BaseProfile) => void;
  onOpenPaywall: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
  onClearAllData: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  documents,
  baseProfile,
  entitlements,
  syncStatus,
  supabaseUserEmail,
  onCreateDocument,
  onEditDocument,
  onDuplicateDocument,
  onPrintDocument,
  onDeleteDocument,
  onSaveProfile,
  onOpenPaywall,
  onExportBackup,
  onImportBackup,
  onClearAllData,
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileDraft, setProfileDraft] = useState<BaseProfile>(baseProfile);
  const [isCloudOpen, setIsCloudOpen] = useState(false);
  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudMsg, setCloudMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openProfileModal = () => {
    setProfileDraft(baseProfile);
    setIsProfileOpen(true);
  };

  const handleSaveProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ ...profileDraft, updatedAt: new Date().toISOString() });
    setIsProfileOpen(false);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudEmail.trim()) return;
    const res = await signInWithMagicLink(cloudEmail.trim());
    setCloudMsg(res.message);
  };

  const typeBadge = (type: DocumentType) => {
    if (type === 'proposal') {
      return { label: 'Proposta', cls: 'bg-amber-100 text-accent-amber' };
    }
    if (type === 'cover_letter') {
      return { label: 'Carta', cls: 'bg-emerald-100 text-success-emerald' };
    }
    return { label: 'Currículo', cls: 'bg-blue-100 text-brand-navy' };
  };

  const inputClass =
    'w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-sm text-text-primary focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy/15';

  return (
    <div className="min-h-screen bg-neutral-light text-text-primary flex flex-col">
      {/* Barra de Navegação Superior */}
      <nav className="no-print sticky top-0 z-30 bg-surface-card/95 backdrop-blur border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-navy text-white flex items-center justify-center font-bold text-base shadow-sm">
              CJ
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-text-primary">
                CurrículoJá
              </span>
              <div className="flex items-center gap-1.5 text-[11px] font-medium">
                {syncStatus === 'synced' ? (
                  <span className="inline-flex items-center gap-1 text-success-emerald">
                    <Cloud className="w-3 h-3" />
                    Sincronizado via Supabase
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-success-emerald">
                    <HardDrive className="w-3 h-3" />
                    Salvo localmente
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => setIsCloudOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-surface-border text-xs font-semibold text-text-muted hover:text-text-primary hover:bg-neutral-light"
              >
                <Cloud className="w-3.5 h-3.5" />
                {supabaseUserEmail ? 'Nuvem Ativa' : 'Sincronizar'}
              </button>
            )}

            <button
              type="button"
              onClick={openProfileModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-surface-border bg-white text-xs font-semibold text-text-primary hover:bg-neutral-light transition-colors"
            >
              <User className="w-3.5 h-3.5 text-brand-navy" />
              <span className="hidden sm:inline">Meu Perfil Base</span>
              <span className="sm:hidden">Perfil</span>
            </button>

            <button
              type="button"
              onClick={onOpenPaywall}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                entitlements.isPro
                  ? 'bg-emerald-100 text-success-emerald border border-emerald-200'
                  : 'bg-amber-100 text-accent-amber border border-amber-200 hover:bg-amber-200/70'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              {entitlements.isPro ? 'Plano Pro' : 'Gratuito • Virar Pro'}
            </button>
          </div>
        </div>
      </nav>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Hero Executivo + Gatilhos de Criação Imediata */}
        <section className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-brand-navy text-xs font-semibold border border-blue-200">
              100% Offline-First • Sem cadastro obrigatório
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
              Crie seu currículo, carta ou proposta em 2 minutos.
            </h1>
            <p className="text-sm text-text-muted leading-relaxed">
              Edição guiada à esquerda, folha A4 em tempo real à direita, exportação limpa em PDF e texto pronto para WhatsApp, e-mail e LinkedIn.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onCreateDocument('resume')}
              className="group text-left p-5 rounded-2xl bg-surface-card border border-surface-border hover:border-brand-navy shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-brand-navy flex items-center justify-center group-hover:bg-brand-navy group-hover:text-white transition-colors">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-success-emerald">
                  ATS Gratuito
                </span>
              </div>
              <div>
                <h2 className="font-bold text-base text-text-primary flex items-center gap-1.5">
                  Novo Currículo (2 min)
                </h2>
                <p className="text-xs text-text-muted mt-1">
                  Esqueleto profissional pronto para Gupy, Workday e recrutadores.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-navy">
                <Plus className="w-3.5 h-3.5" />
                Começar agora
              </span>
            </button>

            <button
              type="button"
              onClick={() => onCreateDocument('cover_letter')}
              className="group text-left p-5 rounded-2xl bg-surface-card border border-surface-border hover:border-success-emerald shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-success-emerald flex items-center justify-center group-hover:bg-success-emerald group-hover:text-white transition-colors">
                  <FileSignature className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-brand-navy">
                  Persuasiva
                </span>
              </div>
              <div>
                <h2 className="font-bold text-base text-text-primary">
                  Carta de Apresentação
                </h2>
                <p className="text-xs text-text-muted mt-1">
                  Interface adaptada para redação direta e convincente ao recrutador.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-success-emerald">
                <Plus className="w-3.5 h-3.5" />
                Redigir carta
              </span>
            </button>

            <button
              type="button"
              onClick={() => onCreateDocument('proposal')}
              className="group text-left p-5 rounded-2xl bg-surface-card border border-surface-border hover:border-accent-amber shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-accent-amber flex items-center justify-center group-hover:bg-accent-amber group-hover:text-white transition-colors">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-accent-amber">
                  Cálculo Automático
                </span>
              </div>
              <div>
                <h2 className="font-bold text-base text-text-primary">
                  Proposta Comercial / Orçamento
                </h2>
                <p className="text-xs text-text-muted mt-1">
                  Tabela de itens com subtotal, descontos, prazos e chave Pix.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-accent-amber">
                <Plus className="w-3.5 h-3.5" />
                Montar orçamento
              </span>
            </button>
          </div>
        </section>

        {/* Painel de Documentos Recentes */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-text-primary">Documentos Recentes</h2>
              <p className="text-xs text-text-muted">
                Salvos automaticamente no seu navegador. Exporte um backup portátil a qualquer momento.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileImport}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-surface-border bg-white text-xs font-semibold text-text-muted hover:text-text-primary"
              >
                <Upload className="w-3.5 h-3.5" />
                Importar .json
              </button>
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-surface-border bg-white text-xs font-semibold text-text-muted hover:text-text-primary"
              >
                <Download className="w-3.5 h-3.5" />
                Backup .json
              </button>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Deseja apagar todos os documentos, perfil base e dados salvos neste navegador?'
                    )
                  ) {
                    onClearAllData();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-white text-xs font-semibold text-state-danger hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpar tudo
              </button>
            </div>
          </div>

          {documents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-surface-border bg-surface-card p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-text-primary">
                Nenhum documento criado ainda
              </p>
              <p className="text-xs text-text-muted">
                Escolha uma das opções acima para abrir o estúdio de edição A4.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => {
                const badge = typeBadge(doc.type);
                return (
                  <div
                    key={doc.id}
                    className="rounded-2xl bg-surface-card border border-surface-border p-4 flex flex-col justify-between gap-4 shadow-sm hover:shadow transition-shadow"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-[11px] font-mono text-text-muted">
                          {new Date(doc.updatedAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-text-primary truncate">
                        {doc.title}
                      </h3>
                      <p className="text-xs text-text-muted truncate">
                        {doc.payload.fullName || 'Sem nome'} • {doc.payload.targetRole || 'Sem cargo'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-surface-border">
                      <button
                        type="button"
                        onClick={() => onEditDocument(doc)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-brand-navy text-white text-xs font-semibold hover:bg-blue-900 transition-colors"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateDocument(doc)}
                        title="Duplicar"
                        className="p-1.5 rounded-lg border border-surface-border text-text-muted hover:text-text-primary hover:bg-neutral-light"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrintDocument(doc)}
                        title="Baixar PDF"
                        className="p-1.5 rounded-lg border border-surface-border text-text-muted hover:text-brand-navy hover:bg-blue-50"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDocument(doc.id)}
                        title="Excluir"
                        className="p-1.5 rounded-lg border border-surface-border text-text-muted hover:text-state-danger hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Modal: Meu Perfil Base */}
      {isProfileOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProfileSubmit}
            className="w-full max-w-2xl bg-surface-card border border-surface-border rounded-2xl shadow-2xl overflow-hidden my-8"
          >
            <div className="px-6 py-4 border-b border-surface-border flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base text-text-primary">Meu Perfil Base</h2>
                <p className="text-xs text-text-muted">
                  Dados mestres para autopreenchimento em 1 clique em qualquer documento.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="p-1.5 rounded-lg text-text-muted hover:bg-neutral-light"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-1">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={profileDraft.fullName}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, fullName: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-1">
                    Cargo-Alvo
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={profileDraft.targetRole}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, targetRole: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-1">
                    E-mail
                  </label>
                  <input
                    type="email"
                    className={inputClass}
                    value={profileDraft.email}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, email: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-1">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={profileDraft.phone}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, phone: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-1">
                    Cidade / UF
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={profileDraft.city}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, city: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-1">
                    LinkedIn
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={profileDraft.linkedin}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, linkedin: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">
                  Bio / Resumo Profissional
                </label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={profileDraft.summary}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, summary: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-surface-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text-primary">
                    Histórico de Cargos ({profileDraft.experiences.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setProfileDraft({
                        ...profileDraft,
                        experiences: [
                          ...profileDraft.experiences,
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-navy hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar cargo
                  </button>
                </div>
                {profileDraft.experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-3 rounded-xl border border-surface-border bg-neutral-light/50 space-y-2"
                  >
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Cargo"
                        className={inputClass}
                        value={exp.role}
                        onChange={(e) => {
                          const next = [...profileDraft.experiences];
                          next[idx] = { ...exp, role: e.target.value };
                          setProfileDraft({ ...profileDraft, experiences: next });
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Empresa"
                        className={inputClass}
                        value={exp.company}
                        onChange={(e) => {
                          const next = [...profileDraft.experiences];
                          next[idx] = { ...exp, company: e.target.value };
                          setProfileDraft({ ...profileDraft, experiences: next });
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Período"
                        className={inputClass}
                        value={exp.period}
                        onChange={(e) => {
                          const next = [...profileDraft.experiences];
                          next[idx] = { ...exp, period: e.target.value };
                          setProfileDraft({ ...profileDraft, experiences: next });
                        }}
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Realizações..."
                      className={inputClass}
                      value={exp.achievements}
                      onChange={(e) => {
                        const next = [...profileDraft.experiences];
                        next[idx] = { ...exp, achievements: e.target.value };
                        setProfileDraft({ ...profileDraft, experiences: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-surface-border flex justify-end gap-2 bg-neutral-light/40">
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="px-4 py-2 rounded-xl border border-surface-border text-xs font-semibold text-text-muted"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-blue-900"
              >
                Salvar Perfil Base
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Sincronização Opcional Supabase */}
      {isCloudOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-surface-card border border-surface-border rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-text-primary">
                Sincronização via Supabase
              </h3>
              <button
                type="button"
                onClick={() => setIsCloudOpen(false)}
                className="p-1 rounded-lg text-text-muted hover:bg-neutral-light"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {supabaseUserEmail ? (
              <div className="space-y-3 text-xs">
                <p className="text-text-muted">
                  Conectado como <strong className="text-text-primary">{supabaseUserEmail}</strong>.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    await signOutSupabase();
                    setIsCloudOpen(false);
                  }}
                  className="w-full py-2 rounded-xl border border-state-danger text-state-danger font-semibold"
                >
                  Desconectar
                </button>
              </div>
            ) : (
              <form onSubmit={handleMagicLink} className="space-y-3">
                <p className="text-xs text-text-muted">
                  Entre com seu e-mail para receber um link mágico e sincronizar seus documentos entre dispositivos.
                </p>
                <input
                  type="email"
                  required
                  placeholder="seu@email.com"
                  className={inputClass}
                  value={cloudEmail}
                  onChange={(e) => setCloudEmail(e.target.value)}
                />
                {cloudMsg && <p className="text-xs text-brand-navy font-medium">{cloudMsg}</p>}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-brand-navy text-white text-xs font-bold"
                >
                  Enviar Link Mágico
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
