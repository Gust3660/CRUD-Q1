# Stockly — CRUD de inventario

Aplicación frontend construida con React para registrar, consultar, editar y eliminar productos. Los datos se guardan en `localStorage` y permanecen después de recargar el navegador.

## Tecnologías

- React 19 y Vite 8.
- Tailwind CSS 4.
- React Toastify para notificaciones.
- Lucide React para iconos.
- ESLint para análisis estático.

## Funciones

- Alta, consulta, edición y eliminación con confirmación.
- Validación de campos y SKU no repetido.
- Búsqueda por nombre, categoría o SKU.
- Filtro dinámico por categoría.
- Métricas de productos, unidades, valor y stock bajo.
- Persistencia local compatible con la versión anterior.
- Diseño responsive y estados accesibles.

## Ejecutar

```powershell
npm install
npm run dev
```

Vite queda expuesto en la red local mediante `--host 0.0.0.0`:

```text
Local:   http://localhost:5173/
Network: http://TU-IP-LOCAL:5173/
```

## Verificar y compilar

```powershell
npm run lint
npm run build
npm run preview
```

La compilación se genera en `dist/`.

## Estructura principal

```text
CRUD Web/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── DeleteModal.jsx
│   │   ├── ProductFormModal.jsx
│   │   ├── ProductTable.jsx
│   │   ├── Sidebar.jsx
│   │   └── StatCard.jsx
│   ├── data/products.js
│   ├── utils/products.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── netlify.toml
├── package.json
└── vite.config.js
```

Consulta [MANUAL_PRACTICA.md](MANUAL_PRACTICA.md) para la explicación de la construcción y el despliegue.
