import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/lib/database.types';

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  throw new Error('NEXT_PUBLIC_SUPABASE_URL is not defined');
}

if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is not defined');
}

export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  
  console.log('Creating Supabase client with URL:', supabaseUrl);
  
  return createBrowserClient<Database>(
    supabaseUrl,
    supabaseKey,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      },
      global: {
        headers: {
          'Content-Type': 'application/json',
        }
      }
    }
  );
};

// For backward compatibility
export const supabase = createClient();

// Test connection on client side
if (typeof window !== 'undefined') {
  console.log('Testing Supabase connection...');
  supabase.auth.getSession()
    .then(({ data: { session } }) => {
      console.log('Supabase connection test result:', session ? 'Authenticated' : 'Not authenticated');
    })
    .catch((error) => {
      console.error('Supabase connection test failed:', error);
    });
}
