'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function TestSupabase() {
  const [connectionStatus, setConnectionStatus] = useState('Probando conexión...');
  const [tables, setTables] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function testConnection() {
      const supabase = createClient();
      
      try {
        // Test connection by fetching tables
        const { data, error } = await supabase
          .from('pg_tables')
          .select('tablename')
          .eq('schemaname', 'public');

        if (error) {
          setError(`Error al conectar con Supabase: ${error.message}`);
          setConnectionStatus('Error de conexión');
          return;
        }

        if (data) {
          setConnectionStatus('¡Conexión exitosa con Supabase!');
          setTables(data.map((item: any) => item.tablename));
        }
      } catch (err) {
        setError(`Error inesperado: ${err instanceof Error ? err.message : String(err)}`);
        setConnectionStatus('Error de conexión');
      }
    }

    testConnection();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">Prueba de conexión con Supabase</h1>
        
        <div className="mb-6 p-4 rounded bg-blue-50 border border-blue-200">
          <p className="font-medium">Estado de la conexión:</p>
          <p className="text-lg font-semibold">{connectionStatus}</p>
          
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
              <p className="font-medium">Error:</p>
              <p>{error}</p>
            </div>
          )}
        </div>

        {tables.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-3">Tablas en la base de datos:</h2>
            <ul className="list-disc pl-5 space-y-1">
              {tables.map((table) => (
                <li key={table} className="font-mono">{table}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded">
          <p className="font-medium">Variables de entorno:</p>
          <div className="mt-2 font-mono text-sm bg-gray-800 text-green-400 p-3 rounded overflow-x-auto">
            <p>NEXT_PUBLIC_SUPABASE_URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Definida' : '❌ No definida'}</p>
            <p>NEXT_PUBLIC_SUPABASE_ANON_KEY: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Definida' : '❌ No definida'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
