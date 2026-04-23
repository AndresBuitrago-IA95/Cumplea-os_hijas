# 👑 Fiesta de las Princesas Dulce y Zoe - RSVP Web App

Una elegante aplicación web para gestionar confirmaciones de asistencia (RSVP) a la fiesta de cumpleaños de las princesas Dulce y Zoe. Diseñada con un tema mágico de princesas, colores rosado, lila, dorado y blanco.

## ✨ Características

### Funcionalidades Principales

- **Formulario RSVP Interactivo**: Los invitados pueden confirmar su asistencia con un formulario elegante y fácil de usar
- **Gestión de Acompañantes**: Especificar el tipo de acompañante (niño/adulto) y comentarios opcionales
- **Actualización en Tiempo Real**: Todos los cambios se reflejan instantáneamente sin necesidad de recargar la página
- **Validaciones Inteligentes**: 
  - Previene nombres duplicados
  - Valida que se especifique el tipo de cada acompañante
  - Validaciones en tiempo real en el formulario
- **Mensajes Personalizados**: Mensajes de confirmación diferentes según asistencia
- **Edición y Eliminación**: Permite editar o eliminar confirmaciones existentes
- **Estadísticas en Vivo**: Contadores actualizados de asistentes, niños, adultos y no asistentes

### Diseño Visual

- **Tema de Princesas**: Colores elegantes (rosado, lila, dorado, blanco)
- **Tipografía Elegante**: Fuentes estilo cuento de hadas (Playfair Display y Cormorant Garamond)
- **Decoraciones Visuales**: Coronas, estrellas y elementos mágicos
- **Efectos Interactivos**: Botones con efecto brillante, animaciones suaves, transiciones fluidas
- **Responsive Design**: Funciona perfectamente en dispositivos móviles, tablets y desktops

## 🚀 Instalación y Configuración

### Requisitos Previos

- Node.js 22.13.0 o superior
- pnpm 10.4.1 o superior
- Base de datos MySQL

### Pasos de Instalación

1. **Clonar o descargar el proyecto**

```bash
cd /home/ubuntu/princess-party-rsvp
```

2. **Instalar dependencias**

```bash
pnpm install
```

3. **Configurar variables de entorno**

Las variables de entorno se configuran automáticamente a través del sistema Manus. Las principales son:

- `DATABASE_URL`: Conexión a la base de datos MySQL
- `JWT_SECRET`: Secreto para firmar cookies de sesión
- `VITE_APP_ID`: ID de la aplicación OAuth
- `OAUTH_SERVER_URL`: URL del servidor OAuth

4. **Ejecutar migraciones de base de datos**

```bash
pnpm db:push
```

5. **Iniciar el servidor de desarrollo**

```bash
pnpm dev
```

El servidor estará disponible en `http://localhost:3000`

## 📖 Cómo Usar

### Para Invitados

1. **Acceder a la aplicación**: Abre la URL del sitio en tu navegador
2. **Completar el formulario RSVP**:
   - Ingresa tu nombre (obligatorio)
   - Selecciona si asistirás o no (obligatorio)
   - Especifica el número de acompañantes (opcional)
   - Para cada acompañante, indica si es niño o adulto y un comentario (opcional)
   - Añade un comentario general si lo deseas (alergias, restricciones, etc.)
3. **Confirmar**: Haz clic en "Confirmar Asistencia"
4. **Recibir confirmación**: Verás un mensaje personalizado según tu respuesta
5. **Editar o Eliminar**: Puedes editar tu confirmación haciendo clic en el botón ✏️ o eliminarla con 🗑️

### Información del Evento

- **Nombre**: Fiesta de las princesas Dulce y Zoe
- **Fecha**: 02 de mayo de 2026
- **Hora**: 15:00
- **Lugar**: Reserva del Prado etapa 3 apto 426

## 🏗️ Estructura del Proyecto

```
princess-party-rsvp/
├── client/                    # Frontend React
│   ├── src/
│   │   ├── pages/            # Páginas principales
│   │   │   └── Home.tsx      # Página principal con RSVP
│   │   ├── components/       # Componentes reutilizables
│   │   ├── lib/              # Utilidades y configuración
│   │   └── index.css         # Estilos globales y tema
│   ├── index.html            # HTML principal
│   └── package.json
├── server/                    # Backend Node.js/Express
│   ├── routers.ts            # Procedimientos tRPC
│   ├── db.ts                 # Funciones de base de datos
│   ├── rsvp.test.ts          # Tests unitarios
│   └── _core/                # Configuración del servidor
├── drizzle/                   # Esquema y migraciones de BD
│   ├── schema.ts             # Definición de tablas
│   └── migrations/           # Archivos SQL de migraciones
├── shared/                    # Código compartido
└── package.json              # Dependencias del proyecto
```

