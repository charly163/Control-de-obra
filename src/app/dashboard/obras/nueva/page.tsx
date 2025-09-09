'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { FieldValues, SubmitHandler } from 'react-hook-form';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, ArrowLeft, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Database } from '@/types/database.types';
import { RUBROS } from '@/constants/rubros';

// Define form schema with zod
const formSchema = z.object({
  rubro_id: z.string().min(1, 'Por favor selecciona un rubro.'),
  descripcion: z.string().default(''),
  fecha_inicio: z.string().min(1, 'La fecha de inicio es requerida'),
  fecha_fin: z.string().optional(),
  responsable_id: z.string().min(1, 'Selecciona un responsable.'),
  presupuesto: z.string().default('')
});

type FormValues = z.infer<typeof formSchema>;


export default function NuevaObraPage() {
  // Datos de ejemplo - reemplazar con datos de Supabase
  const responsables = [
    { id: '1', nombre: 'Juan Pérez', email: 'juan@ejemplo.com' },
    { id: '2', nombre: 'María González', email: 'maria@ejemplo.com' },
    { id: '3', nombre: 'Carlos López', email: 'carlos@ejemplo.com' },
  ];

  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const supabase = createClientComponentClient<Database>();

  // 1. Define el formulario
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      rubro_id: '',
      descripcion: '',
      presupuesto: '',
      responsable_id: '',
      fecha_inicio: new Date().toISOString().split('T')[0],
      fecha_fin: ''
    }
  });

  // 2. Función para manejar el envío del formulario
  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    try {
      setIsSubmitting(true);
      
      // Obtener el rubro seleccionado
      const rubroSeleccionado = RUBROS.find(r => r.id === values.rubro_id);
      
      if (!rubroSeleccionado) {
        throw new Error('Rubro no encontrado');
      }
      
      // Crear el objeto de obra
      const obraData = {
        nombre: `${rubroSeleccionado.codigo} - ${rubroSeleccionado.nombre}`,
        id_rubro: values.rubro_id,
        descripcion: values.descripcion || null,
        fecha_inicio: new Date(values.fecha_inicio).toISOString(),
        fecha_fin: values.fecha_fin ? new Date(values.fecha_fin).toISOString() : null,
        responsable_id: values.responsable_id,
        presupuesto: values.presupuesto ? parseFloat(values.presupuesto) : null,
        estado: 'pendiente',
        creado_por: (await supabase.auth.getUser()).data.user?.id || null,
        creado_en: new Date().toISOString()
      };
      
      // Insertar la obra en la base de datos
      const { data, error } = await supabase
        .from('obras')
        .insert([obraData])
        .select()
        .single();
      
      if (error) throw error;
      
      // Mostrar mensaje de éxito
      toast.success('Obra creada correctamente', {
        description: `La obra "${obraData.nombre}" ha sido registrada.`,
      });
      
      // Redirigir al listado de obras
      router.push('/dashboard/obras');
      
    } catch (error) {
      console.error('Error al guardar la obra:', error);
      toast.error('Error al guardar la obra', {
        description: error instanceof Error ? error.message : 'Ocurrió un error inesperado',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard/obras">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Volver</span>
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Nueva Obra</h1>
            <p className="text-muted-foreground">
              Completa los datos para agregar una nueva obra
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información de la Obra</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="rubro_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rubro</FormLabel>
                      <FormControl>
                        <select
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={field.value || ''}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <option value="">Selecciona un rubro</option>
                          {RUBROS.map((rubro) => (
                            <option key={rubro.id} value={rubro.id}>
                              {rubro.codigo} - {rubro.nombre}
                            </option>
                          ))}
                        </select>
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
                      <FormLabel>Fecha de inicio</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          className="w-full"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="fecha_fin"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Fecha de finalización (opcional)</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          value={field.value || ''}
                          className="w-full"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="responsable_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsable</FormLabel>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value)}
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
                  name="presupuesto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Presupuesto (opcional)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5">$</span>
                          <Input 
                            type="number" 
                            placeholder="0.00" 
                            className="pl-7" 
                            value={field.value || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? undefined : value);
                            }}
                            min="0"
                            step="0.01"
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
                        <FormLabel>Descripción (opcional)</FormLabel>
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

              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" asChild>
                  <Link href="/dashboard/obras">
                    Cancelar
                  </Link>
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    'Guardar Obra'
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
