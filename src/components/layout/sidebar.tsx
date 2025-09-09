"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, Building2, Layers, ListChecks, FileText, Settings, LogOut, MapPin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type NavItem = {
  name: string;
  href: string;
  icon: React.ReactNode;
};

const navigation: NavItem[] = [
  { name: 'Inicio', href: '/dashboard', icon: <Home className="h-5 w-5" /> },
  { name: 'Obras', href: '/dashboard/obras', icon: <Building2 className="h-5 w-5" /> },
  { name: 'Etapas', href: '/dashboard/etapas', icon: <Layers className="h-5 w-5" /> },
  { name: 'Tareas', href: '/dashboard/tareas', icon: <ListChecks className="h-5 w-5" /> },
  { name: 'Documentos', href: '/dashboard/documentos', icon: <FileText className="h-5 w-5" /> },
  { name: 'Zonas', href: '/zonas', icon: <MapPin className="h-5 w-5" /> },
  { name: 'Configuración', href: '/dashboard/configuracion', icon: <Settings className="h-5 w-5" /> },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <div className="hidden md:flex md:flex-shrink-0">
      <div className="flex flex-col w-64 border-r border-gray-200 bg-white">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <h1 className="text-xl font-bold text-gray-900">Control de Obras</h1>
          </div>
          <div className="mt-5 flex-1 flex flex-col">
            <nav className="flex-1 px-2 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    pathname === item.href
                      ? 'bg-gray-100 text-gray-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                    'group flex items-center px-2 py-2 text-sm font-medium rounded-md'
                  )}
                >
                  <span className="mr-3">{item.icon}</span>
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
        <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
          <button 
            onClick={handleSignOut}
            className="flex-shrink-0 w-full group block"
          >
            <div className="flex items-center">
              <div>
                <LogOut className="h-5 w-5 text-gray-500 group-hover:text-gray-700" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  Cerrar sesión
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
