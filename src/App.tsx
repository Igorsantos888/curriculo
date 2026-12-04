import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BaseProfile,
  CurriculoDocument,
  DocumentType,
  SyncStatus,
} from './types/document';
import { Entitlements, PlanTier } from './types/subscription';
import {
  createNewDocument,
  DEFAULT_BASE_PROFILE,
  generateId,
} from './data/starterTemplates';
import {
  createDebouncedSaver,
  DEFAULT_ENTITLEMENTS,
  storageEngine,
} from './engine/storageEngine';
import { activatePlan, canExportTemplate } from './engine/entitlementsEngine';
import {
  getCurrentSupabaseUser,
  isSupabaseConfigured,
  syncDocumentsWithSupabase,
  syncProfileWithSupabase,
} from './lib/supabase';
import { HomeDashboard } from './components/HomeDashboard';
import { EditorSplitView } from './components/EditorSplitView';
import { PaywallModal } from './components/PaywallModal';

export function App() {
  const [profile, setProfile] = useState<BaseProfile>(DEFAULT_BASE_PROFILE);
  const [documents, setDocuments] = useState<CurriculoDocument[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlements>(DEFAULT_ENTITLEMENTS);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [supabaseUserEmail, setSupabaseUserEmail] = useState<string | null>(null);

  // Bootstrap local-first + reconciliação opcional com Supabase
  useEffect(() => {
    const localProfile = storageEngine.loadProfile();
    const localDocs = storageEngine.loadDocuments();
    const localEnt = storageEngine.loadEntitlements();

    setProfile(localProfile);
    setDocuments(localDocs);
    setEntitlements(localEnt);

    if (isSupabaseConfigured) {
      (async () => {
        const user = await getCurrentSupabaseUser();
        if (user) {
          setSupabaseUserEmail(user.email ?? null);
          setSyncStatus('syncing');
          const syncedProfile = await syncProfileWithSupabase(localProfile);
          const syncedDocs = await syncDocumentsWithSupabase(localDocs);
          storageEngine.saveProfile(syncedProfile);
          storageEngine.saveDocuments(syncedDocs);
          setProfile(syncedProfile);
          setDocuments(syncedDocs);
          setSyncStatus('synced');
        }
      })();
    }
  }, []);

  const debouncedSaveDocument = useMemo(
    () =>
      createDebouncedSaver<CurriculoDocument>((doc) => {
        const nextDocs = storageEngine.upsertDocument(doc);
        setDocuments(nextDocs);
        if (supabaseUserEmail) {
          syncDocumentsWithSupabase(nextDocs).then(() => setSyncStatus('synced'));
        }
      }, 300),
    [supabaseUserEmail]
  );

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocId) || null,
    [documents, activeDocId]
  );

  const handleCreateDocument = useCallback(
    (type: DocumentType) => {
      const created = createNewDocument(type, profile);
      const nextDocs = storageEngine.upsertDocument(created);
      setDocuments(nextDocs);
      setActiveDocId(created.id);
    },
    [profile]
  );

  const handleDocumentChange = useCallback(
    (updated: CurriculoDocument) => {
      setDocuments((prev) =>
        prev.map((d) => (d.id === updated.id ? updated : d))
      );
      debouncedSaveDocument(updated);
    },
    [debouncedSaveDocument]
  );

  const handleDuplicateDocument = useCallback((doc: CurriculoDocument) => {
    const now = new Date().toISOString();
    const copy: CurriculoDocument = {
      ...doc,
      id: generateId(),
      title: `${doc.title} (Cópia)`,
      createdAt: now,
      updatedAt: now,
    };
    const nextDocs = storageEngine.upsertDocument(copy);
    setDocuments(nextDocs);
  }, []);

  const handleDeleteDocument = useCallback((id: string) => {
    const nextDocs = storageEngine.deleteDocument(id);
    setDocuments(nextDocs);
    setActiveDocId((curr) => (curr === id ? null : curr));
  }, []);

  const handlePrintFromHome = useCallback(
    (doc: CurriculoDocument) => {
      if (!canExportTemplate(doc.templateId, entitlements)) {
        setActiveDocId(doc.id);
        setIsPaywallOpen(true);
        return;
      }
      setActiveDocId(doc.id);
      setTimeout(() => {
        window.print();
      }, 150);
    },
    [entitlements]
  );

  const handleSaveProfile = useCallback(
    (nextProfile: BaseProfile) => {
      storageEngine.saveProfile(nextProfile);
      setProfile(nextProfile);
      if (supabaseUserEmail) {
        syncProfileWithSupabase(nextProfile).then(() => setSyncStatus('synced'));
      }
    },
    [supabaseUserEmail]
  );

  const handleConsumeAiQuota = useCallback(() => {
    setEntitlements((prev) => {
      if (prev.isPro) return prev;
      const next: Entitlements = {
        ...prev,
        aiQuotaUsed: prev.aiQuotaUsed + 1,
        updatedAt: new Date().toISOString(),
      };
      storageEngine.saveEntitlements(next);
      return next;
    });
  }, []);

  const handleUpgradeSuccess = useCallback((plan: Exclude<PlanTier, 'free'>) => {
    setEntitlements((prev) => {
      const next = activatePlan(prev, plan);
      storageEngine.saveEntitlements(next);
      return next;
    });
  }, []);

  const handleExportBackup = useCallback(() => {
    const json = storageEngine.exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `curriculoja-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImportBackup = useCallback((jsonText: string) => {
    try {
      const imported = storageEngine.importBackupJson(jsonText);
      setProfile(imported.profile);
      setDocuments(imported.documents);
      setEntitlements(imported.entitlements);
    } catch {
      alert('Não foi possível importar o arquivo de backup. Verifique se o JSON é válido.');
    }
  }, []);

  const handleClearAllData = useCallback(() => {
    storageEngine.clearAllData();
    setProfile(DEFAULT_BASE_PROFILE);
    setDocuments([]);
    setEntitlements(DEFAULT_ENTITLEMENTS);
    setActiveDocId(null);
  }, []);

  return (
    <>
      {activeDoc ? (
        <EditorSplitView
          document={activeDoc}
          baseProfile={profile}
          entitlements={entitlements}
          onChange={handleDocumentChange}
          onBackHome={() => setActiveDocId(null)}
          onConsumeAiQuota={handleConsumeAiQuota}
          onOpenPaywall={() => setIsPaywallOpen(true)}
        />
      ) : (
        <HomeDashboard
          documents={documents}
          baseProfile={profile}
          entitlements={entitlements}
          syncStatus={syncStatus}
          supabaseUserEmail={supabaseUserEmail}
          onCreateDocument={handleCreateDocument}
          onEditDocument={(doc) => setActiveDocId(doc.id)}
          onDuplicateDocument={handleDuplicateDocument}
          onPrintDocument={handlePrintFromHome}
          onDeleteDocument={handleDeleteDocument}
          onSaveProfile={handleSaveProfile}
          onOpenPaywall={() => setIsPaywallOpen(true)}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onClearAllData={handleClearAllData}
        />
      )}

      <PaywallModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
        onUpgradeSuccess={handleUpgradeSuccess}
      />
    </>
  );
}

export default App;
