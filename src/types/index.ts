export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  telefono?: string;
  avatar_url?: string;
  rol: 'admin' | 'supervisor' | 'responsable';
  creado_en: string;
  actualizado_en: string;
}

export interface Obra {
  id: string;
  nombre: string;
  direccion: string;
  descripcion?: string;
  fecha_inicio: string;
  fecha_fin_estimada: string;
  fecha_fin_real?: string;
  responsable_id: string;
  estado: 'pendiente' | 'en_progreso' | 'pausada' | 'completada' | 'cancelada';
  presupuesto?: number;
  porcentaje_avance: number;
  creado_por: string;
  creado_en: string;
  actualizado_en: string;
  responsable?: Usuario;
}

export interface Etapa {
  id: string;
  obra_id: string;
  nombre: string;
  descripcion?: string;
  fecha_inicio: string;
  fecha_fin_estimada: string;
  fecha_fin_real?: string;
  porcentaje_avance: number;
  estado: 'pendiente' | 'en_progreso' | 'completada' | 'atrasada';
  creado_por: string;
  creado_en: string;
  actualizado_en: string;
  obra?: Obra;
  tareas?: Tarea[];
}

export interface Tarea {
  id: string;
  etapa_id: string;
  nombre: string;
  descripcion?: string;
  responsable_id: string;
  fecha_inicio: string;
  fecha_fin_estimada: string;
  fecha_fin_real?: string;
  estado: 'pendiente' | 'en_progreso' | 'completada' | 'atrasada';
  prioridad: 'baja' | 'media' | 'alta';
  porcentaje_avance: number;
  creado_por: string;
  creado_en: string;
  actualizado_en: string;
  etapa?: Etapa;
  responsable?: Usuario;
  avances?: AvanceTarea[];
}

export interface AvanceTarea {
  id: string;
  tarea_id: string;
  descripcion: string;
  porcentaje_avance: number;
  creado_por: string;
  creado_en: string;
  tarea?: Tarea;
  usuario?: Usuario;
  documentos?: Documento[];
}

export interface Documento {
  id: string;
  nombre: string;
  descripcion?: string;
  url: string;
  tipo: string;
  tamaño: number;
  entidad_tipo: 'obra' | 'etapa' | 'tarea' | 'avance';
  entidad_id: string;
  subido_por: string;
  creado_en: string;
  usuario?: Usuario;
}

export type EstadoObra = Obra['estado'];
export type EstadoEtapa = Etapa['estado'];
export type EstadoTarea = Tarea['estado'];
export type PrioridadTarea = Tarea['prioridad'];
export type RolUsuario = Usuario['rol'];

export interface FiltroObras {
  estado?: EstadoObra[];
  responsable_id?: string;
  fecha_inicio_desde?: string;
  fecha_inicio_hasta?: string;
  presupuesto_min?: number;
  presupuesto_max?: number;
  ordenar_por?: 'fecha_inicio' | 'nombre' | 'estado' | 'porcentaje_avence';
  orden?: 'asc' | 'desc';
  busqueda?: string;
}
