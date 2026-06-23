# Manual de práctica #3: CRUD web con React

## 1. Objetivo

Desarrollar una aplicación CRUD frontend para administrar el inventario de productos, documentar el código implementado y explicar su publicación mediante GitHub y Netlify.

CRUD reúne cuatro operaciones:

| Operación | Función en Stockly |
|---|---|
| Create | Registrar un producto desde un formulario |
| Read | Consultar, buscar y filtrar productos |
| Update | Modificar un producto existente |
| Delete | Eliminar un producto con confirmación |

## 2. Tecnologías utilizadas

- **React:** organiza la interfaz en componentes y sincroniza los cambios con el estado.
- **Vite:** servidor de desarrollo y compilador del proyecto.
- **Tailwind CSS:** aplica la presentación mediante clases de utilidad responsive.
- **React Toastify:** muestra avisos después de crear, actualizar o eliminar.
- **Lucide React:** proporciona iconos consistentes como componentes React.
- **localStorage:** guarda los productos en el navegador sin backend.

## 3. Creación e instalación

El proyecto base se puede generar con:

```powershell
npm create vite@latest "CRUD Web" -- --template react
cd "CRUD Web"
npm install
```

Después se instalan las bibliotecas solicitadas:

```powershell
npm install tailwindcss @tailwindcss/vite react-toastify lucide-react
```

La configuración de Vite registra Tailwind como plugin:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

En `src/index.css`, Tailwind 4 se habilita con:

```css
@import "tailwindcss";
```

El script `dev` incluye el parámetro de red:

```json
"dev": "vite --host 0.0.0.0"
```

Por ello `npm run dev` muestra una URL local y otra accesible desde dispositivos conectados a la misma red.

## 4. Organización del código

```text
src/
├── components/
│   ├── DeleteModal.jsx
│   ├── ProductFormModal.jsx
│   ├── ProductTable.jsx
│   ├── Sidebar.jsx
│   └── StatCard.jsx
├── data/products.js
├── utils/products.js
├── App.jsx
├── index.css
└── main.jsx
```

- `App.jsx` mantiene el estado general, filtros y operaciones CRUD.
- `ProductFormModal.jsx` controla el formulario y sus validaciones.
- `ProductTable.jsx` presenta los datos y dispara edición o borrado.
- `DeleteModal.jsx` evita eliminaciones accidentales.
- `Sidebar.jsx` y `StatCard.jsx` son componentes visuales reutilizables.
- `data/products.js` contiene la clave de almacenamiento, categorías y datos iniciales.
- `utils/products.js` agrupa formato de moneda, normalización, IDs y estados de stock.

Esta separación evita concentrar toda la aplicación en un solo archivo.

## 5. Modelo de datos

Cada producto es un objeto con la siguiente forma:

```js
{
  id: "identificador-único",
  name: "Teclado mecánico",
  category: "Tecnología",
  price: 1299.90,
  stock: 12,
  sku: "TEC-001",
  description: "Teclado compacto",
  createdAt: "2026-01-10T10:00:00.000Z"
}
```

El ID se genera con `crypto.randomUUID()` y permite editar o eliminar exactamente un registro.

## 6. Estado y persistencia

React mantiene el arreglo de productos mediante `useState`:

```js
const [products, setProducts] = useState(loadProducts)
```

`loadProducts()` consulta la clave `stockly-products-v1`. Esta es la misma clave usada por la versión HTML anterior, por lo que los datos siguen siendo compatibles. Si no existen datos, se cargan productos de demostración.

Un efecto guarda el arreglo cada vez que cambia:

```js
useEffect(() => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
}, [products])
```

`localStorage` solo acepta texto; por eso se utilizan `JSON.stringify()` al guardar y `JSON.parse()` al leer.

## 7. Operaciones CRUD

### 7.1 Crear

El botón **Nuevo producto** abre `ProductFormModal`. Después de validar, se agrega un nuevo objeto al principio del arreglo:

```js
setProducts((current) => [
  { id: createId(), ...productData, createdAt: new Date().toISOString() },
  ...current,
])
```

Después se ejecuta `toast.success()` para confirmar la operación.

### 7.2 Leer

`ProductTable` recibe el arreglo visible mediante props y utiliza `map()` para crear una fila por producto. React utiliza `product.id` como `key`.

La búsqueda normaliza acentos y mayúsculas. Se comparan nombre, categoría y SKU. El filtro de categoría se combina con la búsqueda mediante `filter()`.

Las tarjetas calculan:

