import { BaseProfile, CurriculoDocument } from '../types/document';
import { Entitlements } from '../types/subscription';
import { DEFAULT_BASE_PROFILE } from '../data/starterTemplates';

export const STORAGE_KEYS = {
  PROFILE: 'curriculoja:profile',
  DOCUMENTS: 'curriculoja:documents',
  ENTITLEMENTS: 'curriculoja:entitlements',
} as const;

export const DEFAULT_ENTITLEMENTS: Entitlements = {
  plan: 'free',
  isPro: false,
  proExpiresAt: null,
  aiQuotaUsed: 0,
  aiQuotaLimit: 2,
  updatedAt: new Date().toISOString(),
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const storageEngine = {
  loadProfile(): BaseProfile {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return safeParse<BaseProfile>(raw, DEFAULT_BASE_PROFILE);
  },

  saveProfile(profile: BaseProfile): void {
    const payload: BaseProfile = {
      ...profile,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(payload));
  },

  loadDocuments(): CurriculoDocument[] {
    const raw = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    const docs = safeParse<CurriculoDocument[]>(raw, []);
    return Array.isArray(docs)
      ? docs.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      : [];
  },

  saveDocuments(documents: CurriculoDocument[]): void {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents));
  },

  upsertDocument(doc: CurriculoDocument): CurriculoDocument[] {
    const docs = this.loadDocuments();
    const updatedDoc: CurriculoDocument = {
      ...doc,
      updatedAt: new Date().toISOString(),
    };
    const idx = docs.findIndex((d) => d.id === doc.id);
    if (idx >= 0) {
      docs[idx] = updatedDoc;
    } else {
      docs.unshift(updatedDoc);
    }
    this.saveDocuments(docs);
    return docs.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  },

  deleteDocument(id: string): CurriculoDocument[] {
    const docs = this.loadDocuments().filter((d) => d.id !== id);
    this.saveDocuments(docs);
    return docs;
  },

  loadEntitlements(): Entitlements {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTITLEMENTS);
    const ent = safeParse<Entitlements>(raw, DEFAULT_ENTITLEMENTS);
    if (ent.proExpiresAt && new Date(ent.proExpiresAt).getTime() < Date.now()) {
      const expired: Entitlements = {
        ...DEFAULT_ENTITLEMENTS,
        aiQuotaUsed: ent.aiQuotaUsed,
        updatedAt: new Date().toISOString(),
      };
      this.saveEntitlements(expired);
      return expired;
    }
    return ent;
  },

  saveEntitlements(entitlements: Entitlements): void {
    localStorage.setItem(
      STORAGE_KEYS.ENTITLEMENTS,
      JSON.stringify({
        ...entitlements,
        updatedAt: new Date().toISOString(),
      })
    );
  },

  exportBackupJson(): string {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: this.loadProfile(),
      documents: this.loadDocuments(),
      entitlements: this.loadEntitlements(),
    };
    return JSON.stringify(backup, null, 2);
  },

  importBackupJson(jsonString: string): {
    profile: BaseProfile;
    documents: CurriculoDocument[];
    entitlements: Entitlements;
  } {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Arquivo de backup inválido.');
    }
    const profile: BaseProfile = parsed.profile || DEFAULT_BASE_PROFILE;
    const documents: CurriculoDocument[] = Array.isArray(parsed.documents)
      ? parsed.documents
      : [];
    const entitlements: Entitlements = parsed.entitlements || DEFAULT_ENTITLEMENTS;

    this.saveProfile(profile);
    this.saveDocuments(documents);
    this.saveEntitlements(entitlements);

    return { profile, documents, entitlements };
  },

  clearAllData(): void {
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.DOCUMENTS);
    localStorage.removeItem(STORAGE_KEYS.ENTITLEMENTS);
  },
};

export function createDebouncedSaver<T>(fn: (value: T) => void, delayMs = 300) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (value: T) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn(value);
    }, delayMs);
  };
}
