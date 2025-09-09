import { Building2, ListChecks, Calendar, CheckCircle, Clock, AlertCircle, Plus } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type Etapa = {
  id: string;
  nombre: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string | null;
  estado: 'pendiente' | 'en_progreso' | 'completada' | 'en_pausa' | 'cancelada';
  progreso: number;
  tareas_totales: number;
  tareas_completadas: number;
  responsable: {
    id: string;
    nombre: string;
    avatar?: string;
  };
};

// Datos de ejemplo - reemplazar con datos de Supabase
const obra = {
  id: '1',
  nombre: 'Edificio Central',
  responsable: 'Juan Pérez',
};

const etapas: Etapa[] = [
  {
    id: 'e1',
    nombre: 'Cimentación',
    descripcion: 'Trabajos de cimentación y estructura base.',
    fecha_inicio: '2023-01-15',
    fecha_fin: '2023-03-20',
    estado: 'completada',
    progreso: 100,
    tareas_totales: 8,
    tareas_completadas: 8,
    responsable: {
      id: '1',
      nombre: 'Carlos López',
      avatar: '/avatars/01.png',
    },
  },
  {
    id: 'e2',
    nombre: 'Estructura',
    descripcion: 'Construcción de estructura principal del edificio.',
    fecha_inicio: '2023-03-21',
    fecha_fin: '2023-07-15',
    estado: 'en_progreso',
    progreso: 75,
    tareas_totales: 12,
    tareas_completadas: 9,
    responsable: {
      id: '2',
      nombre: 'María González',
      avatar: '/avatars/02.png',
    },
  },
  {
    id: 'e3',
    nombre: 'Instalaciones',
    descripcion: 'Instalaciones eléctricas, sanitarias y de climatización.',
    fecha_inicio: '2023-06-01',
    fecha_fin: '2023-10-30',
    estado: 'en_progreso',
    progreso: 30,
    tareas_totales: 15,
    tareas_completadas: 4,
    responsable: {
      id: '3',
      nombre: 'Luis Ramírez',
      avatar: '/avatars/03.png',
    },
  },
  {
    id: 'e4',
    nombre: 'Acabados',
    descripcion: 'Acabados interiores y exteriores del edificio.',
    fecha_inicio: '2023-09-01',
    fecha_fin: '2023-12-15',
    estado: 'pendiente',
    progreso: 0,
    tareas_totales: 20,
    tareas_completadas: 0,
    responsable: {
      id: '4',
      nombre: 'Sofía Rojas',
      avatar: '/avatars/04.png',
    },
  },
  {
    id: 'e5',
    nombre: 'Entrega',
    descripcion: 'Puesta a punto y entrega final al cliente.',
    fecha_inicio: '2023-12-16',
    fecha_fin: '2023-12-31',
    estado: 'pendiente',
    progreso: 0,
    tareas_totales: 5,
    tareas_completadas: 0,
    responsable: {
      id: '1',
      nombre: 'Juan Pérez',
      avatar: '/avatars/05.png',
    },
  },
];

