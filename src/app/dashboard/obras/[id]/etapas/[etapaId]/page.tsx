'use client';

import { Building2, Calendar, CheckCircle, Clock, AlertCircle, ListChecks, Users, FileText, AlertTriangle, ChevronLeft, ChevronRight, Pencil, Trash2, Plus } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

// Datos de ejemplo - reemplazar con datos de Supabase
const obra = {
  id: '1',
  nombre: 'Edificio Central',
  direccion: 'Av. Principal 123, Ciudad',
};

const etapa = {
  id: 'e2',
  nombre: 'Estructura',
  descripcion: 'Construcción de la estructura principal del edificio, incluyendo columnas, vigas y losas de cada nivel. Esta etapa es crítica para la integridad estructural de todo el proyecto.',
  fecha_inicio: '2023-03-21',
  fecha_fin: '2023-07-15',
  fecha_fin_real: null,
  estado: 'en_progreso',
  progreso: 75,
  tareas_totales: 12,
  tareas_completadas: 9,
  presupuesto_asignado: 1250000,
  costo_actual: 875000,
  responsable: {
    id: '2',
    nombre: 'María González',
    email: 'maria@ejemplo.com',
    telefono: '+54 9 11 2345-6789',
    rol: 'Jefa de Obra',
    avatar: '/avatars/02.png',
  },
  documentos: [
    { id: 'd1', nombre: 'Planos Estructurales.pdf', tipo: 'pdf', fecha: '2023-03-15', tamaño: '2.4 MB' },
    { id: 'd2', nombre: 'Memoria de Cálculo.pdf', tipo: 'pdf', fecha: '2023-03-10', tamaño: '1.8 MB' },
    { id: 'd3', nombre: 'Fotos Avance 1.jpg', tipo: 'imagen', fecha: '2023-04-05', tamaño: '4.2 MB' },
  ],
  avances: [
    { id: 'a1', fecha: '2023-04-10', descripcion: 'Inicio de cimentación', porcentaje: 10, usuario: 'Carlos López' },
    { id: 'a2', fecha: '2023-05-22', descripcion: 'Completado primer nivel', porcentaje: 30, usuario: 'María González' },
    { id: 'a3', fecha: '2023-06-15', descripcion: 'Estructura al 50%', porcentaje: 50, usuario: 'María González' },
    { id: 'a4', fecha: '2023-06-30', descripcion: 'Avance en segundo nivel', porcentaje: 75, usuario: 'María González' },
  ],
};

const tareas = [
  { 
    id: 't1', 
    nombre: 'Colocación de armaduras planta baja', 
    descripcion: 'Colocación y atado de armaduras para columnas y vigas de planta baja según planos estructurales.',
    fecha_inicio: '2023-03-21',
    fecha_fin: '2023-04-05',
    estado: 'completada',
    prioridad: 'alta',
    responsable: { id: '3', nombre: 'Luis Ramírez' },
    progreso: 100,
  },
  { 
    id: 't2', 
    nombre: 'Habilitado de columnas PB', 
    descripcion: 'Habilitado y montaje de encofrados para columnas de planta baja.',
    fecha_inicio: '2023-03-25',
    fecha_fin: '2023-04-10',
    estado: 'completada',
    prioridad: 'alta',
    responsable: { id: '3', nombre: 'Luis Ramírez' },
    progreso: 100,
  },
  { 
    id: 't3', 
    nombre: 'Hormigonado columnas PB', 
    descripcion: 'Vertido de hormigón en columnas de planta baja con resistencia H-21.',
    fecha_inicio: '2023-04-03',
    fecha_fin: '2023-04-15',
    estado: 'completada',
    prioridad: 'alta',
    responsable: { id: '4', nombre: 'Ana Martínez' },
    progreso: 100,
  },
  { 
    id: 't7', 
    nombre: 'Colocación de armaduras P1', 
    descripcion: 'Colocación y atado de armaduras para columnas y vigas de primer piso.',
    fecha_inicio: '2023-05-10',
    fecha_fin: '2023-05-25',
    estado: 'en_progreso',
    prioridad: 'alta',
    responsable: { id: '3', nombre: 'Luis Ramírez' },
    progreso: 80,
  },
  { 
    id: 't8', 
    nombre: 'Habilitado de columnas P1', 
    descripcion: 'Habilitado y montaje de encofrados para columnas de primer piso.',
    fecha_inicio: '2023-05-15',
    fecha_fin: '2023-05-30',
    estado: 'en_progreso',
    prioridad: 'alta',
    responsable: { id: '3', nombre: 'Luis Ramírez' },
    progreso: 60,
  },
  { 
    id: 't9', 
    nombre: 'Hormigonado columnas P1', 
    descripcion: 'Vertido de hormigón en columnas de primer piso con resistencia H-21.',
    fecha_inicio: '2023-05-20',
    fecha_fin: '2023-06-05',
    estado: 'pendiente',
    prioridad: 'alta',
    responsable: { id: '4', nombre: 'Ana Martínez' },
    progreso: 0,
  },
];

