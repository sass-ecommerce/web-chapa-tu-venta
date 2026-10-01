# web-chapa-tu-venta

Web de Chapa Tu Venta construida con Next.js 16 (App Router), React 19, TypeScript y Tailwind CSS v4.

## Requisitos

- Node.js `lts/jod` (ver `.nvmrc`) → `nvm use`

## Comandos

```bash
npm install
npm run dev           # Servidor de desarrollo (http://localhost:3000)
npm run build         # Build de producción
npm run start         # Servidor de producción
npm run lint          # ESLint
npm run format        # Prettier (escribe)
npm run format:check  # Prettier (verifica)
```

## Skills de IA

El proyecto usa skills para agentes de IA (Claude Code, etc.), registradas en `skills-lock.json`. Los archivos se instalan en `.agents/skills/`, que está en el `.gitignore`, así que hay que restaurarlas después de clonar:

```bash
npx skills experimental_install   # Restaura las skills desde skills-lock.json (experimental)
```

Para agregar una skill nueva (actualiza `skills-lock.json`):

```bash
npx skills add <owner>/<repo>     # ej. npx skills add dammyjay93/interface-design
npx skills list                   # Lista las skills instaladas
```

## Estructura

```
app/                  # Rutas (App Router), layout raíz y globals.css
components/
  ui/                 # Componentes shadcn/ui (radix-nova)
  providers/          # Providers de cliente (React Query, etc.)
  shared/             # Componentes reutilizables entre features
lib/
  api/                # Llamadas al backend (server-side)
  adapters/           # Mapeo de respuestas de API → modelos de UI
  config/             # Configuración y feature flags
  mocks/              # Datos mock / placeholder
  stores/             # Stores de Zustand
  utils/              # Utilidades (cn, etc.)
  validations/        # Schemas de Zod
```

Ver `CLAUDE.md` para las convenciones del proyecto.