export default function EtapasPage({ params }: { params: { id: string } }) {
  // Filtrar etapas por estado para los diferentes grupos
  const etapasCompletadas = etapas.filter(etapa => etapa.estado === 'completada');
  const etapasEnProgreso = etapas.filter(etapa => etapa.estado === 'en_progreso');
  const etapasPendientes = etapas.filter(etapa => etapa.estado === 'pendiente');
  const etapasEnPausa = etapas.filter(etapa => etapa.estado === 'en_pausa');
  const etapasCanceladas = etapas.filter(etapa => etapa.estado === 'cancelada');

  const renderEtapaCard = (etapa: Etapa) => {
    return (
      <Card key={etapa.id} className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg">
                <Link href={`/dashboard/obras/${params.id}/etapas/${etapa.id}`} className="hover:underline">
                  {etapa.nombre}
                </Link>
              </CardTitle>
              <CardDescription className="line-clamp-2">
                {etapa.descripcion}
              </CardDescription>
            </div>
            <Badge 
              variant={
                etapa.estado === 'completada' ? 'default' :
                etapa.estado === 'en_progreso' ? 'secondary' :
                etapa.estado === 'en_pausa' ? 'outline' :
                'outline'
              }
              className="ml-2 whitespace-nowrap"
            >
              {etapa.estado === 'completada' ? 'Completada' :
               etapa.estado === 'en_progreso' ? 'En progreso' :
               etapa.estado === 'en_pausa' ? 'En pausa' :
               etapa.estado === 'cancelada' ? 'Cancelada' : 'Pendiente'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pb-2">
          <div className="grid gap-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Progreso</span>
                <span className="font-medium">{etapa.progreso}%</span>
              </div>
              <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${
                    etapa.estado === 'completada' ? 'bg-green-500' :
                    etapa.estado === 'en_progreso' ? 'bg-blue-500' :
                    'bg-gray-300'
                  }`}
                  style={{ width: `${etapa.progreso}%` }}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Tareas</div>
                <div>{etapa.tareas_completadas} de {etapa.tareas_totales} completadas</div>
              </div>
              <div>
                <div className="text-muted-foreground">Fecha límite</div>
                <div>{etapa.fecha_fin ? new Date(etapa.fecha_fin).toLocaleDateString() : 'Sin fecha'}</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center">
                <div className="relative mr-2">
                  <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                    <UserIcon className="h-4 w-4 text-gray-500" />
                  </div>
                </div>
                <span>{etapa.responsable.nombre}</span>
              </div>
              <div className="text-muted-foreground">
                {etapa.fecha_inicio && new Date(etapa.fecha_inicio).toLocaleDateString()}
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between pt-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/obras/${params.id}/etapas/${etapa.id}`}>
              Ver detalles
            </Link>
          </Button>
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            {etapa.tareas_totales - etapa.tareas_completadas} pendientes
          </Badge>
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Etapas de la Obra</h1>
          <p className="text-muted-foreground">
            Gestión de etapas para <span className="font-medium">{obra.nombre}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/obras/${params.id}`}>
              Volver a la obra
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/dashboard/obras/${params.id}/etapas/nueva`}>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Etapa
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Etapas en Progreso */}
        {etapasEnProgreso.length > 0 && (
          <div>
            <div className="flex items-center mb-4">
              <div className="h-5 w-1 bg-blue-500 rounded-full mr-2"></div>
              <h2 className="text-lg font-semibold">En Progreso</h2>
              <span className="ml-2 text-sm text-muted-foreground">
                {etapasEnProgreso.length} {etapasEnProgreso.length === 1 ? 'etapa' : 'etapas'}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {etapasEnProgreso.map(etapa => renderEtapaCard(etapa))}
            </div>
          </div>
        )}

        {/* Etapas Pendientes */}
        {etapasPendientes.length > 0 && (
          <div>
            <div className="flex items-center mb-4 mt-8">
              <div className="h-5 w-1 bg-gray-400 rounded-full mr-2"></div>
              <h2 className="text-lg font-semibold">Pendientes</h2>
              <span className="ml-2 text-sm text-muted-foreground">
                {etapasPendientes.length} {etapasPendientes.length === 1 ? 'etapa' : 'etapas'}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {etapasPendientes.map(etapa => renderEtapaCard(etapa))}
            </div>
          </div>
        )}

        {/* Etapas en Pausa */}
        {etapasEnPausa.length > 0 && (
          <div>
            <div className="flex items-center mb-4 mt-8">
              <div className="h-5 w-1 bg-yellow-500 rounded-full mr-2"></div>
              <h2 className="text-lg font-semibold">En Pausa</h2>
              <span className="ml-2 text-sm text-muted-foreground">
                {etapasEnPausa.length} {etapasEnPausa.length === 1 ? 'etapa' : 'etapas'}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {etapasEnPausa.map(etapa => renderEtapaCard(etapa))}
            </div>
          </div>
        )}

        {/* Etapas Completadas */}
        {etapasCompletadas.length > 0 && (
          <div>
            <div className="flex items-center mb-4 mt-8">
              <div className="h-5 w-1 bg-green-500 rounded-full mr-2"></div>
              <h2 className="text-lg font-semibold">Completadas</h2>
              <span className="ml-2 text-sm text-muted-foreground">
                {etapasCompletadas.length} {etapasCompletadas.length === 1 ? 'etapa' : 'etapas'}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {etapasCompletadas.map(etapa => renderEtapaCard(etapa))}
            </div>
          </div>
        )}

        {/* Etapas Canceladas */}
        {etapasCanceladas.length > 0 && (
          <div>
            <div className="flex items-center mb-4 mt-8">
              <div className="h-5 w-1 bg-red-500 rounded-full mr-2"></div>
              <h2 className="text-lg font-semibold">Canceladas</h2>
              <span className="ml-2 text-sm text-muted-foreground">
                {etapasCanceladas.length} {etapasCanceladas.length === 1 ? 'etapa' : 'etapas'}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {etapasCanceladas.map(etapa => renderEtapaCard(etapa))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Componente de ícono de usuario simple
function UserIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
