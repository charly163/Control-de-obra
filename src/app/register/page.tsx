"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function RegisterPage() {
  const { signUp, isLoading } = useAuth();
  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    const { error } = await signUp(email, password, { nombre, telefono });
    setSubmitting(false);

    if (error) {
      setError(error.message);
      return;
    }

    // Dependiendo de la configuración de Supabase, puede requerir verificación por email
    setInfo('Registro exitoso. Revisa tu email para verificar la cuenta.');
    // Podemos redirigir al login tras unos segundos
    setTimeout(() => router.push('/login'), 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden shadow-lg bg-white">
        {/* Panel lateral */}
        <div className="hidden md:flex flex-col justify-between p-8 bg-gradient-to-br from-indigo-600 to-blue-600 text-white">
          <div>
            <h1 className="text-2xl font-bold">Crear cuenta</h1>
            <p className="mt-2 text-indigo-100">Empieza a gestionar tus obras en minutos.</p>
          </div>
          <div className="text-sm text-indigo-100/80">
            © {new Date().getFullYear()} Control de Obras
          </div>
        </div>

        {/* Formulario */}
        <div className="p-6 md:p-10">
          <Card className="border-0 shadow-none">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="text-2xl text-gray-900">Registro</CardTitle>
              <CardDescription className="text-gray-500">Completa tus datos para crear la cuenta</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <form onSubmit={onSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                  <Input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Juan Pérez"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono (opcional)</label>
                  <Input
                    type="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="11 1234-5678"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nombre@empresa.com"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar contraseña</label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}
                {info && <p className="text-sm text-green-600">{info}</p>}

                <Button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                  disabled={submitting || isLoading}
                >
                  {submitting ? 'Creando cuenta...' : 'Crear cuenta'}
                </Button>
                <p className="text-sm text-gray-600 text-center">
                  ¿Ya tienes cuenta?
                  <a href="/login" className="ml-1 font-medium text-indigo-600 hover:text-indigo-700">
                    Iniciar sesión
                  </a>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
