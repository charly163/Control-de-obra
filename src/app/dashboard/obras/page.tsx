import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, Filter, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';

// Datos de ejemplo - reemplazar con datos de Supabase
const obras = [
  {
    id: '1',
    nombre: 'Edificio Central',
    direccion: 'Av. Principal 123',
    fecha_inicio: '2023-01-15',
    fecha_fin: '2023-12-31',
    estado: 'En progreso',
    progreso: 65,
    responsable: 'Juan Pérez'
  },
  {
    id: '2',
    nombre: 'Torre Norte',
    direccion: 'Calle Secundaria 456',
    fecha_inicio: '2023-03-10',
    fecha_fin: '2024-02-28',
    estado: 'En progreso',
    progreso: 30,
    responsable: 'María González'
  },
  {
    id: '3',
    nombre: 'Plaza Comercial',
    direccion: 'Boulevard Comercial 789',
    fecha_inicio: '2022-11-05',
    fecha_fin: '2023-05-20',
    estado: 'Finalizada',
    progreso: 100,
    responsable: 'Carlos López'
  },
];

export default function ObrasPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Gestión de Obras</h1>
          <p className="text-muted-foreground">
            Administra y realiza un seguimiento de todas las obras
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/obras/nueva">
            <Plus className="mr-2 h-4 w-4" />
            Nueva Obra
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Listado de Obras</CardTitle>
              <CardDescription>Gestiona todas las obras activas y finalizadas</CardDescription>
            </div>
            <div className="mt-4 flex gap-2 md:mt-0">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="search"
                  placeholder="Buscar obras..."
                  className="flex h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:w-[200px] lg:w-[300px]"
                />
              </div>
              <Button variant="outline" size="sm" className="h-9">
                <Filter className="mr-2 h-4 w-4" />
                Filtros
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Ubicación</TableHead>
                  <TableHead>Fecha Inicio</TableHead>
                  <TableHead>Fecha Fin</TableHead>
                  <TableHead>Progreso</TableHead>
                  <TableHead>Responsable</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {obras.map((obra) => (
                  <TableRow key={obra.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">
                      <Link href={`/dashboard/obras/${obra.id}`} className="hover:underline">
                        {obra.nombre}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{obra.direccion}</TableCell>
                    <TableCell>{new Date(obra.fecha_inicio).toLocaleDateString()}</TableCell>
                    <TableCell>{obra.fecha_fin ? new Date(obra.fecha_fin).toLocaleDateString() : '-'}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 rounded-full bg-gray-200">
                          <div 
                            className={`h-full rounded-full ${
                              obra.progreso === 100 ? 'bg-green-500' : 'bg-blue-500'
                            }`} 
                            style={{ width: `${obra.progreso}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground">{obra.progreso}%</span>
                      </div>
                    </TableCell>
                    <TableCell>{obra.responsable}</TableCell>
                    <TableCell className="space-x-2">
                      <Button asChild variant="outline" size="sm" className="h-8">
                        <Link href={`/obras/${obra.id}`}>
                          Ver Tareas
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Más acciones</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
