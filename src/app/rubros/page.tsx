"use client";

import { useEffect, useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { Database } from "@/types/database.types";

type Rubro = Database['public']['Tables']['rubros']['Row'];

export default function RubrosPage() {
  const [rubros, setRubros] = useState<Rubro[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingRubro, setEditingRubro] = useState<Rubro | null>(null);
  const [formData, setFormData] = useState<Partial<Rubro>>({ nombre: '' });
  const supabase = createClientComponentClient<Database>();

  const loadRubros = async () => {
    try {
      const { data, error } = await supabase
        .from('rubros')
        .select('*')
        .order('nombre', { ascending: true });
      
      if (error) throw error;
      setRubros(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRubro) {
        const { error } = await supabase
          .from('rubros')
          .update(formData)
          .eq('id', editingRubro.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('rubros')
          .insert([formData]);
        if (error) throw error;
      }
      setEditingRubro(null);
      setFormData({ nombre: '' });
      await loadRubros();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Está seguro de eliminar este rubro?')) return;
    try {
      const { error } = await supabase
        .from('rubros')
        .delete()
        .eq('id', id);
      if (error) throw error;
      await loadRubros();
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadRubros();
  }, []);

  if (loading) return <div>Cargando rubros...</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Gestión de Rubros</h1>
      
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
      
      <form onSubmit={handleSubmit} className="mb-8 bg-white p-4 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">
          {editingRubro ? 'Editar Rubro' : 'Nuevo Rubro'}
        </h2>
        
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Nombre del Rubro
          </label>
          <input
            type="text"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={formData.nombre || ''}
            onChange={(e) => setFormData({...formData, nombre: e.target.value})}
            required
          />
        </div>
        
        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            {editingRubro ? 'Actualizar' : 'Guardar'}
          </button>
          
          {editingRubro && (
            <button
              type="button"
              onClick={() => {
                setEditingRubro(null);
                setFormData({ nombre: '' });
              }}
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      
      <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rubros.map((rubro) => (
              <tr key={rubro.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{rubro.nombre}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => {
                      setEditingRubro(rubro);
                      setFormData({ nombre: rubro.nombre });
                    }}
                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(rubro.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
