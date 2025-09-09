'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Plus, 
  ArrowLeft, 
  Pencil, 
  Trash2, 
  Check, 
  Clock as ClockIcon,
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  FileText 
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Datos de ejemplo - reemplazar con datos de Supabase
const tarea = {
  id: 't7',
  nombre: 'Colocación de armaduras P1',
  descripcion: 'Colocación y atado de armaduras para columnas y vigas de primer piso según planos estructurales. Se debe seguir el procedimiento estándar de seguridad y control de calidad.',
  fecha_inicio: '2023-05-10',
  fecha_fin: '2023-05-25',
  fecha_fin_real: null,
  estado: 'en_progreso',
  progreso: 80,
  prioridad: 'alta',
  responsable: {
    id: '3',
    nombre: 'Luis Ramírez',
    email: 'luis@ejemplo.com',
    telefono: '+54 9 11 3456-7890',
    avatar: '/avatars/03.png',
  },
  documentos: [
    { id: 'd1', nombre: 'Planos Estructurales P1.pdf', tipo: 'pdf', fecha: '2023-05-05', tamaño: '1.8 MB' },
    { id: 'd2', nombre: 'Especificaciones Técnicas.pdf', tipo: 'pdf', fecha: '2023-05-03', tamaño: '2.1 MB' },
  ],
  comentarios: [
    {
      id: 'c1',
      fecha: '2023-05-12T10:30:00',
      mensaje: 'Se completó el 50% de las armaduras del lado norte.',
      usuario: {
        id: '3',
        nombre: 'Luis Ramírez',
        avatar: '/avatars/03.png',
      },
    },
    {
      id: 'c2',
      fecha: '2023-05-15T16:45:00',
      mensaje: 'Se encontró una discrepancia en los planos. Se contactó al ingeniero para aclaración.',
      usuario: {
        id: '2',
        nombre: 'María González',
        avatar: '/avatars/02.png',
      },
    },
  ],
  avances: [
    { id: 'a1', fecha: '2023-05-10', descripcion: 'Inicio de tarea', porcentaje: 0, usuario: 'Luis Ramírez' },
    { id: 'a2', fecha: '2023-05-12', descripcion: 'Completado 50% del lado norte', porcentaje: 50, usuario: 'Luis Ramírez' },
    { id: 'a3', fecha: '2023-05-15', descripcion: 'Resuelto problema con planos', porcentaje: 60, usuario: 'María González' },
    { id: 'a4', fecha: '2023-05-18', descripcion: 'Avance al 80%', porcentaje: 80, usuario: 'Luis Ramírez' },
  ],
};

const obra = {
  id: '1',
  nombre: 'Edificio Central',
  direccion: 'Av. Principal 123, Ciudad',
};

const etapa = {
  id: 'e2',
  nombre: 'Estructura',
  estado: 'en_progreso',
};

