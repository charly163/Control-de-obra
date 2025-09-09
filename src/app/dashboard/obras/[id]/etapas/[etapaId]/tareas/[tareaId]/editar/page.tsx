'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, ArrowLeft, CheckCircle, AlertCircle, User, Clock, Save } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

// Esquema de validación con Zod
const formSchema = z.object({
  nombre: z.string().min(2, {
    message: 'El nombre debe tener al menos 2 caracteres.',
  }),
  descripcion: z.string().optional(),
  fecha_inicio: z.date({
    required_error: 'La fecha de inicio es requerida.',
  }),
  fecha_fin: z.date({
    required_error: 'La fecha de finalización es requerida.',
  }),
  responsable_id: z.string().min(1, {
    message: 'Selecciona un responsable.',
  }),
  prioridad: z.enum(['baja', 'media', 'alta'], {
    required_error: 'Selecciona una prioridad.',
  }),
  estado: z.enum(['pendiente', 'en_progreso', 'en_pausa', 'completada'], {
    required_error: 'Selecciona un estado.',
  }),
  progreso: z.number().min(0).max(100, {
    message: 'El progreso debe estar entre 0 y 100.',
  }),
});

// Datos de ejemplo - reemplazar con datos de Supabase
const responsables = [
  { id: '1', nombre: 'Juan Pérez', email: 'juan@ejemplo.com' },
  { id: '2', nombre: 'María González', email: 'maria@ejemplo.com' },
  { id: '3', nombre: 'Luis Ramírez', email: 'luis@ejemplo.com' },
  { id: '4', nombre: 'Ana Martínez', email: 'ana@ejemplo.com' },
];

// Datos de ejemplo de la tarea - reemplazar con datos de Supabase
const tarea = {
  id: 't7',
  nombre: 'Colocación de armaduras P1',
  descripcion: 'Colocación y atado de armaduras para columnas y vigas de primer piso según planos estructurales.',
  fecha_inicio: '2023-05-10',
  fecha_fin: '2023-05-25',
  estado: 'en_progreso',
  progreso: 80,
  prioridad: 'alta',
  responsable_id: '3',
};

const obra = {
  id: '1',
  nombre: 'Edificio Central',
};

const etapa = {
  id: 'e2',
  nombre: 'Estructura',
};

export default function EditarTareaPage({ params }: { params: { id: string; etapaId: string; tareaId: string } }) {
  const router = useRouter();
  
  // 1. Define el formulario con los valores actuales de la tarea
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: tarea.nombre,
      descripcion: tarea.descripcion,
      fecha_inicio: new Date(tarea.fecha_inicio),
      fecha_fin: new Date(tarea.fecha_fin),
      responsable_id: tarea.responsable_id,
      prioridad: tarea.prioridad as 'baja' | 'media' | 'alta',
      estado: tarea.estado as 'pendiente' | 'en_progreso' | 'en_pausa' | 'completada',
      progreso: tarea.progreso,
    },
  });

  // 2. Función para manejar el envío del formulario
  function onSubmit(values: z.infer<typeof formSchema>) {
    // Aquí iría la lógica para actualizar la tarea en Supabase
    console.log('Actualizando tarea:', values);
    
    // Simulamos una actualización exitosa
    setTimeout(() => {
      // Redirigir al detalle de la tarea
      router.push(`/dashboard/obras/${params.id}/etapas/${params.etapaId}/tareas/${params.tareaId}`);
    }, 1000);
  }

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'completada':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="h-3 w-3 mr-1" /> Completada</Badge>;
      case 'en_progreso':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><Clock className="h-3 w-3 mr-1" /> En progreso</Badge>;
      case 'pendiente':
        return <Badge variant="outline">Pendiente</Badge>;
      case 'en_pausa':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><AlertCircle className="h-3 w-3 mr-1" /> En pausa</Badge>;
      default:
        return <Badge variant="outline">{estado}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}/tareas/${params.tareaId}`}>
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Volver</span>
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Editar Tarea</h1>
            <p className="text-muted-foreground">
              Actualiza la información de la tarea
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Estado actual:</span>
          {getEstadoBadge(tarea.estado)}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información de la Tarea</CardTitle>
          <CardDescription>
            Actualiza los campos necesarios. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid gap-6">
                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de la tarea *</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Colocación de cimientos" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="descripcion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe la tarea en detalle..."
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-6 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="fecha_inicio"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Fecha de inicio *</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Selecciona una fecha</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="fecha_fin"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Fecha de finalización *</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Selecciona una fecha</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => 
                                date < (form.getValues('fecha_inicio') || new Date())
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="responsable_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Responsable *</FormLabel>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="">Selecciona un responsable</option>
                            {responsables.map((responsable) => (
                              <option key={responsable.id} value={responsable.id}>
                                {responsable.nombre} ({responsable.email})
                              </option>
                            ))}
                          </select>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="prioridad"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prioridad *</FormLabel>
                        <div className="relative">
                          <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="baja">Baja</option>
                            <option value="media">Media</option>
                            <option value="alta">Alta</option>
                          </select>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="estado"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Estado *</FormLabel>
                        <div className="relative">
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="en_progreso">En progreso</option>
                            <option value="en_pausa">En pausa</option>
                            <option value="completada">Completada</option>
                          </select>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="progreso"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Progreso: {field.value}%</FormLabel>
                        <FormControl>
                          <div className="flex items-center gap-4">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="5"
                              className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                            <span className="w-12 text-sm font-medium text-center">
                              {field.value}%
                            </span>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => router.push(`/dashboard/obras/${params.id}/etapas/${params.etapaId}/tareas/${params.tareaId}`)}
                >
                  Cancelar
                </Button>
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" />
                  Guardar Cambios
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
