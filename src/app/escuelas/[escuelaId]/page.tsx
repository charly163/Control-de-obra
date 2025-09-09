"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { RUBROS } from "@/constants/rubros";

type Escuela = {
  id_escuela: string;
  nombre: string;
  direccion: string | null;
  id_zona: string;
};

type Zona = { id_zona: string; nombre: string };

type Obra = {
  id_obra: string;
  estado: string;
  nombre?: string | null;
  fecha_inicio_prevista?: string | null;
  fecha_fin_prevista?: string | null;
  fecha_inicio_real?: string | null;
  fecha_fin_real?: string | null;
};

type Stats = {
  totalObras: number;
  obrasActivas: number;
  obrasCompletadas: number;
  totalTareas: number;
};

export default function EscuelaDetallePage() {
  const params = useParams<{ escuelaId: string }>();
  const escuelaId = params?.escuelaId as string;

  const [escuela, setEscuela] = useState<Escuela | null>(null);
  const [zona, setZona] = useState<Zona | null>(null);
  const [obras, setObras] = useState<Obra[]>([]);
  const [stats, setStats] = useState<Stats>({ totalObras: 0, obrasActivas: 0, obrasCompletadas: 0, totalTareas: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"obras" | "progreso">("obras");
  const [openNewObra, setOpenNewObra] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [estadoOptions, setEstadoOptions] = useState<string[]>([]);
  const [loadingEstados, setLoadingEstados] = useState(false);

  // Filtros y orden
  const [estadoFilter, setEstadoFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"nombre" | "fecha_inicio_prevista">("nombre");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Edición
  const [openEditObra, setOpenEditObra] = useState(false);
  const [editObra, setEditObra] = useState<Obra | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editEstado, setEditEstado] = useState("planificada");
  const [editInicioPrev, setEditInicioPrev] = useState<string>("");
  const [editFinPrev, setEditFinPrev] = useState<string>("");
  const [editInicioReal, setEditInicioReal] = useState<string>("");
  const [editFinReal, setEditFinReal] = useState<string>("");
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Eliminación
  const [openDeleteObra, setOpenDeleteObra] = useState(false);
  const [deleteObra, setDeleteObra] = useState<Obra | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Form estado
  const [formNombre, setFormNombre] = useState("");
  const [formEstado, setFormEstado] = useState("planificada");
  const [formInicioPrev, setFormInicioPrev] = useState<string>("");
  const [formFinPrev, setFormFinPrev] = useState<string>("");
  const [formInicioReal, setFormInicioReal] = useState<string>("");
  const [formFinReal, setFormFinReal] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      if (!escuelaId) return;
      setLoading(true);
      setError(null);
      try {
        // 1) Escuela
        const { data: eData, error: eErr } = await supabase
          .from("escuelas")
          .select("id_escuela, nombre, direccion, id_zona")
          .eq("id_escuela", escuelaId)
          .maybeSingle();
        if (eErr) throw eErr;
        if (!eData) throw new Error("Escuela no encontrada");
        setEscuela(eData as Escuela);

        // 2) Zona
        const { data: zData } = await supabase
          .from("zonas")
          .select("id_zona, nombre")
          .eq("id_zona", (eData as Escuela).id_zona)
          .maybeSingle();
        setZona((zData || null) as Zona | null);

        // 3) Obras de la escuela y métricas
        const { data: obrasData } = await supabase
          .from("obras")
          .select("id_obra, estado, nombre, fecha_inicio_prevista, fecha_fin_prevista, fecha_inicio_real, fecha_fin_real")
          .eq("id_escuela", escuelaId);
        const obras = (obrasData as Obra[]) || [];
        setObras(obras);

        const totalObras = obras.length;
        const obrasCompletadas = obras.filter((o) => o.estado === "finalizada").length;
        const obrasActivas = obras.filter((o) => o.estado !== "finalizada").length;

        // 4) Tareas totales (vía etapas -> tareas), si existen tablas
        let totalTareas = 0;
        try {
          // Obtener etapas por obras
          const { data: etapas } = await supabase
            .from("etapas")
            .select("id_etapa, id_obra")
            .in("id_obra", obras.map((o) => o.id_obra));
          const etapaIds = (etapas || []).map((x: any) => x.id_etapa);
          if (etapaIds.length > 0) {
            const { count } = await supabase
              .from("tareas")
              .select("id_tarea", { count: "exact", head: true })
              .in("id_etapa", etapaIds);
            totalTareas = count ?? 0;
          }
        } catch (_) {
          // Si no existen tablas/relaciones, dejamos 0 sin romper la UI
        }

        setStats({ totalObras, obrasActivas, obrasCompletadas, totalTareas });
      } catch (e: any) {
        setError(e?.message || "Error al cargar escuela");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [escuelaId]);

  // Cargar opciones válidas de estado desde la BD (valores existentes) + fallback extendido.
  useEffect(() => {
    const loadEstados = async () => {
      setLoadingEstados(true);
      try {
        const { data, error } = await supabase
          .from("obras")
          .select("estado")
          .not("estado", "is", null)
          .limit(1000);
        if (error) throw error;
        const vals = Array.from(new Set((data || []).map((r: any) => r.estado).filter(Boolean)));
        const fallback = [
          "planificada",
          "en_progreso",
          "finalizada",
          "suspendida",
          "pausada",
          "cancelada",
        ];
        const merged = Array.from(new Set([...(vals || []), ...fallback]));
        setEstadoOptions(merged);
        if (vals.length === 0) setFormEstado(fallback[0]);
      } catch (_) {
        setEstadoOptions(["planificada", "en_progreso", "finalizada", "suspendida", "pausada", "cancelada"]);
      } finally {
        setLoadingEstados(false);
      }
    };
    loadEstados();
  }, []);

  const progresoGeneral = useMemo(() => {
    if (stats.totalObras === 0) return 0;
    return Math.round((stats.obrasCompletadas / stats.totalObras) * 100);
  }, [stats.totalObras, stats.obrasCompletadas]);

  const refreshData = async () => {
    // reutiliza el efecto principal
    try {
      setLoading(true);
      setError(null);
      // Repetimos la porción crítica de datos sin duplicar toda la lógica
      const { data: obrasData } = await supabase
        .from("obras")
        .select("id_obra, estado, nombre, fecha_inicio_prevista, fecha_fin_prevista, fecha_inicio_real, fecha_fin_real")
        .eq("id_escuela", escuelaId);
      const obras = (obrasData as Obra[]) || [];
      setObras(obras);

      const totalObras = obras.length;
      const obrasCompletadas = obras.filter((o) => o.estado === "finalizada").length;
      const obrasActivas = obras.filter((o) => o.estado !== "finalizada").length;

      // Tareas
      let totalTareas = 0;
      try {
        const { data: etapas } = await supabase
          .from("etapas")
          .select("id_etapa, id_obra")
          .in("id_obra", obras.map((o) => o.id_obra));
        const etapaIds = (etapas || []).map((x: any) => x.id_etapa);
        if (etapaIds.length > 0) {
          const { count } = await supabase
            .from("tareas")
            .select("id_tarea", { count: "exact", head: true })
            .in("id_etapa", etapaIds);
          totalTareas = count ?? 0;
        }
      } catch (_) {}

      setStats({ totalObras, obrasActivas, obrasCompletadas, totalTareas });
    } catch (e: any) {
      setError(e?.message || "Error al refrescar datos");
    } finally {
      setLoading(false);
    }
  };

  const displayedObras = useMemo(() => {
    let list = [...obras];
    if (estadoFilter !== "all") list = list.filter((o) => o.estado === estadoFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((o) => (o.nombre || "").toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortBy === "nombre") {
        return ((a.nombre || "").localeCompare(b.nombre || "")) * dir;
      }
      const av = a.fecha_inicio_prevista || "";
      const bv = b.fecha_inicio_prevista || "";
      return (av.localeCompare(bv)) * dir;
    });
    return list;
  }, [obras, estadoFilter, sortBy, sortDir, search]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(displayedObras.length / pageSize));
  }, [displayedObras.length, pageSize]);

  useEffect(() => {
    // Reset page si cambian filtros/búsqueda/pageSize
    setPage(1);
  }, [estadoFilter, search, pageSize, sortBy, sortDir]);

  const paginatedObras = useMemo(() => {
    const start = (page - 1) * pageSize;
    return displayedObras.slice(start, start + pageSize);
  }, [displayedObras, page, pageSize]);

  const openEdit = (o: Obra) => {
    setEditObra(o);
    setEditNombre(o.nombre || "");
    setEditEstado(o.estado || "planificada");
    setEditInicioPrev(o.fecha_inicio_prevista || "");
    setEditFinPrev(o.fecha_fin_prevista || "");
    setEditInicioReal(o.fecha_inicio_real || "");
    setEditFinReal(o.fecha_fin_real || "");
    setUpdateError(null);
    setOpenEditObra(true);
  };

  const onUpdateObra = async () => {
    if (!editObra) return;
    setUpdating(true);
    setUpdateError(null);
    try {
      if (!editNombre.trim()) {
        setUpdateError("El nombre es requerido.");
        setUpdating(false);
        return;
      }
      const payload: any = {
        estado: editEstado,
        nombre: editNombre.trim(),
        fecha_inicio_prevista: editInicioPrev || null,
        fecha_fin_prevista: editFinPrev || null,
        fecha_inicio_real: editInicioReal || null,
        fecha_fin_real: editFinReal || null,
      };

      let updateErr: any = null;
      const { error: err1 } = await supabase.from("obras").update(payload).eq("id_obra", editObra.id_obra);
      updateErr = err1;

      if (updateErr && payload.nombre !== undefined) {
        // Reintento sin nombre si la columna no existe
        const { error: err2 } = await supabase
          .from("obras")
          .update({
            estado: editEstado,
            fecha_inicio_prevista: editInicioPrev || null,
            fecha_fin_prevista: editFinPrev || null,
            fecha_inicio_real: editInicioReal || null,
            fecha_fin_real: editFinReal || null,
          })
          .eq("id_obra", editObra.id_obra);
        if (!err2) {
          setUpdateError(
            "La columna 'nombre' no existe aún. Se actualizó la obra sin cambiar el nombre. Ejecuta el SQL para agregarla."
          );
        } else {
          setUpdateError(err2.message || "Error al actualizar obra");
          throw err2;
        }
      } else if (updateErr) {
        const msg = updateErr.message || "Error al actualizar obra";
        if (/check constraint/i.test(msg) && /estado/i.test(msg)) {
          setUpdateError("El valor de 'estado' no es válido. Elige un estado de la lista.");
        } else {
          setUpdateError(msg);
        }
        throw updateErr;
      }

      setOpenEditObra(false);
      await refreshData();
    } catch (_) {
    } finally {
      setUpdating(false);
    }
  };

  const onCreateObra = async () => {
    if (!escuelaId) return;
    setSaving(true);
    setSaveError(null);
    try {
      if (!formNombre.trim()) {
        setSaveError("El nombre es requerido.");
        setSaving(false);
        return;
      }
      const payload: any = {
        id_escuela: escuelaId,
        estado: formEstado,
      };
      if (formNombre.trim()) payload.nombre = formNombre.trim();
      if (formInicioPrev) payload.fecha_inicio_prevista = formInicioPrev;
      if (formFinPrev) payload.fecha_fin_prevista = formFinPrev;
      if (formInicioReal) payload.fecha_inicio_real = formInicioReal;
      if (formFinReal) payload.fecha_fin_real = formFinReal;

      let insertErr: any = null;
      const { error: err1 } = await supabase.from("obras").insert(payload);
      insertErr = err1;

      // Si falla por columna desconocida 'nombre', reintenta sin 'nombre'
      if (insertErr && payload.nombre) {
        const { error: err2 } = await supabase.from("obras").insert({
          id_escuela: escuelaId,
          estado: formEstado,
          fecha_inicio_prevista: formInicioPrev || null,
          fecha_fin_prevista: formFinPrev || null,
          fecha_inicio_real: formInicioReal || null,
          fecha_fin_real: formFinReal || null,
        });
        if (!err2) {
          setSaveError(
            "La columna 'nombre' aún no existe en la tabla 'obras'. Se creó la obra sin nombre. Ejecuta el SQL para agregarla y podrás usarlo."
          );
        } else {
          setSaveError(err2.message || "Error al crear obra");
          throw err2;
        }
      } else if (insertErr) {
        const msg = insertErr.message || "Error al crear obra";
        if (/check constraint/i.test(msg) && /estado/i.test(msg)) {
          setSaveError(
            "El valor de 'estado' no es válido según la restricción de la tabla. Elige un estado de la lista."
          );
        } else {
          setSaveError(msg);
        }
        throw insertErr;
      }

      // éxito
      setOpenNewObra(false);
      setFormNombre("");
      setFormEstado("planificada");
      setFormInicioPrev("");
      setFormFinPrev("");
      setFormInicioReal("");
      setFormFinReal("");
      await refreshData();
    } catch (_) {
      // error ya manejado
    } finally {
      setSaving(false);
    }
  };

  // Eliminación de obra (ámbito de componente)
  const openDelete = (o: Obra) => {
    setDeleteObra(o);
    setDeleteError(null);
    setOpenDeleteObra(true);
  };

  const onDeleteObra = async () => {
    if (!deleteObra) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const { error } = await supabase.from("obras").delete().eq("id_obra", deleteObra.id_obra);
      if (error) throw error;
      setOpenDeleteObra(false);
      await refreshData();
    } catch (e: any) {
      setDeleteError(e?.message || "Error al eliminar obra");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">🏫</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{escuela?.nombre || "Escuela"}</h1>
            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              {escuela?.direccion && <span>{escuela.direccion}</span>}
              {zona && (
                <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">Zona {zona.nombre}</span>
              )}
            </div>
          </div>
        </div>
        <Link
          href={zona ? `/zonas/${zona.id_zona}` : "/zonas"}
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
        >
          <span>←</span>
          <span>Volver</span>
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {/* Stats */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Total Obras</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">{stats.totalObras}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Progreso General</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-600">{progresoGeneral}%</p>
          <div className="mt-2 h-2 w-full rounded bg-gray-100">
            <div className="h-2 rounded bg-emerald-500" style={{ width: `${progresoGeneral}%` }} />
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Obras Activas</p>
          <p className="mt-2 text-2xl font-semibold text-blue-600">{stats.obrasActivas}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Total Tareas</p>
          <p className="mt-2 text-2xl font-semibold text-fuchsia-600">{stats.totalTareas}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex items-center gap-2">
        <button
          onClick={() => setActiveTab("obras")}
          className={`rounded-md border px-3 py-1.5 text-sm ${
            activeTab === "obras" ? "border-indigo-600 text-indigo-700 bg-indigo-50" : ""
          }`}
        >
          Obras
        </button>
        <button
          onClick={() => setActiveTab("progreso")}
          className={`rounded-md border px-3 py-1.5 text-sm ${
            activeTab === "progreso" ? "border-indigo-600 text-indigo-700 bg-indigo-50" : ""
          }`}
        >
          Progreso Detallado
        </button>
      </div>

      {/* Content by tab */}
      {activeTab === "obras" && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700">Obras</h2>
            <button
              onClick={() => setOpenNewObra(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              + Nueva Obra
            </button>
          </div>

          {/* Búsqueda, filtros y orden */}
          <div className="mt-3 flex flex-col gap-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Buscar</label>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre de obra..."
                  className="w-full max-w-xs rounded-md border-0 bg-white py-1 px-2 text-sm text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Estado</label>
                <select
                  value={estadoFilter}
                  onChange={(e) => setEstadoFilter(e.target.value)}
                  className="rounded-md border-0 bg-white py-1 px-2 text-sm text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="all">Todos</option>
                  {estadoOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Ordenar por</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="rounded-md border-0 bg-white py-1 px-2 text-sm text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="nombre">Nombre</option>
                  <option value="fecha_inicio_prevista">Inicio Previsto</option>
                </select>
                <button
                  onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                  className="inline-flex items-center rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                >
                  {sortDir === "asc" ? "Asc" : "Desc"}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">{displayedObras.length} obras encontradas</div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Por página</label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(parseInt(e.target.value, 10))}
                  className="rounded-md border-0 bg-white py-1 px-2 text-sm text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="inline-flex items-center rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
                >
                  Anterior
                </button>
                <span className="text-xs text-gray-600">
                  Página {page} de {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="inline-flex items-center rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-24 rounded-lg border border-gray-200 bg-white shadow-sm animate-pulse" />
              ))}
            </div>
          ) : obras.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">No hay obras registradas en esta escuela.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inicio Prev.</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fin Prev.</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inicio Real</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fin Real</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {paginatedObras.map((o) => (
                    <tr key={o.id_obra}>
                      <td className="px-4 py-2 text-sm text-gray-900">{o.nombre || "(Sin nombre)"}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">{o.fecha_inicio_prevista || "-"}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">{o.fecha_fin_prevista || "-"}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">{o.fecha_inicio_real || "-"}</td>
                      <td className="px-4 py-2 text-sm text-gray-700">{o.fecha_fin_real || "-"}</td>
                      <td className="px-4 py-2 text-sm">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">{o.estado}</span>
                      </td>
                      <td className="px-4 py-2 text-right text-sm">
                        <button
                          onClick={() => openEdit(o)}
                          className="inline-flex items-center rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                        >
                          Editar
                        </button>
                        <Link
                          href={`/obras/${o.id_obra}`}
                          className="ml-2 inline-flex items-center rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                        >
                          Ver tareas
                        </Link>
                        <button
                          onClick={() => openDelete(o)}
                          className="ml-2 inline-flex items-center rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 shadow-sm hover:bg-red-50"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal Eliminar Obra */}
      {openDeleteObra && deleteObra && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => !deleting && setOpenDeleteObra(false)} />
          <div className="relative w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-gray-900">Eliminar obra</h3>
            {deleteError && <p className="mt-2 text-sm text-red-600">{deleteError}</p>}
            <p className="mt-2 text-sm text-gray-700">
              ¿Confirmás eliminar la obra "{deleteObra.nombre || "(Sin nombre)"}"? Esta acción no se puede deshacer.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setOpenDeleteObra(false)}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={onDeleteObra}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "progreso" && (
        <div className="mt-6 text-sm text-gray-600">Próximamente: desglose por etapas y tareas con gráficos.</div>
      )}

      {/* Modal Nueva Obra */}
      {openNewObra && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => !saving && setOpenNewObra(false)} />
          <div className="relative w-full max-w-lg rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-gray-900">Nueva Obra</h3>
            {saveError && <p className="mt-2 text-sm text-red-600">{saveError}</p>}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-700">Rubro</label>
                <select
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                >
                  <option value="">Seleccione un rubro</option>
                  {RUBROS.map((rubro) => (
                    <option key={rubro.id} value={rubro.nombre}>
                      {rubro.codigo} - {rubro.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700">Inicio Previsto</label>
                <input
                  type="date"
                  value={formInicioPrev}
                  onChange={(e) => setFormInicioPrev(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Fin Previsto</label>
                <input
                  type="date"
                  value={formFinPrev}
                  onChange={(e) => setFormFinPrev(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Inicio Real</label>
                <input
                  type="date"
                  value={formInicioReal}
                  onChange={(e) => setFormInicioReal(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Fin Real</label>
                <input
                  type="date"
                  value={formFinReal}
                  onChange={(e) => setFormFinReal(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-700">Estado</label>
                <select
                  value={formEstado}
                  onChange={(e) => setFormEstado(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                >
                  {estadoOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt.replaceAll("_", " ")}
                    </option>
                  ))}
                  {estadoOptions.length === 0 && (
                    <option value={formEstado}>{loadingEstados ? "Cargando..." : formEstado}</option>
                  )}
                </select>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setOpenNewObra(false)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={onCreateObra}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                {saving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Obra */}
      {openEditObra && editObra && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => !updating && setOpenEditObra(false)} />
          <div className="relative w-full max-w-lg rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-gray-900">Editar Obra</h3>
            {updateError && <p className="mt-2 text-sm text-red-600">{updateError}</p>}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-700">Nombre</label>
                <input
                  value={editNombre}
                  onChange={(e) => setEditNombre(e.target.value)}
                  placeholder="Nombre de la obra"
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Inicio Previsto</label>
                <input
                  type="date"
                  value={editInicioPrev}
                  onChange={(e) => setEditInicioPrev(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Fin Previsto</label>
                <input
                  type="date"
                  value={editFinPrev}
                  onChange={(e) => setEditFinPrev(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Inicio Real</label>
                <input
                  type="date"
                  value={editInicioReal}
                  onChange={(e) => setEditInicioReal(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Fin Real</label>
                <input
                  type="date"
                  value={editFinReal}
                  onChange={(e) => setEditFinReal(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-700">Estado</label>
                <select
                  value={editEstado}
                  onChange={(e) => setEditEstado(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                >
                  {estadoOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt.replaceAll("_", " ")}
                    </option>
                  ))}
                  {estadoOptions.length === 0 && (
                    <option value={editEstado}>{loadingEstados ? "Cargando..." : editEstado}</option>
                  )}
                </select>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setOpenEditObra(false)}
                disabled={updating}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={onUpdateObra}
                disabled={updating}
                className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                {updating ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
