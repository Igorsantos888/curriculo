import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { BaseProfile, CurriculoDocument } from '../types/document';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('seu-projeto.supabase.co') &&
    !supabaseAnonKey.includes('sua_chave')
);

let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!supabaseClient) {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabaseClient;
}

export async function getCurrentSupabaseUser(): Promise<User | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data } = await client.auth.getUser();
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function signInWithMagicLink(email: string): Promise<{ ok: boolean; message: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      message: 'Supabase não configurado no .env. O app continua 100% funcional offline.',
    };
  }
  try {
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    return {
      ok: true,
      message: 'Link mágico enviado! Verifique sua caixa de entrada para sincronizar.',
    };
  } catch {
    return { ok: false, message: 'Falha de conexão com o Supabase.' };
  }
}

export async function signOutSupabase(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.auth.signOut();
  } catch {
    // silencia erros de rede em modo offline
  }
}

export async function syncProfileWithSupabase(
  localProfile: BaseProfile
): Promise<BaseProfile> {
  const client = getSupabaseClient();
  if (!client) return localProfile;
  try {
    const { data: userData } = await client.auth.getUser();
    const user = userData.user;
    if (!user) return localProfile;

    const { data: remote } = await client
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    const localTime = new Date(localProfile.updatedAt || 0).getTime();
    const remoteTime = remote?.updated_at ? new Date(remote.updated_at).getTime() : 0;

    if (remote && remoteTime > localTime) {
      return {
        fullName: remote.full_name || '',
        targetRole: remote.target_role || '',
        email: remote.email || '',
        phone: remote.phone || '',
        city: remote.city || '',
        linkedin: remote.linkedin || '',
        summary: remote.summary || '',
        experiences: Array.isArray(remote.experiences) ? remote.experiences : [],
        education: localProfile.education || [],
        skills: localProfile.skills || [],
        updatedAt: remote.updated_at,
      };
    }

    await client.from('profiles').upsert({
      id: user.id,
      full_name: localProfile.fullName,
      target_role: localProfile.targetRole,
      email: localProfile.email,
      phone: localProfile.phone,
      city: localProfile.city,
      linkedin: localProfile.linkedin,
      summary: localProfile.summary,
      experiences: localProfile.experiences,
      updated_at: localProfile.updatedAt || new Date().toISOString(),
    });

    return localProfile;
  } catch {
    return localProfile;
  }
}

export async function syncDocumentsWithSupabase(
  localDocs: CurriculoDocument[]
): Promise<CurriculoDocument[]> {
  const client = getSupabaseClient();
  if (!client) return localDocs;
  try {
    const { data: userData } = await client.auth.getUser();
    const user = userData.user;
    if (!user) return localDocs;

    const { data: remoteRows } = await client
      .from('documents')
      .select('*')
      .eq('user_id', user.id);

    const mergedMap = new Map<string, CurriculoDocument>();
    for (const doc of localDocs) {
      mergedMap.set(doc.id, doc);
    }

    if (Array.isArray(remoteRows)) {
      for (const row of remoteRows) {
        const existing = mergedMap.get(row.id);
        const remoteUpdated = new Date(row.updated_at).getTime();
        const localUpdated = existing ? new Date(existing.updatedAt).getTime() : 0;
        if (!existing || remoteUpdated > localUpdated) {
          mergedMap.set(row.id, {
            id: row.id,
            title: row.title,
            type: row.type,
            templateId: row.template_id,
            payload: row.payload,
            isPro: Boolean(row.is_pro),
            createdAt: row.updated_at,
            updatedAt: row.updated_at,
          });
        }
      }
    }

    const merged = Array.from(mergedMap.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    if (merged.length > 0) {
      await client.from('documents').upsert(
        merged.map((d) => ({
          id: d.id,
          user_id: user.id,
          title: d.title,
          type: d.type,
          template_id: d.templateId,
          payload: d.payload,
          is_pro: d.isPro,
          updated_at: d.updatedAt,
        }))
      );
    }

    return merged;
  } catch {
    return localDocs;
  }
}
