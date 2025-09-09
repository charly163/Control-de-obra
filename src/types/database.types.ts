export type Database = {
  public: {
    Tables: {
      obras: {
        Row: {
          id: string;
          nombre: string;
          direccion: string;
          fecha_inicio: string;
          fecha_fin: string | null;
          responsable_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Obras, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Obras, 'id' | 'created_at'>> & { updated_at?: string };
      };
      etapas: {
        Row: {
          id: string;
          obra_id: string;
          nombre: string;
          descripcion: string | null;
          fecha_inicio: string;
          fecha_fin: string | null;
          estado: 'pendiente' | 'en_progreso' | 'completada';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Etapas, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Etapas, 'id' | 'created_at'>> & { updated_at?: string };
      };
      tareas: {
        Row: {
          id: string;
          etapa_id: string;
          nombre: string;
          descripcion: string | null;
          responsable_id: string;
          fecha_inicio: string;
          fecha_fin: string | null;
          estado: 'pendiente' | 'en_progreso' | 'completada';
          prioridad: 'baja' | 'media' | 'alta';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Tareas, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Tareas, 'id' | 'created_at'>> & { updated_at?: string };
      };
      avances: {
        Row: {
          id: string;
          tarea_id: string;
          porcentaje: number;
          observaciones: string | null;
          fecha: string;
          created_at: string;
          created_by: string;
        };
        Insert: Omit<Avances, 'id' | 'created_at'>;
        Update: Partial<Omit<Avances, 'id' | 'created_at'>>;
      };
      documentos: {
        Row: {
          id: string;
          nombre: string;
          url: string;
          tipo: string;
          tamano: number;
          obra_id: string | null;
          etapa_id: string | null;
          tarea_id: string | null;
          created_at: string;
          created_by: string;
        };
        Insert: Omit<Documentos, 'id' | 'created_at'>;
        Update: Partial<Omit<Documentos, 'id' | 'created_at'>>;
      };
      usuarios: {
        Row: {
          id: string;
          nombre: string;
          email: string;
          telefono: string | null;
          rol: 'admin' | 'supervisor' | 'responsable';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Usuarios, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Usuarios, 'id' | 'created_at'>> & { updated_at?: string };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
};

type Obras = Database['public']['Tables']['obras']['Row'];
type Etapas = Database['public']['Tables']['etapas']['Row'];
type Tareas = Database['public']['Tables']['tareas']['Row'];
type Avances = Database['public']['Tables']['avances']['Row'];
type Documentos = Database['public']['Tables']['documentos']['Row'];
type Usuarios = Database['public']['Tables']['usuarios']['Row'];

export type { Obras, Etapas, Tareas, Avances, Documentos, Usuarios };
