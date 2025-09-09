import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <main className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Control de Obras
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
            Sistema de gestión integral para el seguimiento y control de proyectos de construcción
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/login"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors"
            >
              Iniciar Sesión
            </Link>
            <Link
              href="/dashboard"
              className="bg-white hover:bg-gray-100 text-gray-800 font-medium py-3 px-8 rounded-lg border border-gray-200 transition-colors dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:hover:bg-gray-700"
            >
              Ver Dashboard
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
              <h3 className="font-semibold text-lg mb-2 dark:text-white">Gestión de Proyectos</h3>
              <p className="text-gray-600 dark:text-gray-300">Administra todas tus obras en un solo lugar con seguimiento en tiempo real.</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
              <h3 className="font-semibold text-lg mb-2 dark:text-white">Control de Avances</h3>
              <p className="text-gray-600 dark:text-gray-300">Monitorea el progreso de cada proyecto con actualizaciones en tiempo real.</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
              <h3 className="font-semibold text-lg mb-2 dark:text-white">Reportes Detallados</h3>
              <p className="text-gray-600 dark:text-gray-300">Genera informes completos sobre el estado de tus obras.</p>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>© {new Date().getFullYear()} Control de Obras. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
