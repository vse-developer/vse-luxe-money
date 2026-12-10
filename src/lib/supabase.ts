import {createClient, type SupabaseClient} from '@supabase/supabase-js';
import type {AppSettings, Budget, Category, Transaction} from '../types/finance';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    supabaseAnonKey.length > 10,
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface CloudSnapshot {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  settings: AppSettings | null;
}

export async function pushSnapshotToSupabase(userId: string, data: CloudSnapshot): Promise<void> {
  if (!supabase) return;
  const {error} = await supabase.from('vse_luxe_vault').upsert(
    {
      user_id: userId,
      transactions: data.transactions,
      categories: data.categories,
      budgets: data.budgets,
      settings: data.settings,
      updated_at: new Date().toISOString(),
    },
    {onConflict: 'user_id'},
  );
  if (error) {
    throw error;
  }
}

export async function pullSnapshotFromSupabase(userId: string): Promise<CloudSnapshot | null> {
  if (!supabase) return null;
  const {data, error} = await supabase
    .from('vse_luxe_vault')
    .select('transactions, categories, budgets, settings')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) return null;
  return {
    transactions: Array.isArray(data.transactions) ? data.transactions : [],
    categories: Array.isArray(data.categories) ? data.categories : [],
    budgets: Array.isArray(data.budgets) ? data.budgets : [],
    settings: data.settings ?? null,
  };
}
