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
import { CalendarIcon, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Esquema de validación con Zod
const formSchema = z.object({
  nombre: z.string({
    required_error: 'El nombre es requerido',
    invalid_type_error: 'El nombre debe ser un texto',
  }).min(2, 'El nombre debe tener al menos 2 caracteres.'),
  
  direccion: z.string({
    required_error: 'La dirección es requerida',
    invalid_type_error: 'La dirección debe ser un texto',
  }).min(5, 'La dirección debe tener al menos 5 caracteres.'),
  
  descripcion: z.string().optional(),
  
  fecha_inicio: z.date({
    required_error: 'La fecha de inicio es requerida',
    invalid_type_error: 'La fecha de inicio debe ser una fecha válida',
  }),
  
  fecha_fin: z.date({
    invalid_type_error: 'La fecha de fin debe ser una fecha válida',
  }).optional(),
  
  responsable_id: z.string({
    required_error: 'El responsable es requerido',
    invalid_type_error: 'El ID del responsable debe ser un texto',
  }).min(1, 'Selecciona un responsable.'),
  
  presupuesto: z.string({
    invalid_type_error: 'El presupuesto debe ser un texto',
  }).optional(),
  
  estado: z.enum(['planificacion', 'en_progreso', 'en_pausa', 'completada', 'cancelada'] as const, {
    errorMap: () => ({ message: 'Selecciona un estado para la obra.' })
  }),
});

// Datos de ejemplo - reemplazar con datos de Supabase
const obra = {
  id: '1',
  nombre: 'Edificio Central',
  direccion: 'Av. Principal 123',
  descripcion: 'Edificio de oficinas de 10 pisos con estacionamiento subterráneo.',
  fecha_inicio: '2023-01-15',
  fecha_fin: '2023-12-31',
  estado: 'en_progreso',
  responsable_id: '1',
  presupuesto: '2500000',
};

const responsables = [
  { id: '1', nombre: 'Juan Pérez', email: 'juan@ejemplo.com' },
  { id: '2', nombre: 'María González', email: 'maria@ejemplo.com' },
  { id: '3', nombre: 'Carlos López', email: 'carlos@ejemplo.com' },
];

export default function EditarObraPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  
  // 1. Define el formulario con los valores actuales de la obra
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: obra.nombre,
      direccion: obra.direccion,
      descripcion: obra.descripcion,
      fecha_inicio: new Date(obra.fecha_inicio),
      fecha_fin: obra.fecha_fin ? new Date(obra.fecha_fin) : undefined,
      responsable_id: obra.responsable_id,
      presupuesto: obra.presupuesto,
      estado: obra.estado as 'planificacion' | 'en_progreso' | 'en_pausa' | 'completada' | 'cancelada',
    },
  });

  // 2. Función para manejar el envío del formulario
  function onSubmit(values: z.infer<typeof formSchema>) {
    // Aquí iría la lógica para actualizar la obra en Supabase
    console.log('Actualizando obra:', values);
    
    // Simulamos una actualización exitosa
    setTimeout(() => {
      // Redirigir al detalle de la obra después de actualizar
      router.push(`/dashboard/obras/${params.id}`);
    }, 1000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href={`/dashboard/obras/${params.id}`}>
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Volver</span>
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Editar Obra</h1>
            <p className="text-muted-foreground">
              Actualiza la información de la obra
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información de la Obra</CardTitle>
          <CardDescription>
            Actualiza los detalles de la obra. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de la obra *</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Edificio Central" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="direccion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dirección *</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Av. Principal 123" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                      <FormLabel>Fecha de finalización estimada</FormLabel>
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
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        {...field}
                      >
                        <option value="">Selecciona un responsable</option>
                        {responsables.map((responsable) => (
                          <option key={responsable.id} value={responsable.id}>
                            {responsable.nombre} ({responsable.email})
                          </option>
                        ))}
                      </select>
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
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        {...field}
                      >
                        <option value="planificacion">En planificación</option>
                        <option value="en_progreso">En progreso</option>
                        <option value="en_pausa">En pausa</option>
                        <option value="completada">Completada</option>
                        <option value="cancelada">Cancelada</option>
                      </select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="presupuesto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Presupuesto</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5">$</span>
                          <Input 
                            type="number" 
                            placeholder="0.00" 
                            className="pl-7" 
                            {...field} 
                            value={field.value || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? undefined : value);
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="descripcion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe la obra, incluye detalles importantes..."
                            className="min-h-[100px]"
                            {...field}
                          />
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
                  onClick={() => router.push(`/dashboard/obras/${params.id}`)}
                >
                  Cancelar
                </Button>
                <Button type="submit">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Guardar Cambios
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="border-destructive/50">
        <CardHeader className="text-destructive">
          <CardTitle>Zona de peligro</CardTitle>
          <CardDescription>
            Esta acción no se puede deshacer. Esto eliminará permanentemente la obra y todos sus datos asociados.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 bg-destructive/10 rounded-lg">
            <div className="flex items-center space-x-4">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <div>
                <h3 className="font-medium">Eliminar esta obra</h3>
                <p className="text-sm text-muted-foreground">
                  Se eliminarán todas las etapas, tareas y documentos asociados.
                </p>
              </div>
            </div>
            <Button variant="destructive">Eliminar Obra</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
