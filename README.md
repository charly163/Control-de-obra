# Sistema de Control de Obras

Aplicación web para la gestión de obras, etapas, tareas y documentos de construcción.

## 🚀 Comenzando

### Requisitos previos

- Node.js 18 o superior
- npm o yarn
- Cuenta en [Supabase](https://supabase.com/)

### Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/tu-usuario/control-obras.git
   cd control-obras
   ```

2. Instala las dependencias:
   ```bash
   npm install
   # o
   yarn install
   ```

3. Configura las variables de entorno:
   - Crea un archivo `.env.local` en la raíz del proyecto
   - Copia las variables de `.env.example` a `.env.local`
   - Configura tus credenciales de Supabase

4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   # o
   yarn dev
   ```

5. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 🏗️ Estructura del Proyecto

```
src/
├── app/                    # Rutas de la aplicación
│   ├── dashboard/          # Rutas protegidas
│   │   ├── obras/          # Gestión de obras
│   │   ├── etapas/         # Gestión de etapas
│   │   ├── tareas/         # Gestión de tareas
│   │   ├── documentos/     # Gestión de documentos
│   │   └── perfil/         # Perfil de usuario
│   └── login/              # Página de inicio de sesión
├── components/             # Componentes reutilizables
│   ├── ui/                 # Componentes de interfaz de usuario
│   └── forms/              # Componentes de formularios
├── lib/                    # Utilidades y configuraciones
│   └── supabase/           # Configuración de Supabase
└── types/                  # Tipos de TypeScript
```

## 🔧 Variables de Entorno

Crea un archivo `.env.local` con las siguientes variables:

```
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima_de_supabase
```

## 🛠️ Tecnologías Utilizadas

- [Next.js](https://nextjs.org/) - Framework de React
- [TypeScript](https://www.typescriptlang.org/) - Tipado estático
- [Tailwind CSS](https://tailwindcss.com/) - Estilos
- [Supabase](https://supabase.com/) - Base de datos y autenticación
- [React Hook Form](https://react-hook-form.com/) - Manejo de formularios
- [Zod](https://zod.dev/) - Validación de esquemas
- [Recharts](https://recharts.org/) - Gráficos

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.
