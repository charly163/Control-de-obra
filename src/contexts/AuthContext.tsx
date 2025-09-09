'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import type { Database } from '@/lib/database.types';

type User = Database['public']['Tables']['usuarios']['Row'] & {
  email?: string;
} | null;

type Session = {
  user: User;
  expires: string;
} | null;

type AuthContextType = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  signUp: (email: string, password: string, userData: { nombre: string; telefono?: string }) => Promise<{ error: Error | null }>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: true,
  signIn: async () => ({ error: new Error('AuthContext not initialized') }),
  signOut: async () => {},
  signUp: async () => ({ error: new Error('AuthContext not initialized') }),
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClientComponentClient<Database>();
    
    // Obtener la sesión actual al cargar
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        setUser(session?.user ?? null);
      } catch (error) {
        console.error('Error al obtener la sesión:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getSession();

    // Escuchar cambios en la autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        // Redirigir después de iniciar sesión exitosamente
        if (event === 'SIGNED_IN' && session) {
          router.push('/dashboard');
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, [router]);

  const signIn = async (email: string, password: string) => {
    try {
      const supabase = createClientComponentClient<Database>();
      
      // Validar email y contraseña
      if (!email || !password) {
        return { error: new Error('Por favor ingresa tu correo y contraseña') };
      }

      // Limpiar y validar formato de email
      const cleanEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { error: new Error('Por favor ingresa un correo electrónico válido') };
      }

      // Limpiar contraseña
      const cleanPassword = password.trim();
      if (cleanPassword.length < 6) {
        return { error: new Error('La contraseña debe tener al menos 6 caracteres') };
      }

      // Intentar iniciar sesión
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (error) {
        console.error('Error en signIn:', error);
        let errorMessage = 'Error al iniciar sesión';
        
        // Mensajes de error más descriptivos
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'Correo o contraseña incorrectos';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Por favor verifica tu correo electrónico antes de iniciar sesión';
        } else if (error.message.includes('Too many requests')) {
          errorMessage = 'Demasiados intentos. Por favor inténtalo de nuevo más tarde.';
        }
        
        return { error: new Error(errorMessage) };
      }

      // Si el inicio de sesión es exitoso, redirigir
      if (data?.user) {
        // Obtener la sesión actualizada
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        setUser(session?.user ?? null);
        
        // Redirigir al dashboard
        router.push('/dashboard');
        router.refresh();
      }

      return { error: null };
    } catch (error) {
      console.error('Excepción en signIn:', error);
      return { 
        error: error instanceof Error 
          ? error 
          : new Error('Ocurrió un error inesperado al intentar iniciar sesión') 
      };
    }
  };

  const signUp = async (email: string, password: string, userData: { nombre: string; telefono?: string }) => {
    const supabase = createClientComponentClient<Database>();
    
    try {
      // Validaciones iniciales
      if (!email || !password) {
        return { error: new Error('Por favor completa todos los campos requeridos') };
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return { error: new Error('Por favor ingresa un correo electrónico válido') };
      }

      // Validar contraseña
      if (password.length < 6) {
        return { error: new Error('La contraseña debe tener al menos 6 caracteres') };
      }

      // Validar nombre
      if (!userData.nombre || userData.nombre.trim().length < 2) {
        return { error: new Error('El nombre debe tener al menos 2 caracteres') };
      }
      
      // Limpiar datos
      const cleanEmail = email.trim().toLowerCase();
      const cleanPassword = password.trim();
      const cleanNombre = userData.nombre.trim();
      const cleanTelefono = userData.telefono?.trim() || '';
      
      // 1. Registrar el usuario en Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: cleanPassword,
        options: {
          data: {
            full_name: cleanNombre,
            phone: cleanTelefono,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (authError) {
        console.error('Error en auth.signUp:', authError);
        
        // Mensajes de error más amigables
        let errorMessage = 'Error al crear la cuenta';
        
        if (authError.message.includes('already registered')) {
          errorMessage = 'Este correo electrónico ya está registrado. ¿Quieres iniciar sesión?';
        } else if (authError.message.includes('email rate limit exceeded')) {
          errorMessage = 'Demasiados intentos. Por favor inténtalo de nuevo más tarde.';
        } else if (authError.message.includes('Password should be at least')) {
          errorMessage = 'La contraseña es demasiado corta';
        } else if (authError.message.includes('Invalid email')) {
          errorMessage = 'El correo electrónico no es válido';
        }
        
        return { error: new Error(errorMessage) };
      }
      
      // Si el registro fue exitoso pero requiere verificación
      if (authData.user && authData.user.identities && authData.user.identities.length === 0) {
        return { 
          error: new Error('Este correo electrónico ya está registrado. Por favor inicia sesión.') 
        };
      }

      // 2. Crear el perfil del usuario en la base de datos
      if (authData.user) {
        const userProfile = {
          id: authData.user.id,
          email: cleanEmail,
          nombre: cleanNombre,
          telefono: cleanTelefono || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { error: profileError } = await supabase
          .from('usuarios')
          .upsert(userProfile);

        if (profileError) {
          console.error('Error al crear perfil de usuario:', profileError);
          // No devolvemos error aquí para no interrumpir el flujo de verificación de correo
        }
      }

      // 3. Enviar correo de verificación
      if (authData.user && !authData.user.email_confirmed_at) {
        const { error: verificationError } = await supabase.auth.resend({
          type: 'signup',
          email: cleanEmail,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (verificationError) {
          console.error('Error al enviar correo de verificación:', verificationError);
          // No es crítico, el usuario puede solicitar reenvío más tarde
        }
      }

      return { error: null };
    } catch (error) {
      console.error('Error en signUp:', error);
      return { 
        error: error instanceof Error 
          ? error 
          : new Error('Ocurrió un error inesperado al crear la cuenta') 
      };
    }
  };

  const signOut = async () => {
    try {
      const supabase = createClientComponentClient<Database>();
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const value = {
    user,
    session,
    isLoading,
    signIn,
    signOut,
    signUp,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  // El contexto siempre está definido gracias al valor por defecto
  return context;
}