export default function EtapaDetailPage({ params }: { params: { id: string; etapaId: string } }) {
  // Filtrar tareas por estado
  const tareasCompletadas = tareas.filter(t => t.estado === 'completada');
  const tareasEnProgreso = tareas.filter(t => t.estado === 'en_progreso');
  const tareasPendientes = tareas.filter(t => t.estado === 'pendiente');
  const tareasAtrasadas = tareas.filter(t => 
    t.estado !== 'completada' && 
    new Date(t.fecha_fin) < new Date()
  );

  // Calcular días restantes
  const hoy = new Date();
  const fechaFin = new Date(etapa.fecha_fin);
  const diasRestantes = Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  const estaAtrasada = diasRestantes < 0;
  const porcentajeDiasTranscurridos = Math.min(100, Math.max(0, 
    ((hoy.getTime() - new Date(etapa.fecha_inicio).getTime()) / 
     (fechaFin.getTime() - new Date(etapa.fecha_inicio).getTime())) * 100
  ));

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link href={`/dashboard/obras/${params.id}`} className="text-sm text-muted-foreground hover:underline flex items-center">
              <ChevronLeft className="h-4 w-4 mr-1" /> Volver a la obra
            </Link>
            <span className="text-muted-foreground">/</span>
            <Link href={`/dashboard/obras/${params.id}/etapas`} className="text-sm text-muted-foreground hover:underline">
              Etapas
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold tracking-tight">{etapa.nombre}</h1>
            <Badge 
              variant={
                etapa.estado === 'completada' ? 'default' :
                etapa.estado === 'en_progreso' ? 'secondary' :
                'outline'
              }
            >
              {etapa.estado === 'completada' ? 'Completada' :
               etapa.estado === 'en_progreso' ? 'En progreso' :
               'Pendiente'}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            {obra.nombre} • {obra.direccion}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/obras/${params.id}/etapas`}>
              <ChevronLeft className="mr-2 h-4 w-4" /> Volver
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}/editar`}>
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
            <div className="text-2xl font-bold">{etapa.progreso}%</div>
            <Progress value={etapa.progreso} className="h-2 mt-2" />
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
              value={porcentajeDiasTranscurridos} 
              className={`h-2 mt-2 ${porcentajeDiasTranscurridos > 100 ? 'bg-destructive' : ''}`} 
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Tareas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {etapa.tareas_completadas} / {etapa.tareas_totales}
            </div>
            <div className="text-sm text-muted-foreground">
              {Math.round((etapa.tareas_completadas / etapa.tareas_totales) * 100)}% completado
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Presupuesto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${etapa.costo_actual.toLocaleString()}
              <span className="text-sm font-normal text-muted-foreground"> / ${etapa.presupuesto_asignado.toLocaleString()}</span>
            </div>
            <div className="text-sm">
              {Math.round((etapa.costo_actual / etapa.presupuesto_asignado) * 100)}% del presupuesto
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
              <p className="text-muted-foreground">
                {etapa.descripcion}
              </p>
              
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 text-muted-foreground mr-2" />
                  <div>
                    <p className="text-sm text-muted-foreground">Fecha de inicio</p>
                    <p className="font-medium">
                      {new Date(etapa.fecha_inicio).toLocaleDateString('es-ES', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-muted-foreground mr-2" />
                  <div>
                    <p className="text-sm text-muted-foreground">Fecha de finalización</p>
                    <p className="font-medium">
                      {etapa.fecha_fin 
                        ? new Date(etapa.fecha_fin).toLocaleDateString('es-ES', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })
                        : 'Sin fecha definida'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documentos */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Documentos</CardTitle>
                <CardDescription>Documentos adjuntos a esta etapa</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Plus className="mr-2 h-4 w-4" /> Subir
              </Button>
            </CardHeader>
            <CardContent>
              {etapa.documentos.length > 0 ? (
                <div className="space-y-2">
                  {etapa.documentos.map((doc) => (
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
                    Sube planos, imágenes u otros archivos relevantes para esta etapa.
                  </p>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" /> Subir documento
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Columna derecha - Responsable y tareas */}
        <div className="space-y-6">
          {/* Responsable */}
          <Card>
            <CardHeader>
              <CardTitle>Responsable</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={etapa.responsable.avatar} alt={etapa.responsable.nombre} />
                  <AvatarFallback>
                    {etapa.responsable.nombre
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-medium">{etapa.responsable.nombre}</h4>
                  <p className="text-sm text-muted-foreground">{etapa.responsable.rol}</p>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm">
                      <a href={`mailto:${etapa.responsable.email}`} className="text-primary hover:underline">
                        {etapa.responsable.email}
                      </a>
                    </p>
                    <p className="text-sm">
                      <a href={`tel:${etapa.responsable.telefono}`} className="text-muted-foreground hover:underline">
                        {etapa.responsable.telefono}
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tareas */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Tareas</CardTitle>
                <CardDescription>
                  {etapa.tareas_completadas} de {etapa.tareas_totales} tareas completadas
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}/tareas/nueva`}>
                  <Plus className="mr-2 h-4 w-4" /> Nueva
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="todas" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="todas">Todas</TabsTrigger>
                  <TabsTrigger value="en-progreso">En progreso</TabsTrigger>
                  <TabsTrigger value="completadas">Completadas</TabsTrigger>
                </TabsList>
                
                <TabsContent value="todas" className="space-y-2 mt-4">
                  {tareas.length > 0 ? (
                    <div className="space-y-2">
                      {tareas.map((tarea) => (
                        <div key={tarea.id} className="border rounded-md p-3 hover:bg-muted/50">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium">
                                <Link 
                                  href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}/tareas/${tarea.id}`}
                                  className="hover:underline"
                                >
                                  {tarea.nombre}
                                </Link>
                              </h4>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {tarea.descripcion}
                              </p>
                            </div>
                            <Badge 
                              variant={
                                tarea.estado === 'completada' ? 'default' :
                                tarea.estado === 'en_progreso' ? 'secondary' : 'outline'
                              }
                              className="ml-2 whitespace-nowrap"
                            >
                              {tarea.estado === 'completada' ? 'Completada' :
                               tarea.estado === 'en_progreso' ? 'En progreso' : 'Pendiente'}
                            </Badge>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                            <span>{tarea.responsable.nombre}</span>
                            <span>
                              {new Date(tarea.fecha_inicio).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} - 
                              {new Date(tarea.fecha_fin).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                            </span>
                          </div>
                          {tarea.estado !== 'completada' && (
                            <Progress value={tarea.progreso} className="h-2 mt-2" />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No hay tareas registradas para esta etapa.
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="en-progreso" className="space-y-2 mt-4">
                  {tareasEnProgreso.length > 0 ? (
                    <div className="space-y-2">
                      {tareasEnProgreso.map((tarea) => (
                        <div key={tarea.id} className="border rounded-md p-3 hover:bg-muted/50">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium">{tarea.nombre}</h4>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {tarea.descripcion}
                              </p>
                            </div>
                            <Badge variant="secondary" className="ml-2 whitespace-nowrap">
                              En progreso
                            </Badge>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                            <span>{tarea.responsable.nombre}</span>
                            <span>
                              {new Date(tarea.fecha_inicio).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} - 
                              {new Date(tarea.fecha_fin).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                            </span>
                          </div>
                          <Progress value={tarea.progreso} className="h-2 mt-2" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No hay tareas en progreso.
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="completadas" className="space-y-2 mt-4">
                  {tareasCompletadas.length > 0 ? (
                    <div className="space-y-2">
                      {tareasCompletadas.map((tarea) => (
                        <div key={tarea.id} className="border rounded-md p-3 hover:bg-muted/50">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium">{tarea.nombre}</h4>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {tarea.descripcion}
                              </p>
                            </div>
                            <Badge variant="default" className="ml-2 whitespace-nowrap">
                              Completada
                            </Badge>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                            <span>{tarea.responsable.nombre}</span>
                            <span>
                              {new Date(tarea.fecha_inicio).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} - 
                              {new Date(tarea.fecha_fin).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No hay tareas completadas.
                    </div>
                  )}
                </TabsContent>
              </Tabs>
              
              <div className="mt-4">
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}/tareas`}>
                    Ver todas las tareas
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Sección de avances */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Avances</CardTitle>
              <CardDescription>Registro de avances de esta etapa</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Plus className="mr-2 h-4 w-4" /> Registrar avance
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {etapa.avances.length > 0 ? (
            <div className="space-y-6">
              {etapa.avances.map((avance, index) => (
                <div key={avance.id} className="relative">
                  {index !== etapa.avances.length - 1 && (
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
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {avance.descripcion}
                      </p>
                      <div className="mt-2 flex items-center text-sm">
                        <span className="text-muted-foreground">Registrado por:</span>
                        <span className="ml-1 font-medium">{avance.usuario}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No hay avances registrados para esta etapa.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
