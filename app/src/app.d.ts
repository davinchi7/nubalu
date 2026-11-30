import type { SupabaseClient, User } from '@supabase/supabase-js';

declare global {
	namespace App {
		interface Locals {
			/** null en modo demostración (sin Supabase configurado). */
			supabase: SupabaseClient | null;
			/** Usuario con sesión verificada contra el servidor de Auth. */
			usuario: User | null;
		}
	}
}

export {};
