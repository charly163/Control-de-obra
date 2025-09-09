import { notFound } from 'next/navigation';
import { Building2, Calendar, MapPin, User, ListChecks, Clock, CheckCircle, AlertCircle, Plus, FileText, Upload } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Datos de ejemplo - reemplazar con datos de Supabase
const obras = [
  {
    id: '1',
    nombre: 'Edificio Central',
    direccion: 'Av. Principal 123',
    descripcion: 'Edificio de oficinas de 10 pisos con estacionamiento subterráneo.',
    fecha_inicio: '2023-01-15',
    fecha_fin: '2023-12-31',
    estado: 'En progreso',
    progreso: 65,
    responsable: { id: '1', nombre: 'Juan Pérez', email: 'juan@ejemplo.com' },
    presupuesto: 2500000,
    etapas: [
      {
        id: 'e1',
        nombre: 'Cimentación',
        descripcion: 'Trabajos de cimentación y estructura base.',
        fecha_inicio: '2023-01-15',
        fecha_fin: '2023-03-20',
        estado: 'Completada',
        progreso: 100,
        tareas: [
          { id: 't1', nombre: 'Excavación', estado: 'Completada', prioridad: 'Alta', fecha_vencimiento: '2023-02-10', responsable: 'Carlos López' },
          { id: 't2', nombre: 'Habilitación de armaduras', estado: 'Completada', prioridad: 'Alta', fecha_vencimiento: '2023-03-01', responsable: 'Ana Martínez' },
          { id: 't3', nombre: 'Hormigonado', estado: 'Completada', prioridad: 'Alta', fecha_vencimiento: '2023-03-20', responsable: 'Carlos López' },
        ]
      },
      {
        id: 'e2',
        nombre: 'Estructura',
        descripcion: 'Construcción de estructura principal.',
        fecha_inicio: '2023-03-21',
        fecha_fin: '2023-07-15',
        estado: 'En progreso',
        progreso: 80,
        tareas: [
          { id: 't4', nombre: 'Estructura planta baja', estado: 'Completada', prioridad: 'Alta', fecha_vencimiento: '2023-04-15', responsable: 'María González' },
          { id: 't5', nombre: 'Estructura pisos 1-5', estado: 'En progreso', prioridad: 'Media', fecha_vencimiento: '2023-06-30', responsable: 'María González' },
          { id: 't6', nombre: 'Estructura pisos 6-10', estado: 'Pendiente', prioridad: 'Media', fecha_vencimiento: '2023-07-15', responsable: 'Pedro Sánchez' },
        ]
      },
      {
        id: 'e3',
        nombre: 'Instalaciones',
        descripcion: 'Instalaciones eléctricas, sanitarias y de climatización.',
        fecha_inicio: '2023-06-01',
        fecha_fin: '2023-10-30',
        estado: 'En progreso',
        progreso: 30,
        tareas: [
          { id: 't7', nombre: 'Instalación eléctrica baja', estado: 'En progreso', prioridad: 'Media', fecha_vencimiento: '2023-08-15', responsable: 'Luis Ramírez' },
          { id: 't8', nombre: 'Instalación sanitaria', estado: 'Pendiente', prioridad: 'Baja', fecha_vencimiento: '2023-09-30', responsable: 'Laura Méndez' },
          { id: 't9', nombre: 'Instalación de climatización', estado: 'Pendiente', prioridad: 'Media', fecha_vencimiento: '2023-10-30', responsable: 'Roberto Castro' },
        ]
      },
      {
        id: 'e4',
        nombre: 'Acabados',
        descripcion: 'Acabados interiores y exteriores.',
        fecha_inicio: '2023-09-01',
        fecha_fin: '2023-12-15',
        estado: 'Pendiente',
        progreso: 0,
        tareas: [
          { id: 't10', nombre: 'Pintura interior', estado: 'Pendiente', prioridad: 'Baja', fecha_vencimiento: '2023-11-15', responsable: 'Sofía Rojas' },
          { id: 't11', nombre: 'Pisos y enchapes', estado: 'Pendiente', prioridad: 'Media', fecha_vencimiento: '2023-12-01', responsable: 'Diego Morales' },
          { id: 't12', nombre: 'Instalación de puertas y ventanas', estado: 'Pendiente', prioridad: 'Media', fecha_vencimiento: '2023-12-15', responsable: 'Carolina Vargas' },
        ]
      },
      {
        id: 'e5',
        nombre: 'Entrega',
        descripcion: 'Puesta a punto y entrega final.',
        fecha_inicio: '2023-12-16',
        fecha_fin: '2023-12-31',
        estado: 'Pendiente',
        progreso: 0,
        tareas: [
          { id: 't13', nombre: 'Limpieza final', estado: 'Pendiente', prioridad: 'Baja', fecha_vencimiento: '2023-12-20', responsable: 'Sofía Rojas' },
          { id: 't14', nombre: 'Inspección final', estado: 'Pendiente', prioridad: 'Alta', fecha_vencimiento: '2023-12-25', responsable: 'Juan Pérez' },
          { id: 't15', nombre: 'Entrega al cliente', estado: 'Pendiente', prioridad: 'Alta', fecha_vencimiento: '2023-12-31', responsable: 'Juan Pérez' },
        ]
      }
    ]
  }
];

