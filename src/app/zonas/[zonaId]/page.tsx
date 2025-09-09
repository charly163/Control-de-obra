"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

type Escuela = {
  id_escuela: string;
  nombre: string;
  direccion: string | null;
};

type Zona = { id_zona: string; nombre: string };

type EscuelaCard = Escuela & {
  obrasCount: number;
  obrasCompletadas: number;
};

export default function ZonaEscuelasPage() {
  const params = useParams<{ zonaId: string }>();
  const zonaId = params?.zonaId as string;
  const [zona, setZona] = useState<Zona | null>(null);
  const [escuelas, setEscuelas] = useState<EscuelaCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [{ data: zData, error: zErr }, { data: eData, error: eErr }] = await Promise.all([
          supabase.from("zonas").select("id_zona, nombre").eq("id_zona", zonaId).maybeSingle(),
          supabase.from("escuelas").select("id_escuela, nombre, direccion").eq("id_zona", zonaId).order("nombre", { ascending: true }),
        ]);
        if (zErr) throw zErr;
        if (eErr) throw eErr;
        setZona(zData as Zona | null);

        const baseEscuelas = (eData as Escuela[]) || [];

        // Métricas por escuela: total de obras y completadas
        const withMetrics: EscuelaCard[] = [];
        await Promise.all(
          baseEscuelas.map(async (es) => {
            const { data: obrasIdsData } = await supabase
              .from("obras")
              .select("id_obra, estado")
              .eq("id_escuela", es.id_escuela);

            const obrasCount = obrasIdsData?.length ?? 0;
            const obrasCompletadas = (obrasIdsData || []).filter((o) => o.estado === "finalizada").length;

            withMetrics.push({ ...es, obrasCount, obrasCompletadas });
          })
        );

        // Orden por nombre
        withMetrics.sort((a, b) => a.nombre.localeCompare(b.nombre));
        setEscuelas(withMetrics);
      } catch (e: any) {
        setError(e?.message || "Error al cargar escuelas");
      } finally {
        setLoading(false);
      }
    };
    if (zonaId) load();
  }, [zonaId]);

  const filtered = useMemo(() => {
    const t = query.trim().toLowerCase();
    if (!t) return escuelas;
    return escuelas.filter((e) => e.nombre.toLowerCase().includes(t) || (e.direccion || "").toLowerCase().includes(t));
  }, [query, escuelas]);

  const progresoPct = useMemo(() => (e: EscuelaCard) => (e.obrasCount ? Math.round((e.obrasCompletadas / e.obrasCount) * 100) : 0), []);

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">📍</span>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">{zona ? `Zona ${zona.nombre}` : "Escuelas"}</h1>
            <p className="mt-1 text-xs sm:text-sm text-gray-500">{escuelas.length} escuelas en esta zona</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex-1 sm:flex-none sm:w-80">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar escuelas..."
              className="block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
            />
          </div>
          <Link
            href="/zonas"
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <span>←</span>
            <span>Volver</span>
          </Link>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {/* Content */}
      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm animate-pulse h-44" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-6 text-sm text-gray-500">No hay escuelas que coincidan con la búsqueda.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((e) => (
            <div key={e.id_escuela} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="text-gray-800">
                  <div className="flex items-center gap-2 font-medium">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">🏫</span>
                    <span>{e.nombre}</span>
                  </div>
                  {e.direccion && <p className="mt-1 text-xs text-gray-500">{e.direccion}</p>}
                </div>
                <span className="text-xs rounded-full bg-gray-100 px-2 py-1 text-gray-600">{e.obrasCount} obras</span>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Progreso General</span>
                  <span>{progresoPct(e)}%</span>
                </div>
                <div className="mt-1 h-2 w-full rounded bg-gray-100">
                  <div className="h-2 rounded bg-indigo-600" style={{ width: `${progresoPct(e)}%` }} />
                </div>
                <div className="mt-3 grid grid-cols-2 text-sm text-gray-600">
                  <div>
                    <p>Total</p>
                    <p className="text-gray-900 font-medium">{e.obrasCount}</p>
                  </div>
                  <div className="text-right">
                    <p>Completadas</p>
                    <p className="text-gray-900 font-medium">{e.obrasCompletadas}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    href={`/escuelas/${e.id_escuela}`}
                    className="inline-flex w-full items-center justify-center rounded-md bg-indigo-700 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
                  >
                    Ver Detalle
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
