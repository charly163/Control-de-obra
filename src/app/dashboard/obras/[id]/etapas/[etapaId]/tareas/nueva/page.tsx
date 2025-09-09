'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, ArrowLeft, CheckCircle, AlertCircle, User, Clock, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { TAREAS } from '@/constants/tareas';
// Import the Select component
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Tarea = {
  id: string;
  codigo: string;
  nombre: string;
  rubroId: string;
};

// Esquema de validación con Zod
const formSchema = z.object({
  tarea_id: z.string().min(1, 'Por favor selecciona una tarea.'),
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  descripcion: z.string().optional(),
  fecha_inicio: z.string().min(1, 'La fecha de inicio es requerida.')
    .transform(str => new Date(str)),
  fecha_fin: z.string().min(1, 'La fecha de finalización es requerida.')
    .transform(str => new Date(str)),
  responsable_id: z.string().min(1, 'Selecciona un responsable.'),
  prioridad: z.enum(['baja', 'media', 'alta'] as const, {
    errorMap: () => ({ message: 'Selecciona una prioridad.' })
  })
});

// Datos de ejemplo - reemplazar con datos de Supabase
const responsables = [
  { id: '1', nombre: 'Juan Pérez', email: 'juan@ejemplo.com' },
  { id: '2', nombre: 'María González', email: 'maria@ejemplo.com' },
  { id: '3', nombre: 'Carlos López', email: 'carlos@ejemplo.com' },
  { id: '4', nombre: 'Ana Martínez', email: 'ana@ejemplo.com' },
];

export default function NuevaTareaPage({ params }: { params: { id: string; etapaId: string } }) {
  const router = useRouter();
  
  // Filtrar tareas solo del rubro de EQUIPAMIENTO (16)
  const tareasEquipamiento: Tarea[] = TAREAS.filter(tarea => tarea.rubroId === '16');
  
  // 1. Define el formulario
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tarea_id: '',
      nombre: '',
      descripcion: '',
      prioridad: 'media' as const,
      fecha_inicio: new Date().toISOString(),
      fecha_fin: new Date().toISOString(),
      responsable_id: ''
    },
  });

  // Actualizar el nombre de la tarea cuando se selecciona una tarea
  const handleTareaChange = (value: string) => {
    form.setValue('tarea_id', value);
    const tareaSeleccionada = tareasEquipamiento.find(t => t.id === value);
    if (tareaSeleccionada) {
      form.setValue('nombre', tareaSeleccionada.nombre);
    }
  };

  // 2. Función para manejar el envío del formulario
  function onSubmit(values: z.infer<typeof formSchema>) {
    // Las fechas ya están transformadas a Date por el schema
    console.log('Creando tarea:', values);
    
    // Aquí iría la lógica para crear la tarea en Supabase
    
    // Simulamos una creación exitosa
    setTimeout(() => {
      // Redirigir al listado de tareas de la etapa
      router.push(`/dashboard/obras/${params.id}/etapas/${params.etapaId}`);
    }, 1000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href={`/dashboard/obras/${params.id}/etapas/${params.etapaId}`}>
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Volver</span>
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Nueva Tarea</h1>
            <p className="text-muted-foreground">
              Agrega una nueva tarea a esta etapa
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información de la Tarea</CardTitle>
          <CardDescription>
            Completa los campos para crear una nueva tarea. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid gap-6">
                <FormField
                  control={form.control}
                  name="tarea_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Selecciona una tarea de EQUIPAMIENTO *</FormLabel>
                      <Select 
                        onValueChange={(value: string) => {
                          field.onChange(value);
                          handleTareaChange(value);
                        }} 
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona una tarea" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {tareasEquipamiento.map((tarea) => (
                            <SelectItem key={tarea.id} value={tarea.id}>
                              {tarea.codigo.replace('16.', '')} - {tarea.nombre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de la tarea *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Se completará automáticamente al seleccionar una tarea" 
                          {...field} 
                          readOnly 
                        />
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
                                  format(new Date(field.value), "PPP")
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
                              selected={field.value ? new Date(field.value) : undefined}
                              onSelect={(date) => field.onChange(date?.toISOString())}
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
                                  format(new Date(field.value), "PPP")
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
                              selected={field.value ? new Date(field.value) : undefined}
                              onSelect={(date) => field.onChange(date?.toISOString())}
                              disabled={(date) => {
                                const fechaInicio = form.getValues('fecha_inicio');
                                const minDate = fechaInicio ? new Date(fechaInicio) : new Date();
                                return date < minDate;
                              }}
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
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => router.push(`/dashboard/obras/${params.id}/etapas/${params.etapaId}`)}
                >
                  Cancelar
                </Button>
                <Button type="submit">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Crear Tarea
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
