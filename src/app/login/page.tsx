"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const { signIn, isLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validación de campos vacíos
    if (!email.trim() || !password.trim()) {
      setError('Por favor ingresa tu correo y contraseña');
      return;
    }
    
    // Validación de formato de email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Por favor ingresa un correo electrónico válido');
      return;
    }
    
    // Validación de longitud mínima de contraseña
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    
    setSubmitting(true);
    
    try {
      console.log('Intentando iniciar sesión con:', email);
      const supabase = createClient();
      
      // Primero probamos una consulta simple para verificar la conexión
      const { data: testData, error: testError } = await supabase
        .from('usuarios')
        .select('*')
        .limit(1);
      
      if (testError) {
        console.error('Error de conexión con Supabase:', testError);
        setError('No se pudo conectar con el servidor. Por favor verifica tu conexión a internet.');
        return;
      }
      
      console.log('Conexión con Supabase exitosa, intentando autenticación...');
      
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password.trim(),
      });
      
      if (error) {
        console.error('Error de autenticación:', error);
        let errorMessage = 'Error al iniciar sesión';
        
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'Correo o contraseña incorrectos';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Por favor verifica tu correo electrónico antes de iniciar sesión';
        } else if (error.message.includes('Too many requests')) {
          errorMessage = 'Demasiados intentos. Por favor inténtalo de nuevo más tarde.';
        } else if (error.message.includes('fetch')) {
          errorMessage = 'Error de conexión. Por favor verifica tu conexión a internet.';
        }
        
        setError(errorMessage);
      } else {
        console.log('Inicio de sesión exitoso, redirigiendo...');
        // Forzar recarga completa para asegurar que todos los datos se actualicen
        window.location.href = '/dashboard';
      }
    } catch (error) {
      console.error('Error en onSubmit:', error);
      setError('Ocurrió un error inesperado al intentar iniciar sesión');
    } finally {
      setSubmitting(false);
    }
  };
  
  // Manejar cambio de inputs
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setEmail(e.target.value);
  };
  
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setPassword(e.target.value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden shadow-lg bg-white">
        {/* Panel lateral */}
        <div className="hidden md:flex flex-col justify-between p-8 bg-gradient-to-br from-indigo-600 to-blue-600 text-white">
          <div>
            <h1 className="text-2xl font-bold">Control de Obras</h1>
            <p className="mt-2 text-indigo-100">Gestiona obras, etapas y tareas en un solo lugar.</p>
          </div>
          <div className="text-sm text-indigo-100/80">
            © {new Date().getFullYear()} Control de Obras
          </div>
        </div>

        {/* Formulario */}
        <div className="p-6 md:p-10">
          <Card className="border-0 shadow-none">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="text-2xl text-gray-900">Iniciar sesión</CardTitle>
              <CardDescription className="text-gray-500">Accede a tu cuenta para continuar</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <form onSubmit={onSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={handleEmailChange}
                    placeholder="nombre@empresa.com"
                    required
                    className={`${error ? 'border-red-500' : ''}`}
                    disabled={submitting || isLoading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                  <div className="relative">
                    <Input
                      type="password"
                      value={password}
                      onChange={handlePasswordChange}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      className={`${error ? 'border-red-500' : ''} pr-10`}
                      disabled={submitting || isLoading}
                    />
                    {password.length > 0 && password.length < 6 && (
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-red-500">
                        Mín. 6 caracteres
                      </span>
                    )}
                  </div>
                </div>
                {error && (
                  <p className="text-sm text-red-600">{error}</p>
                )}
                <Button
                  type="submit"
                  className={`w-full bg-indigo-600 hover:bg-indigo-700 text-white transition-colors ${submitting || isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                  disabled={submitting || isLoading}
                >
                  {submitting ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Ingresando...</span>
                    </div>
                  ) : (
                    'Ingresar'
                  )}
                </Button>
              </form>
              <div className="pt-3 relative z-10 pointer-events-auto">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => router.push('/register')}
                >
                  Crear cuenta
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
