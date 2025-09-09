"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { Database } from "@/types/database.types";
import Link from "next/link";

type Rubro = {
  id: string;
  nombre: string;
  created_at?: string;
  updated_at?: string;
};

type EstadoTarea = "pendiente" | "en_progreso" | "completada" | "cancelada";
type PrioridadTarea = "baja" | "media" | "alta";

interface Tarea {
  id_tarea: string;
  id_obra: string;
  id_rubro: string;
  nombre: string;
  estado: EstadoTarea;
  responsable: string;
  prioridad: PrioridadTarea;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  avance: number | null;
  created_at: string;
  updated_at: string;
}

interface Obra {
  id_obra: string;
  id_escuela: string;
  nombre: string;
  estado: string;
  numero_obra: number;
}

function ObraTareasPage() {
  const params = useParams();
  const router = useRouter();
  const obraId = params.obraId as string;
  const supabase = createClientComponentClient<Database>();
  
  // State for tasks and UI
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [obra, setObra] = useState<Obra | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  
  // Form states
  const [formNombre, setFormNombre] = useState("");
  const [formEstado, setFormEstado] = useState<EstadoTarea>("pendiente");
  const [formResponsable, setFormResponsable] = useState("");
  const [formRubro, setFormRubro] = useState<Rubro | null>(null);
  const [formPrioridad, setFormPrioridad] = useState<PrioridadTarea>("media");
  const [formInicio, setFormInicio] = useState<string>("");
  const [formFin, setFormFin] = useState<string>("");
  const [formAvance, setFormAvance] = useState<number>(0);

  // Edit states
  const [editTarea, setEditTarea] = useState<Tarea | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editEstado, setEditEstado] = useState<EstadoTarea>("pendiente");
  const [editResponsable, setEditResponsable] = useState("");
  const [editRubro, setEditRubro] = useState<Rubro | null>(null);
  const [editPrioridad, setEditPrioridad] = useState<PrioridadTarea>("media");
  const [editInicio, setEditInicio] = useState<string>("");
  const [editFin, setEditFin] = useState<string>("");
  const [editAvance, setEditAvance] = useState<number>(0);

  // UI states
  const [openNew, setOpenNew] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [delTarea, setDelTarea] = useState<Tarea | null>(null);

  // Feature flags
  const [hasAvance, setHasAvance] = useState(false);
  const [hasNombreTarea, setHasNombreTarea] = useState(true);
  const [hasEstadoTarea, setHasEstadoTarea] = useState(true);
  const [hasFechaInicio, setHasFechaInicio] = useState(true);
  const [hasFechaFin, setHasFechaFin] = useState(true);
  const [hasPrioridad, setHasPrioridad] = useState(true);
  const [hasResponsableId, setHasResponsableId] = useState(false);
  const [hasResponsable, setHasResponsable] = useState(true);
  
  // Filter and sort states
  const [estadoFilter, setEstadoFilter] = useState("all");
  const [responsableFilter, setResponsableFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("nombre");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // Work tasks mapping
  const workTasksMap: Record<string, Array<{id: string, name: string}>> = {
    // Obra 1 - TRABAJOS PREPARATORIOS
    "1": [
      { id: "1", name: "Limpieza de terreno y nivelación con aporte de tierra" },
      { id: "2", name: "Cartel de obra" },
      { id: "3", name: "Cerco de obra - Panel tipo biombo con cartel de precaución" }
    ],
    // Obra 2 - MOVIMIENTO DE SUELO
    "2": [
      { id: "1", name: "Relleno y nivelación con aporte de tierra negra" },
      { id: "2", name: "Relleno y nivelación con aporte de suelo seleccionado" }
    ],
    // Obra 3 - ESTRUCTURA RESISTENTE
    "3": [
      { id: "1", name: "Refuerzos verticales" },
      { id: "2", name: "Junta de dilatación losa-losa s/detalle" },
      { id: "3", name: "Ejecución de llaves para reparación grietas en muros Diam. 8mm" },
      { id: "4", name: "Vigas de Fundación" }
    ],
    // Obra 4 - ALBAÑILERIA
    "4.1": [
      { id: "1", name: "Reparación de mamposteria de ladrillos" },
      { id: "2", name: "Demolición de mampostería" },
      { id: "3", name: "Muro de ladrillo cerámico 12x18x33" }
    ],
    "4.2": [
      { id: "1", name: "Tabique Simple - Tipo Durlock placa de yeso de 12,5 mm" },
      { id: "2", name: "Tabique Simple - Tipo Durlock placa resist humedad (placa verde)" },
      { id: "3", name: "Tabique Simple - Tipo Durlock con aislación de lana de vidrio Acustiver R -70 mm" },
      { id: "4", name: "Retiro de Tabiques" }
    ],
    // ... Agregar más obras según sea necesario
    
    // Obra 16 - EQUIPAMIENTO
    "16": [
      { id: "1", name: "Bicicletero fijo de metal según detalle" },
      { id: "2", name: "Banco fijo según detalle" },
      { id: "3", name: "Módulo cesto de residuo en chapa perforada" },
      { id: "4", name: "Macetones de Hormigón" },
      { id: "5", name: "Provisión e instalación Bolardos con luz refractaria frente del edificio" },
      { id: "6", name: "Provisión e instalación de juegos infantiles según detalle" },
      { id: "7", name: "Tabique de Parasoles de H°A° - 0,5x0,25x2m" },
      { id: "8", name: "Provisión e instalación de estructura metálica con arco y aro de basquet según detalle" }
    ]
  };
  
  // Get tasks for current work
  const getTasksForWork = (workNumber: string) => {
    return workTasksMap[workNumber] || [];
  };
  
  // Extraer el número de obra del nombre (ej: "3.1 ESTRUCTURA H° A°" -> "3.1")
  const extractWorkNumber = (obraNombre: string | undefined): string => {
    if (!obraNombre) return '';
    
    // Busca el patrón de número de obra (ej: "3.1" o "16")
    const match = obraNombre.match(/^(\d+(?:\.\d+)?)/);
    return match ? match[1] : '';
  };

  // Obtener el número de obra actual
  const currentWorkNumber = extractWorkNumber(obra?.nombre);
  const currentWorkTasks = getTasksForWork(currentWorkNumber);
  
  // Debug logging
  useEffect(() => {
    console.log('=== Debug Work Data ===');
    console.log('Obra object:', obra);
    console.log('Obra nombre:', obra?.nombre);
    console.log('Extraído número de obra:', currentWorkNumber);
    console.log('Números de obra disponibles:', Object.keys(workTasksMap));
    console.log('Tareas mapeadas para la obra actual:', currentWorkTasks);
    console.log('=======================');
  }, [obra, currentWorkNumber, currentWorkTasks, workTasksMap]);
  
  // Constants for task status and priority options
  const estadoOptions: EstadoTarea[] = ["pendiente", "en_progreso", "completada", "cancelada"];
  const prioridadOptions: PrioridadTarea[] = ["baja", "media", "alta"];
  
  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      if (!obraId) return;
      
      try {
        setLoading(true);
        
        // Load obra details
        const { data: obraData, error: obraErr } = await supabase
          .from("obras")
          .select("*")
          .eq("id_obra", obraId)
          .single();
          
        if (obraErr) throw obraErr;
        setObra(obraData);
        
        // Load rubros
        const { data: rubrosData, error: rubrosErr } = await supabase
          .from("rubros")
          .select("*")
          .order("nombre");
          
        if (rubrosErr) throw rubrosErr;
        setRubros(rubrosData || []);
        
        // Load tareas
        await refresh();
        
      } catch (err: any) {
        console.error("Error loading initial data:", err);
        setError(err?.message || "Error al cargar los datos de la obra");
      } finally {
        setLoading(false);
      }
    };
    
    loadInitialData();
  }, [obraId]);

  const responsablesList = useMemo(() => {
    const setR = new Set<string>();
    tareas.forEach((t: Tarea) => {
      if (t.responsable) setR.add(t.responsable);
    });
    return Array.from(setR);
  }, [tareas]);

  const displayed = useMemo(() => {
    let list = [...tareas];
    if (hasEstadoTarea && estadoFilter !== "all") list = list.filter((t) => (t.estado || "") === estadoFilter);
    if (responsableFilter !== "all") list = list.filter((t) => (t.responsable || "") === responsableFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((t) => (t.nombre || "").toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortBy === "nombre") return ((a.nombre || "").localeCompare(b.nombre || "")) * dir;
      if (sortBy === "fecha_fin") return ((a.fecha_fin || "").localeCompare(b.fecha_fin || "")) * dir;
      // prioridad: baja < media < alta
      const rank = (p?: string | null) => (p === "alta" ? 3 : p === "media" ? 2 : p === "baja" ? 1 : 0);
      return (rank(a.prioridad) - rank(b.prioridad)) * dir;
    });
    return list;
  }, [tareas, hasEstadoTarea, estadoFilter, responsableFilter, search, sortBy, sortDir]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(displayed.length / pageSize)), [displayed.length, pageSize]);
  useEffect(() => setPage(1), [estadoFilter, responsableFilter, search, sortBy, sortDir, pageSize]);
  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return displayed.slice(start, start + pageSize);
  }, [displayed, page, pageSize]);

  const progreso = useMemo(() => {
    if (tareas.length === 0) return 0;
    if (hasAvance) {
      const withAvance = tareas.filter((t) => typeof t.avance === "number");
      if (withAvance.length > 0) {
        return withAvance.reduce((acc, t) => acc + (t.avance || 0), 0) / withAvance.length;
      }
    }
    return 0;
  }, [tareas, hasAvance]);

  // Debug logging
  useEffect(() => {
    console.log('=== Debug Work Data ===');
    console.log('Obra object:', obra);
    console.log('Obra nombre:', obra?.nombre);
    console.log('Extraído número de obra:', currentWorkNumber);
    console.log('Números de obra disponibles:', Object.keys(workTasksMap));
    console.log('Tareas mapeadas para la obra actual:', currentWorkTasks);
    console.log('=======================');
  }, [obra, currentWorkNumber, currentWorkTasks]);

  // Load rubros from database
  const [rubros, setRubros] = useState<Rubro[]>([]);

  const refresh = async () => {
    try {
      const { data, error } = await supabase
        .from("tareas")
        .select("*")
        .eq("id_obra", obraId);

      if (error) throw error;
      setTareas(data || []);
    } catch (err) {
      console.error("Error refreshing tasks:", err);
      setError("Error al actualizar las tareas");
    }
  };

  const handleNewTask = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      setSaveError(null);

      if (!selectedTask) {
        setSaveError("Por favor seleccione una tarea");
        setSaving(false);
        return;
      }
    
    const selectedTaskData = currentWorkTasks.find(t => t.id === selectedTask);
    
    if (!selectedTaskData) {
      setSaveError("Tarea seleccionada no válida");
      setSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("tareas")
      .insert([
        {
          id_obra: obraId,
          id_rubro: "equipamiento", // Hardcoded since we removed the rubro field
          nombre: selectedTaskData.name,
          estado: "pendiente",
          responsable: formResponsable || "",
          prioridad: formPrioridad || "media",
          fecha_inicio: formInicio || null,
          fecha_fin: formFin || null,
          avance: 0,
        },
      ])
      .select()
      .single();

    if (error) {
      setSaveError(error?.message || "Error al crear tarea");
      setSaving(false);
      return;
    }

    setOpenNew(false);
    setSelectedTask("");
    setFormResponsable("");
    setFormPrioridad("media");
    setFormInicio("");
    setFormFin("");
    setFormAvance(0);
    await refresh();
  };

  const openEditModal = (t: Tarea) => {
    setEditTarea(t);
    setEditNombre(t.nombre || "");
    setEditEstado(t.estado || "pendiente");
    setEditResponsable(t.responsable || "");
    setEditPrioridad(t.prioridad || "media");
    setEditInicio(t.fecha_inicio || "");
    setEditFin(t.fecha_fin || "");
    setEditAvance(typeof t.avance === "number" ? t.avance : 0);
    setUpdateError(null);
    setOpenEdit(true);
  };

  const onUpdate = async () => {
    if (!editTarea) return;
    setUpdating(true);
    setUpdateError(null);
    try {
      if (hasNombreTarea && !editNombre.trim()) {
        setUpdateError("El nombre de la tarea es obligatorio");
        setUpdating(false);
        return;
      }
      if (editInicio && editFin && editInicio > editFin) {
        setUpdateError("La fecha de inicio no puede ser posterior a la fecha de finalización");
        setUpdating(false);
        return;
      }
      const payload: any = {};
      if (hasResponsableId) payload.responsable_id = editResponsable || null;
      else if (hasResponsable) payload.responsable = editResponsable || null;
      if (hasPrioridad) payload.prioridad = editPrioridad;
      if (hasFechaInicio) payload.fecha_inicio = editInicio || null;
      if (hasFechaFin) payload.fecha_fin = editFin || null;
      if (hasEstadoTarea) payload.estado = editEstado;
      if (hasNombreTarea && editNombre.trim()) payload.nombre = editNombre.trim();
      if (hasAvance) payload.avance = editAvance ?? 0;
      let { error: upErr } = await supabase
        .from("tareas")
        .update(payload)
        .eq("id_tarea", editTarea.id_tarea);
        
      if (upErr) {
        const errorMessage = upErr instanceof Error ? upErr.message : String(upErr);
        console.error("Error al actualizar tarea:", errorMessage);
        throw new Error(errorMessage);
      }
      if (upErr && /column\s+\w*prioridad\w*\s+does not exist/i.test(upErr.message || "")) {
        const { error: upErr2 } = await supabase
          .from("tareas")
          .update({
            responsable_id: editResponsable || null,
            ...(hasFechaInicio ? { fecha_inicio: editInicio || null } : {}),
            ...(hasFechaFin ? { fecha_fin: editFin || null } : {}),
            ...(hasEstadoTarea ? { estado: editEstado } : {}),
            ...(hasNombreTarea && editNombre.trim() ? { nombre: editNombre.trim() } : {}),
            ...(hasAvance ? { avance: editAvance ?? 0 } : {}),
          })
          .eq("id_tarea", editTarea.id_tarea);
        if (upErr2) throw upErr2;
        setHasPrioridad(false);
      } else if (upErr && /column\s+\w*estado\w*\s+does not exist/i.test(upErr.message || "")) {
        const { error: upErr2 } = await supabase
          .from("tareas")
          .update({
            responsable_id: editResponsable || null,
            ...(hasFechaInicio ? { fecha_inicio: editInicio || null } : {}),
            ...(hasFechaFin ? { fecha_fin: editFin || null } : {}),
            ...(hasNombreTarea && editNombre.trim() ? { nombre: editNombre.trim() } : {}),
            ...(hasAvance ? { avance: editAvance ?? 0 } : {}),
          })
          .eq("id_tarea", editTarea.id_tarea);
        if (upErr2) throw upErr2;
        setHasEstadoTarea(false);
      } else if (upErr && /column\s+\w*nombre\w*\s+does not exist/i.test(upErr.message || "")) {
        const { error: upErr2 } = await supabase
          .from("tareas")
          .update({
            responsable_id: editResponsable || null,
            ...(hasFechaInicio ? { fecha_inicio: editInicio || null } : {}),
            ...(hasFechaFin ? { fecha_fin: editFin || null } : {}),
            ...(hasAvance ? { avance: editAvance ?? 0 } : {}),
          })
          .eq("id_tarea", editTarea.id_tarea);
        if (upErr2) throw upErr2;
        setHasNombreTarea(false);
      } else if (upErr) {
        // Fallback genérico: alternar clave y reintentar
        const toggled: any = { ...payload };
        if ("responsable_id" in toggled) {
          toggled.responsable = toggled.responsable_id ?? null;
          delete toggled.responsable_id;
        } else {
          toggled.responsable_id = toggled.responsable ?? null;
          delete toggled.responsable;
        }
        const { error: upErr3 } = await supabase
          .from("tareas")
          .update(toggled)
          .eq("id_tarea", editTarea.id_tarea);
        if (upErr3) throw upErr;
      }
      setOpenEdit(false);
      await refresh();
    } catch (e: any) {
      setUpdateError(e?.message || "Error al actualizar tarea");
    } finally {
      setUpdating(false);
    }
  };

  const confirmDelete = (t: Tarea) => {
    setDelTarea(t);
    setDeleteError(null);
    setOpenDelete(true);
  };

  const onDelete = async () => {
    if (!delTarea) return;
    setDeleting(true);
    setDeleteError(null);
    
    try {
      const { error } = await supabase
        .from("tareas")
        .delete()
        .eq("id_tarea", delTarea.id_tarea);
      
      if (error) throw error;
      
      // Actualizar la lista de tareas
      await refresh();
      setOpenDelete(false);
      setDelTarea(null);
    } catch (err: any) {
      console.error("Error al eliminar tarea:", err);
      setDeleteError(err?.message || "Ocurrió un error al intentar eliminar la tarea. Por favor, intente nuevamente.");
    } finally {
      setDeleting(false);
    }
  };
  // Actualizaciones inline
  const updateField = async <K extends keyof Tarea>(
    t: Tarea,
    field: K,
    value: Tarea[K]
  ) => {
    try {
      if (field === "avance" && !hasAvance) return;
      if (field === "estado" && !hasEstadoTarea) return;
      const { error: upErr } = await supabase.from("tareas").update({ [field]: value }).eq("id_tarea", t.id_tarea);
      if (upErr) throw upErr;
      await refresh();
    } catch (e) {}
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">🧰</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{obra?.nombre || "Obra"}</h1>
            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              {obra?.estado && (
                <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">Estado: {obra.estado}</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={obra?.id_escuela ? `/escuelas/${obra.id_escuela}` : "/zonas"}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          >
            <span>←</span>
            <span>Volver</span>
          </Link>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Total Tareas</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">{tareas.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Progreso</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-600">{progreso}%</p>
          <div className="mt-2 h-2 w-full rounded bg-gray-100">
            <div className="h-2 rounded bg-emerald-500" style={{ width: `${progreso}%` }} />
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">En Progreso</p>
          <p className="mt-2 text-2xl font-semibold text-blue-600">{hasEstadoTarea ? tareas.filter((t) => t.estado === "en_progreso").length : 0}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Completadas</p>
          <p className="mt-2 text-2xl font-semibold text-fuchsia-600">{hasEstadoTarea ? tareas.filter((t) => t.estado === "completada").length : 0}</p>
        </div>
      </div>

      {/* Controles */}
      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">Tareas</h2>
        <button
          onClick={() => setOpenNew(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          + Nueva Tarea
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Buscar</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre..."
              className="w-full max-w-xs rounded-md border-0 bg-white py-1 px-2 text-sm text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600"
            />
          </div>
          <div className="flex items-center gap-2">
            {hasEstadoTarea && (
              <>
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
              </>
            )}
            <label className="ml-3 text-sm text-gray-600">Responsable</label>
            <select
              value={responsableFilter}
              onChange={(e) => setResponsableFilter(e.target.value)}
              className="rounded-md border-0 bg-white py-1 px-2 text-sm text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600"
            >
              <option value="all">Todos</option>
              {responsablesList.map((r) => (
                <option key={r} value={r}>
                  {r}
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
              <option value="prioridad">Prioridad</option>
              <option value="fecha_fin">Fecha Fin</option>
              <option value="nombre">Nombre</option>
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
          <div className="text-xs text-gray-500">{displayed.length} tareas encontradas</div>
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

      {/* Tabla */}
      {loading ? (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 rounded-lg border border-gray-200 bg-white shadow-sm animate-pulse" />
          ))}
        </div>
      ) : tareas.length === 0 ? (
        <p className="mt-4 text-sm text-gray-500">No hay tareas para esta obra.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Responsable</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prioridad</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inicio</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fin</th>
                {hasAvance && (
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avance</th>
                )}
                {hasEstadoTarea && (
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                )}
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {paginated.map((t) => {
                const atrasada = t.fecha_fin && (t.estado !== "completada") && t.fecha_fin < new Date().toISOString().slice(0,10);
                return (
                  <tr key={t.id_tarea} className={atrasada ? "bg-red-50" : ""}>
                    <td className="px-4 py-2 text-sm text-gray-900">{t.nombre || "(Sin nombre)"}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{t.responsable || "-"}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{t.prioridad || "-"}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{t.fecha_inicio || "-"}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{t.fecha_fin || "-"}</td>
                    {hasAvance && (
                      <td className="px-4 py-2 text-sm text-gray-700">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={typeof t.avance === "number" ? t.avance : 0}
                          onChange={async (e) => await updateField(t, "avance", parseInt(e.target.value, 10))}
                        />
                        <span className="ml-2 text-xs text-gray-600">{typeof t.avance === "number" ? t.avance : 0}%</span>
                      </td>
                    )}
                    {hasEstadoTarea && (
                      <td className="px-4 py-2 text-sm">
                        <select
                          value={t.estado}
                          onChange={async (e) => await updateField(t, "estado", e.target.value as EstadoTarea)}
                          className="rounded-md border-0 bg-white py-1 px-2 text-sm text-gray-900 ring-1 ring-inset ring-gray-300"
                        >
                          {estadoOptions.map((opt: EstadoTarea) => (
                            <option key={opt} value={opt}>
                              {opt.replaceAll("_", " ")}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td className="px-4 py-2 text-right text-sm">
                      <button
                        onClick={() => openEditModal(t)}
                        className="inline-flex items-center rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => confirmDelete(t)}
                        className="ml-2 inline-flex items-center rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 shadow-sm hover:bg-red-50"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Nueva Tarea */}
      {openNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => !saving && setOpenNew(false)} />
          <div className="relative w-full max-w-lg rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-gray-900">Nueva Tarea</h3>
            {saveError && <p className="mt-2 text-sm text-red-600">{saveError}</p>}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="tarea" className="block text-sm font-medium text-gray-700">
                  Tarea <span className="text-red-500">*</span>
                </label>
                {loading ? (
                  <div className="mt-1 h-10 w-full animate-pulse rounded-md bg-gray-200"></div>
                ) : (
                  <>
                    {currentWorkTasks.length > 0 ? (
                      <select
                        id="tarea"
                        className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        value={selectedTask}
                        onChange={(e) => setSelectedTask(e.target.value)}
                        required
                      >
                        <option value="">Seleccionar tarea</option>
                        {currentWorkTasks.map((task) => (
                          <option key={task.id} value={task.id}>
                            {task.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="mt-1 text-sm text-gray-500">
                        No hay tareas disponibles para esta obra (Obra: {obra?.nombre || 'N/A'}, Número: {currentWorkNumber || 'No encontrado'})
                      </p>
                    )}
                  </>
                )}
              </div>
              <div>
                <label className="block text-sm text-gray-700">Responsable</label>
                <input
                  value={formResponsable}
                  onChange={(e) => setFormResponsable(e.target.value)}
                  placeholder="Nombre del responsable"
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Prioridad</label>
                <select
                  value={formPrioridad}
                  onChange={(e) => setFormPrioridad(e.target.value as PrioridadTarea)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                >
                  {prioridadOptions.map((opt: PrioridadTarea) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700">Inicio</label>
                <input
                  type="date"
                  value={formInicio}
                  onChange={(e) => setFormInicio(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Fin</label>
                <input
                  type="date"
                  value={formFin}
                  onChange={(e) => setFormFin(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              {hasAvance && (
                <div className="sm:col-span-2">
                  <label className="block text-sm text-gray-700">Avance</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={formAvance}
                    onChange={(e) => setFormAvance(Math.max(0, Math.min(100, parseInt(e.target.value || "0", 10))))}
                    className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                  />
                </div>
              )}
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setOpenNew(false)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleNewTask}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                {saving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Tarea */}
      {openEdit && editTarea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => !updating && setOpenEdit(false)} />
          <div className="relative w-full max-w-lg rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-gray-900">Editar Tarea</h3>
            {updateError && <p className="mt-2 text-sm text-red-600">{updateError}</p>}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-700">Nombre</label>
                <input
                  value={editNombre}
                  onChange={(e) => setEditNombre(e.target.value)}
                  placeholder="Nombre de la tarea"
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              {hasEstadoTarea && (
                <div>
                  <label className="block text-sm text-gray-700">Estado</label>
                  <select
                    value={editEstado}
                    onChange={(e) => setEditEstado(e.target.value as EstadoTarea)}
                    className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                  >
                    {estadoOptions.map((opt: EstadoTarea) => (
                      <option key={opt} value={opt}>
                        {opt.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm text-gray-700">Responsable</label>
                <input
                  value={editResponsable}
                  onChange={(e) => setEditResponsable(e.target.value)}
                  placeholder="Nombre del responsable"
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Prioridad</label>
                <select
                  value={editPrioridad}
                  onChange={(e) => setEditPrioridad(e.target.value as PrioridadTarea)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                >
                  {prioridadOptions.map((opt: PrioridadTarea) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700">Inicio</label>
                <input
                  type="date"
                  value={editInicio}
                  onChange={(e) => setEditInicio(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Fin</label>
                <input
                  type="date"
                  value={editFin}
                  onChange={(e) => setEditFin(e.target.value)}
                  className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                />
              </div>
              {hasAvance && (
                <div className="sm:col-span-2">
                  <label className="block text-sm text-gray-700">Avance</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editAvance}
                    onChange={(e) => setEditAvance(Math.max(0, Math.min(100, parseInt(e.target.value || "0", 10))))}
                    className="mt-1 block w-full rounded-md border-0 bg-white py-1.5 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                  />
                </div>
              )}
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setOpenEdit(false)}
                disabled={updating}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={onUpdate}
                disabled={updating}
                className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                {updating ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Eliminar Tarea */}
      {openDelete && delTarea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => !deleting && setOpenDelete(false)} />
          <div className="relative w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-gray-900">Eliminar tarea</h3>
            {deleteError && <p className="mt-2 text-sm text-red-600">{deleteError}</p>}
            <p className="mt-2 text-sm text-gray-700">
              ¿Confirmás eliminar la tarea "{delTarea.nombre || "(Sin nombre)"}"? Esta acción no se puede deshacer.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setOpenDelete(false)}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={onDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ObraTareasPage;