- Total de productos.
- Suma de existencias.
- Valor total: precio multiplicado por existencias.
- Productos con cinco unidades o menos.

Los cálculos y filtros usan `useMemo` para no repetirse cuando sus dependencias no cambiaron.

### 7.3 Actualizar

Al presionar el icono de lápiz, el producto se guarda en `formProduct` y se envía al modal. El formulario se inicializa con esos valores. Al guardar, `map()` reemplaza solo el objeto con el ID correspondiente:

```js
setProducts((current) =>
  current.map((product) =>
    product.id === formProduct.id
      ? { ...product, ...productData, updatedAt: new Date().toISOString() }
      : product
  )
)
```

### 7.4 Eliminar

El botón de papelera abre `DeleteModal`. Si se confirma, `filter()` devuelve todos los registros excepto el seleccionado:

```js
setProducts((current) =>
  current.filter((product) => product.id !== productToDelete.id)
)
```

Cancelar o presionar fuera del cuadro no modifica los datos.

## 8. Validaciones

El formulario verifica:

- Nombre mínimo de dos caracteres.
- Categoría obligatoria.
- Precio numérico mayor o igual a cero.
- Existencias como número entero mayor o igual a cero.
- SKU no repetido.
- Longitud máxima de nombre, SKU y descripción.

Los errores se muestran debajo del campo y se comunican mediante `aria-invalid` y `aria-describedby`.

## 9. Tailwind CSS

La interfaz usa clases directamente en JSX. Por ejemplo:

```jsx
<button className="rounded-xl bg-brand-600 px-5 py-2.5 font-bold text-white">
  Guardar producto
</button>
```

Los puntos de quiebre `sm:`, `md:`, `lg:` y `xl:` adaptan la interfaz. En móvil la barra lateral se transforma en encabezado, las métricas usan una columna y el formulario reduce su cuadrícula.

Los colores de marca y tipografías se declaran con `@theme` en `index.css` para generar utilidades como `bg-brand-600`.

## 10. React Toastify y Lucide

`ToastContainer` se monta una sola vez en `App.jsx`. Las operaciones llaman a:

```js
toast.success('Producto agregado correctamente')
toast.error('El navegador no permitió guardar los cambios')
```

Los iconos se importan individualmente para que Vite incluya solamente los utilizados:

```js
import { Plus, Search, Trash2 } from 'lucide-react'
```

Los iconos decorativos llevan `aria-hidden="true"`; los botones incluyen etiquetas accesibles.

## 11. Ejecución y pruebas

Iniciar el entorno:

```powershell
npm run dev
```

Pruebas recomendadas:

| Caso | Resultado esperado |
|---|---|
| Crear un producto válido | Se agrega una fila y aparece una notificación |
| Recargar la página | Los datos permanecen |
| Repetir un SKU | El formulario muestra un error |
| Buscar sin acento | Encuentra palabras que sí tienen acento |
| Cambiar categoría | La tabla muestra solo coincidencias |
| Editar precio o stock | Se actualizan fila y métricas |
| Cancelar eliminación | El registro permanece |
| Confirmar eliminación | Se retira el registro y aparece una notificación |
| Usar pantalla móvil | La interfaz se adapta sin desbordamiento general |

Antes de entregar se ejecutan:

```powershell
npm run lint
npm run build
```

## 12. Publicación en GitHub

Desde `CRUD Web`:

```powershell
git init
git add .
git commit -m "feat: crear CRUD de inventario con React"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/stockly-crud.git
git push -u origin main
```

El repositorio remoto se crea previamente desde GitHub. Se sustituye `TU-USUARIO` por el nombre real de la cuenta.

Para cambios posteriores:

```powershell
git add .
git commit -m "feat: describir cambio"
git push
```

## 13. Despliegue en Netlify

El archivo `netlify.toml` contiene:

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

Procedimiento:

1. Entrar a Netlify y seleccionar **Add new site → Import an existing project**.
2. Elegir GitHub y autorizar el repositorio.
3. Seleccionar `stockly-crud`.
4. Confirmar `npm run build` como comando y `dist` como directorio público.
5. Presionar **Deploy site**.

Cada `git push` a la rama principal genera un despliegue nuevo. La URL entregada tendrá una forma similar a `https://nombre-del-sitio.netlify.app`.

## 14. Conclusión

Stockly implementa las cuatro operaciones CRUD con componentes React, presentación responsive mediante Tailwind, avisos con React Toastify e iconos Lucide. La aplicación valida los registros, conserva los datos en el navegador y puede desplegarse automáticamente desde GitHub hacia Netlify.
