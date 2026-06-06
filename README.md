# Admin TO-DO LIST — IBERO

Aplicación fullstack de gestión de tareas con panel de estadísticas. Frontend en React, backend en Node.js/Express y base de datos MySQL.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 (Create React App) |
| Backend | Node.js + Express 5 |
| Base de datos | MySQL (mysql2) |
| Estilos | CSS puro |

---

## Estructura del proyecto

```
Admin-TO-DO-LIST-IBERO/
├── client/          # Aplicación React
│   └── src/
│       ├── App.js   # Componente principal (toda la UI)
│       └── App.css  # Estilos
└── server/          # API REST
    ├── index.js     # Rutas y servidor Express
    ├── db.js        # Conexión MySQL
    └── .env         # Variables de entorno (no incluido en git)
```

---

## Requisitos previos

- Node.js 18+
- MySQL 8+

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repo>
cd Admin-TO-DO-LIST-IBERO
```

### 2. Configurar el backend

```bash
cd server
npm install
```

Crear el archivo `.env` en `server/`:

```env
DB_HOST=localhost
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
DB_NAME=nombre_de_la_base
```

### 3. Crear la tabla en MySQL

```sql
CREATE TABLE todos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  descripcion TEXT,
  completada TINYINT(1) DEFAULT 0,
  prioridad ENUM('alta', 'media', 'baja') DEFAULT 'media',
  fecha_vencimiento DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4. Configurar el frontend

```bash
cd ../client
npm install
```

---

## Ejecución

Correr cada proceso en una terminal separada:

```bash
# Terminal 1 — backend (puerto 3000)
cd server
npm run dev

# Terminal 2 — frontend (puerto 3001)
cd client
npm start
```

Abrir `http://localhost:3001` en el navegador.

---

## API

Base URL: `http://localhost:3000`

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/todos` | Listar todas las tareas |
| GET | `/todos/:id` | Obtener una tarea por ID |
| POST | `/todos` | Crear tarea |
| PUT | `/todos/:id` | Actualizar tarea |
| PATCH | `/todos/:id/toggle` | Alternar estado completada/pendiente |
| DELETE | `/todos/:id` | Eliminar tarea |

### Cuerpo para POST / PUT

```json
{
  "titulo": "Nombre de la tarea",
  "descripcion": "Descripción opcional",
  "prioridad": "alta | media | baja",
  "fecha_vencimiento": "2026-06-30"
}
```

---

## Funcionalidades

- Crear, editar y eliminar tareas
- Marcar tareas como completadas
- Prioridad (alta, media, baja) con indicador visual
- Fecha límite con detección de tareas vencidas
- Filtros por estado (todas / pendientes / completadas) y por prioridad
- Búsqueda en tiempo real por título y descripción
- Modal de confirmación antes de eliminar
- Vista de estadísticas con gráficas de barras y tasa de completado
- Notificaciones toast para feedback de acciones
- Diseño responsive (sidebar en desktop, barra inferior en móvil)
