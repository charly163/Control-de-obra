"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";

type Zona = {
  id_zona: string;
  nombre: string;
};

type ZonaCard = Zona & {
  escuelasCount: number;
  obrasCount: number;
  obrasCompletadas: number;
};

export default function ZonasPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [zonas, setZonas] = useState<ZonaCard[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Debounce simple
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const onChangeQuery = (v: string) => {
    setQuery(v);
  };

  const fetchData = useCallback(async (text: string) => {
    setLoading(true);
    setError(null);
    try {
      // 1) Buscar zonas por nombre
      const zonasByNamePromise = supabase
        .from("zonas")
        .select("id_zona, nombre")
        .ilike("nombre", `%${text}%`);

      // 2) Buscar escuelas por nombre y extraer zonas asociadas
      const escuelasByNamePromise = supabase
        .from("escuelas")
        .select("id_zona")
        .ilike("nombre", `%${text}%`);

      // Cuando no hay texto, igual traemos todas las zonas
      const zonasAllPromise = text
        ? null
        : supabase.from("zonas").select("id_zona, nombre");

      const [zonasByNameRes, escuelasByNameRes, zonasAllRes] = await Promise.all([
        zonasByNamePromise,
        escuelasByNamePromise,
        zonasAllPromise as any,
      ]);

      if (zonasByNameRes.error) throw zonasByNameRes.error;
      if (escuelasByNameRes.error) throw escuelasByNameRes.error;
      if (zonasAllRes && zonasAllRes.error) throw zonasAllRes.error;

      const zonaSet = new Map<string, Zona>();
      (zonasByNameRes.data || []).forEach((z) => zonaSet.set(z.id_zona, z as Zona));

      const escuelaZonaIds = (escuelasByNameRes.data || []).map((e) => e.id_zona);
      if (escuelaZonaIds.length > 0) {
        const { data: zonasFromEscuelas, error: zfeErr } = await supabase
          .from("zonas")
          .select("id_zona, nombre")
          .in("id_zona", escuelaZonaIds);
        if (zfeErr) throw zfeErr;
        (zonasFromEscuelas || []).forEach((z) => zonaSet.set(z.id_zona, z as Zona));
      }

      if (!text && zonasAllRes?.data) {
        (zonasAllRes.data as Zona[]).forEach((z) => zonaSet.set(z.id_zona, z));
      }

      const zonasList = Array.from(zonaSet.values());

      // 3) Métricas: contar escuelas, obras totales y completadas por zona
      const results: ZonaCard[] = [];
      await Promise.all(
        zonasList.map(async (z) => {
          // escuelas count
          const escuelasCountRes = await supabase
            .from("escuelas")
            .select("id_escuela", { count: "exact", head: true })
            .eq("id_zona", z.id_zona);

          const escuelasCount = escuelasCountRes.count ?? 0;

          // obras totales y completadas (estado = 'finalizada' asumido)
          const obrasTotalRes = await supabase
            .from("obras")
            .select("id_obra", { count: "exact", head: true })
            .in(
              "id_escuela",
              (
                await supabase
                  .from("escuelas")
                  .select("id_escuela")
                  .eq("id_zona", z.id_zona)
              ).data?.map((e) => e.id_escuela) || []
            );
          const obrasCount = obrasTotalRes.count ?? 0;

          const obrasOkRes = await supabase
            .from("obras")
            .select("id_obra", { count: "exact", head: true })
            .eq("estado", "finalizada")
            .in(
              "id_escuela",
              (
                await supabase
                  .from("escuelas")
                  .select("id_escuela")
                  .eq("id_zona", z.id_zona)
              ).data?.map((e) => e.id_escuela) || []
            );
          const obrasCompletadas = obrasOkRes.count ?? 0;

          results.push({
            ...z,
            escuelasCount,
            obrasCount,
            obrasCompletadas,
          });
        })
      );

      // Orden alfabético
      results.sort((a, b) => a.nombre.localeCompare(b.nombre));
      setZonas(results);
    } catch (e: any) {
      console.error(e);
      setError(e?.message || "Error al cargar zonas");
      setZonas([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchData(query.trim());
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, fetchData]);

  const progresoPct = useMemo(
    () => (z: ZonaCard) => (z.obrasCount ? Math.round((z.obrasCompletadas / z.obrasCount) * 100) : 0),
    []
  );

  return (
    <div className="bg-white text-gray-900 px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Zonas</h1>
          <p className="mt-1 text-sm text-gray-500">Gestión y seguimiento de obras por zona geográfica</p>
        </div>
        <div className="mt-4 sm:mt-0 w-full sm:w-80">
          <input
            type="text"
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder="Buscar zona o escuela..."
            className="block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading && zonas.length === 0 && (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm animate-pulse h-44" />
          ))
        )}


        {zonas.map((z) => (
          <div key={z.id_zona} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-800 font-medium">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">📍</span>
                {z.nombre}
              </div>
              <span className="text-xs rounded-full bg-gray-100 px-2 py-1 text-gray-600">{z.escuelasCount} escuelas</span>
            </div>
            <div className="mt-4">
              <p className="text-sm text-gray-500">{z.obrasCount} obras en total</p>
              <div className="mt-2 h-2 w-full rounded bg-gray-100">
                <div className="h-2 rounded bg-indigo-600" style={{ width: `${progresoPct(z)}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
                <span>Obras: {z.obrasCount}</span>
                <span>Completadas: {z.obrasCompletadas}</span>
              </div>
              <div className="mt-4">
                <Link href={`/zonas/${z.id_zona}`} className="inline-flex w-full items-center justify-center rounded-md bg-indigo-700 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-800">
                  Ver Escuelas
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