export default function ObraDetailPage({ params }: { params: { id: string } }) {
  const obra = obras.find(o => o.id === params.id);
  
  if (!obra) {
    notFound();
  }

  const tareasPendientes = obra.etapas.flatMap(etapa => 
    etapa.tareas.filter(tarea => tarea.estado !== 'Completada')
  ).sort((a, b) => new Date(a.fecha_vencimiento).getTime() - new Date(b.fecha_vencimiento).getTime());

  const tareasCompletadas = obra.etapas.flatMap(etapa => 
    etapa.tareas.filter(tarea => tarea.estado === 'Completada')
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{obra.nombre}</h1>
          <p className="text-muted-foreground">
            Detalles y seguimiento de la obra
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/obras">Volver</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/dashboard/obras/${obra.id}/editar`}>Editar</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Progreso General</CardDescription>
            <CardTitle className="text-4xl">{obra.progreso}%</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-2 w-full rounded-full bg-gray-200">
              <div 
                className={`h-full rounded-full ${
                  obra.progreso === 100 ? 'bg-green-500' : 'bg-blue-500'
                }`} 
                style={{ width: `${obra.progreso}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Fecha de Inicio</CardDescription>
            <CardTitle className="text-xl">
              <div className="flex items-center">
                <Calendar className="mr-2 h-5 w-5 text-muted-foreground" />
                {new Date(obra.fecha_inicio).toLocaleDateString()}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              {obra.fecha_fin 
                ? `Finalización prevista: ${new Date(obra.fecha_fin).toLocaleDateString()}`
                : 'Sin fecha de finalización definida'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Responsable</CardDescription>
            <CardTitle className="text-xl">
              <div className="flex items-center">
                <User className="mr-2 h-5 w-5 text-muted-foreground" />
                {obra.responsable.nombre}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              {obra.responsable.email}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Información General</CardTitle>
              <CardDescription>Detalles de la obra</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Dirección</h3>
                <p className="flex items-center">
                  <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
                  {obra.direccion}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Presupuesto</h3>
                <p>${obra.presupuesto?.toLocaleString() || 'No definido'}</p>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Descripción</h3>
              <p className="whitespace-pre-line">{obra.descripcion || 'Sin descripción'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="etapas" className="space-y-4">
        <TabsList>
          <TabsTrigger value="etapas">Etapas</TabsTrigger>
          <TabsTrigger value="tareas">Tareas Pendientes</TabsTrigger>
          <TabsTrigger value="completadas">Tareas Completadas</TabsTrigger>
          <TabsTrigger value="documentos">Documentos</TabsTrigger>
        </TabsList>
        
        <TabsContent value="etapas" className="space-y-4">
          <div className="space-y-4">
            {obra.etapas.map((etapa) => (
              <Card key={etapa.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{etapa.nombre}</CardTitle>
                      <CardDescription>{etapa.descripcion}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        etapa.estado === 'Completada' 
                          ? 'bg-green-100 text-green-800' 
                          : etapa.estado === 'En progreso'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {etapa.estado}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {etapa.progreso}%
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>
                        {new Date(etapa.fecha_inicio).toLocaleDateString()}
                      </span>
                      <span>—</span>
                      <span>
                        {etapa.fecha_fin ? new Date(etapa.fecha_fin).toLocaleDateString() : 'En curso'}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div 
                        className={`h-full rounded-full ${
                          etapa.progreso === 100 ? 'bg-green-500' : 'bg-blue-500'
                        }`} 
                        style={{ width: `${etapa.progreso}%` }}
                      />
                    </div>
                    
                    <div className="mt-4 space-y-2">
                      <h4 className="text-sm font-medium">Tareas</h4>
                      <div className="space-y-2">
                        {etapa.tareas.map((tarea) => (
                          <div 
                            key={tarea.id} 
                            className="flex items-center justify-between rounded border p-3 text-sm"
                          >
                            <div className="flex items-center">
                              {tarea.estado === 'Completada' ? (
                                <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                              ) : tarea.estado === 'En progreso' ? (
                                <Clock className="mr-2 h-4 w-4 text-blue-500" />
                              ) : (
                                <AlertCircle className="mr-2 h-4 w-4 text-gray-400" />
                              )}
                              <span>{tarea.nombre}</span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {tarea.responsable}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="tareas">
          <Card>
            <CardHeader>
              <CardTitle>Tareas Pendientes</CardTitle>
              <CardDescription>Lista de tareas pendientes en todas las etapas</CardDescription>
            </CardHeader>
            <CardContent>
              {tareasPendientes.length > 0 ? (
                <div className="space-y-2">
                  {tareasPendientes.map((tarea) => (
                    <div 
                      key={tarea.id} 
                      className="flex items-center justify-between rounded border p-4 hover:bg-muted/50"
                    >
                      <div className="flex items-center">
                        <div className="mr-4 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                          <ListChecks className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{tarea.nombre}</p>
                          <p className="text-sm text-muted-foreground">
                            Vence el {new Date(tarea.fecha_vencimiento).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {tarea.responsable}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500" />
                  <h3 className="mt-4 text-lg font-medium">¡No hay tareas pendientes!</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Todas las tareas están completadas en esta obra.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="completadas">
          <Card>
            <CardHeader>
              <CardTitle>Tareas Completadas</CardTitle>
              <CardDescription>Historial de tareas finalizadas</CardDescription>
            </CardHeader>
            <CardContent>
              {tareasCompletadas.length > 0 ? (
                <div className="space-y-2">
                  {tareasCompletadas.map((tarea) => (
                    <div 
                      key={tarea.id} 
                      className="flex items-center justify-between rounded border p-4 hover:bg-muted/50"
                    >
                      <div className="flex items-center">
                        <div className="mr-4 flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{tarea.nombre}</p>
                          <p className="text-sm text-muted-foreground">
                            Completada el {new Date().toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {tarea.responsable}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <AlertCircle className="h-12 w-12 text-gray-400" />
                  <h3 className="mt-4 text-lg font-medium">No hay tareas completadas</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Las tareas completadas aparecerán aquí.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="documentos">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Documentos</CardTitle>
                  <CardDescription>Archivos adjuntos a esta obra</CardDescription>
                </div>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Subir Documento
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium">No hay documentos</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sube documentos como planos, contratos o reportes.
                </p>
                <Button className="mt-4" size="sm">
                  <Upload className="mr-2 h-4 w-4" />
                  Subir Documento
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