export default function TareaDetailPage({ params }: { params: { id: string; etapaId: string; tareaId: string } }) {
  const router = useRouter();
  
  // Calcular días restantes
  const hoy = new Date();
  const fechaFin = new Date(tarea.fecha_fin);
  const diasRestantes = Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  const estaAtrasada = diasRestantes < 0 && tarea.estado !== 'completada';
  
  // Calcular porcentaje de tiempo transcurrido
  const fechaInicio = new Date(tarea.fecha_inicio);
  const porcentajeTiempo = Math.min(100, Math.max(0, 
    ((hoy.getTime() - fechaInicio.getTime()) / 
     (fechaFin.getTime() - fechaInicio.getTime())) * 100
  ));

  const getEstadoBadge = () => {
    switch (tarea.estado) {
      case 'completada':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="h-3 w-3 mr-1" /> Completada</Badge>;
      case 'en_progreso':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><ClockIcon className="h-3 w-3 mr-1" /> En progreso</Badge>;
      case 'pendiente':
        return <Badge variant="outline">Pendiente</Badge>;
      case 'en_pausa':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><AlertTriangle className="h-3 w-3 mr-1" /> En pausa</Badge>;
      default:
        return <Badge variant="outline">{tarea.estado}</Badge>;
    }
  };

  const getPrioridadBadge = () => {
    switch (tarea.prioridad) {
      case 'alta':
        return <Badge variant="destructive">Alta prioridad</Badge>;
      case 'media':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Prioridad media</Badge>;
      case 'baja':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Baja prioridad</Badge>;
      default:
        return <Badge variant="outline">{tarea.prioridad}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href={`/dashboard/obras/${params.id}`} className="hover:underline flex items-center">
              <ArrowLeft className="h-3 w-3 mr-1" /> Obra
            </Link>
            <span>/</span>
            <Link href={`/dashboard/obras/${params.id}/etapas`} className="hover:underline">
              Etapas
            </Link>
            <span>/</span>
            <Link href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}`} className="hover:underline">
              {etapa.nombre}
            </Link>
            <span>/</span>
            <span className="text-foreground">Tarea</span>
          </div>
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold tracking-tight">{tarea.nombre}</h1>
            {getEstadoBadge()}
            {getPrioridadBadge()}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}`}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Volver
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}/tareas/${params.tareaId}/editar`}>
              <Pencil className="mr-2 h-4 w-4" /> Editar
            </Link>
          </Button>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Progreso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tarea.progreso}%</div>
            <Progress value={tarea.progreso} className="h-2 mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Tiempo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {estaAtrasada 
                ? `+${Math.abs(diasRestantes)} días de retraso` 
                : `${diasRestantes} días restantes`}
            </div>
            <Progress 
              value={porcentajeTiempo} 
              className={`h-2 mt-2 ${porcentajeTiempo > 100 ? 'bg-destructive' : ''}`} 
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Responsable</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={tarea.responsable.avatar} alt={tarea.responsable.nombre} />
                <AvatarFallback>{tarea.responsable.nombre.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{tarea.responsable.nombre}</p>
                <p className="text-sm text-muted-foreground">{tarea.responsable.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Fechas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Inicio:</span>
              <span className="text-sm font-medium">
                {new Date(tarea.fecha_inicio).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Fin estimado:</span>
              <span className="text-sm font-medium">
                {new Date(tarea.fecha_fin).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contenido principal */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Columna izquierda - Descripción y documentos */}
        <div className="lg:col-span-2 space-y-6">
          {/* Descripción */}
          <Card>
            <CardHeader>
              <CardTitle>Descripción</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-line">
                {tarea.descripcion}
              </p>
            </CardContent>
          </Card>

          {/* Documentos */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Documentos</CardTitle>
                <CardDescription>Documentos adjuntos a esta tarea</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Plus className="mr-2 h-4 w-4" /> Subir
              </Button>
            </CardHeader>
            <CardContent>
              {tarea.documentos.length > 0 ? (
                <div className="space-y-2">
                  {tarea.documentos.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50">
                      <div className="flex items-center space-x-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{doc.nombre}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.tamaño} • {new Date(doc.fecha).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" x2="12" y1="15" y2="3" />
                        </svg>
                        <span className="sr-only">Descargar</span>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <FileText className="h-10 w-10 text-muted-foreground mb-2" />
                  <h3 className="text-lg font-medium">No hay documentos</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Sube planos, imágenes u otros archivos relevantes para esta tarea.
                  </p>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" /> Subir documento
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Comentarios */}
          <Card>
            <CardHeader>
              <CardTitle>Comentarios</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tarea.comentarios.map((comentario) => (
                  <div key={comentario.id} className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={comentario.usuario.avatar} alt={comentario.usuario.nombre} />
                      <AvatarFallback>{comentario.usuario.nombre.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium">{comentario.usuario.nombre}</h4>
                        <span className="text-xs text-muted-foreground">
                          {new Date(comentario.fecha).toLocaleString('es-ES', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {comentario.mensaje}
                      </p>
                    </div>
                  </div>
                ))}
                
                <div className="pt-4 border-t">
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>TU</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <Textarea
                        placeholder="Escribe un comentario..."
                        className="min-h-[80px]"
                      />
                      <div className="flex justify-end">
                        <Button size="sm">Comentar</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Columna derecha - Acciones y avances */}
        <div className="space-y-6">
          {/* Acciones rápidas */}
          <Card>
            <CardHeader>
              <CardTitle>Acciones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {tarea.estado !== 'completada' && (
                <Button variant="outline" className="w-full justify-start" size="lg">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Marcar como completada
                </Button>
              )}
              
              <Button variant="outline" className="w-full justify-start" size="lg">
                <Plus className="mr-2 h-4 w-4" />
                Registrar avance
              </Button>
              
              <Button variant="outline" className="w-full justify-start" size="lg">
                <Clock className="mr-2 h-4 w-4" />
                {tarea.estado === 'en_pausa' ? 'Reanudar tarea' : 'Pausar tarea'}
              </Button>
              
              <Button variant="outline" className="w-full justify-start text-destructive" size="lg">
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar tarea
              </Button>
            </CardContent>
          </Card>

          {/* Historial de avances */}
          <Card>
            <CardHeader>
              <CardTitle>Historial de avances</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tarea.avances.map((avance, index) => (
                  <div key={avance.id} className="relative">
                    {index !== tarea.avances.length - 1 && (
                      <div className="absolute left-5 top-5 -bottom-6 w-0.5 bg-muted" />
                    )}
                    <div className="relative flex items-start">
                      <div className="bg-primary text-primary-foreground rounded-full p-1.5 flex-shrink-0">
                        <CheckCircle className="h-4 w-4" />
                      </div>
                      <div className="ml-4 flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">
                            {avance.porcentaje}% de avance registrado
                          </h4>
                          <span className="text-sm text-muted-foreground">
                            {new Date(avance.fecha).toLocaleDateString('es-ES', { 
                              day: 'numeric', 
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {avance.descripcion}
                        </p>
                        <div className="mt-2 flex items-center text-sm">
                          <span className="text-muted-foreground">Por:</span>
                          <span className="ml-1 font-medium">{avance.usuario}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