## 🗄️ Base de Datos

### Tablas

**rsvps**: Almacena las confirmaciones de asistencia

- `id`: Identificador único
- `guestName`: Nombre del invitado
- `isAttending`: Booleano indicando asistencia
- `numberOfCompanions`: Cantidad de acompañantes
- `comment`: Comentario opcional
- `createdAt`: Fecha de creación
- `updatedAt`: Fecha de última actualización

**companions**: Almacena información de acompañantes

- `id`: Identificador único
- `rsvpId`: Referencia al RSVP
- `type`: Tipo de acompañante (child/adult)
- `comment`: Comentario opcional
- `createdAt`: Fecha de creación

## 🧪 Testing

### Ejecutar Tests

```bash
pnpm test
```

### Cobertura de Tests

Los tests incluyen validación de:

- Creación de RSVPs con y sin acompañantes
- Prevención de nombres duplicados
- Validación de acompañantes sin tipo
- Actualización de confirmaciones
- Eliminación de confirmaciones
- Listado de RSVPs

**Resultado**: 11 tests pasados ✅

## 🚢 Despliegue

### Opción 1: Manus (Recomendado)

La aplicación está lista para desplegar en Manus. Simplemente haz clic en el botón "Publish" en la interfaz de gestión.

**Ventajas:**
- Hosting automático
- Dominio personalizado incluido
- Base de datos gestionada
- SSL/HTTPS automático
- Backups automáticos

### Opción 2: Vercel

1. **Exportar el código a GitHub**:
   - Ve a la sección "GitHub" en la interfaz de gestión
   - Conecta tu cuenta de GitHub
   - Exporta el proyecto

2. **Desplegar en Vercel**:
   ```bash
   vercel
   ```

3. **Configurar variables de entorno** en Vercel Dashboard

### Opción 3: Render

1. **Preparar el proyecto**:
   ```bash
   pnpm build
   ```

2. **Crear un nuevo servicio en Render**:
   - Conecta tu repositorio de GitHub
   - Configura las variables de entorno
   - Selecciona el comando de inicio: `pnpm start`

3. **Desplegar**:
   - Render construirá y desplegará automáticamente

## 📱 Responsividad

La aplicación está optimizada para:

- **Móviles** (320px - 768px): Diseño de una columna, formulario y resultados apilados
- **Tablets** (768px - 1024px): Diseño de dos columnas
- **Desktops** (1024px+): Diseño completo de tres columnas con formulario, estadísticas y listas

## 🎨 Personalización

### Cambiar Colores

Edita `client/src/index.css` y modifica las variables OKLCH en la sección `:root`:

```css
:root {
  --primary: oklch(0.7 0.15 320);      /* Rosa principal */
  --accent: oklch(0.85 0.15 60);       /* Dorado */
  /* ... más variables */
}
```

### Cambiar Información del Evento

Edita `client/src/pages/Home.tsx` y modifica el objeto `EVENT_INFO`:

```typescript
const EVENT_INFO = {
  name: "Tu evento",
  date: "DD-MM-YYYY",
  time: "HH:MM",
  location: "Tu ubicación",
};
```

## 🔒 Seguridad

- Validación de entrada en frontend y backend
- Prevención de nombres duplicados
- Validación de tipos de datos con Zod
- Protección contra inyección SQL mediante Drizzle ORM
- Cookies seguras con flags HttpOnly y SameSite

## 📊 API REST

La aplicación utiliza tRPC para comunicación frontend-backend. Los procedimientos disponibles son:

- `rsvp.create`: Crear nueva confirmación
- `rsvp.list`: Obtener lista de confirmaciones
- `rsvp.update`: Actualizar confirmación existente
- `rsvp.delete`: Eliminar confirmación

## 🤝 Soporte

Para reportar problemas o sugerencias, contacta al administrador de la aplicación.

## 📝 Licencia

Este proyecto está disponible bajo licencia MIT.

---

**¡Que disfrutes la fiesta de las princesas Dulce y Zoe! 👑✨**
