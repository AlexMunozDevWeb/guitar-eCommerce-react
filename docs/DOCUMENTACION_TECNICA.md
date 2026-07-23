# Documentación Técnica — GuitarLA E-Commerce

> **Versión:** 1.0.0  
> **Última actualización:** Julio 2026  
> **Stack:** React 18 + Vite 5 + Bootstrap 5

---

## Tabla de Contenidos

1. [Descripción General](#1-descripción-general)
2. [Stack Tecnológico](#2-stack-tecnológico)
3. [Arquitectura de la Aplicación](#3-arquitectura-de-la-aplicación)
4. [Estructura de Directorios](#4-estructura-de-directorios)
5. [Sistema de Componentes](#5-sistema-de-componentes)
6. [Gestión de Estado](#6-gestión-de-estado)
7. [Flujo de Datos](#7-flujo-de-datos)
8. [Modelo de Datos](#8-modelo-de-datos)
9. [Sistema de Estilos](#9-sistema-de-estilos)
10. [ Persistencia](#10-persistencia)
11. [Manejo de Notificaciones](#11-manejo-de-notificaciones)
12. [Responsive Design](#12-responsive-design)
13. [Guía de Mantenimiento](#13-guía-de-mantenimiento)
14. [Decisiones de Diseño](#14-decisiones-de-diseño)
15. [Limitaciones y Mejoras Futuras](#15-limitaciones-y-mejoras-futuras)

---

## 1. Descripción General

GuitarLA es una aplicación web de comercio electrónico frontend que permite a los usuarios navegar un catálogo de 12 guitarras, agregar productos a un carrito de compras y gestionar las cantidades. La aplicación opera completamente del lado del cliente sin backend, utilizando `localStorage` para la persistencia de datos.

**Alcance actual:**
- Visualización de catálogo de productos
- Carrito de compras con operaciones CRUD
- Notificaciones toast para feedback del usuario
- Persistencia del carrito en localStorage
- Diseño responsive (mobile-first)

---

## 2. Stack Tecnológico

### Dependencias de Produccion

| Paquete | Version | Proposito |
|---------|---------|-----------|
| `react` | ^18.2.0 | Libreria de UI declarativa |
| `react-dom` | ^18.2.0 | Renderizado en DOM del navegador |
| `bootstrap` | ^5.2.3 | Framework CSS (grid, utilidades, componentes) |
| `react-toastify` | ^10.0.5 | Sistema de notificaciones toast |

### Dependencias de Desarrollo

| Paquete | Versión | Propósito |
|---------|---------|-----------|
| `vite` | ^5.2.0 | Build tool y dev server |
| `@vitejs/plugin-react-swc` | ^3.5.0 | Plugin React con compilador SWC |
| `eslint` | ^8.57.0 | Linting estático |
| `eslint-plugin-react` | ^7.34.1 | Reglas específicas de React |
| `eslint-plugin-react-hooks` | ^4.6.0 | Validación de reglas de Hooks |
| `eslint-plugin-react-refresh` | ^0.4.6 | Soporte para Fast Refresh |

### Herramientas del Ecosistema

- **Vite:** Dev server con HMR (Hot Module Replacement) instantáneo
- **SWC:** Compilador de JavaScript/TypeScript escrito en Rust, significativamente más rápido que Babel
- **ESLint:** Detección estática de errores y aplicación de consistencia en el código

---

## 3. Arquitectura de la Aplicación

### Patrón Arquitectónico

La aplicación utiliza un patrón de **Custom Hook como capa de servicio**, donde toda la lógica de negocio y gestión de estado se encapsula en un solo hook (`useCart`). Esto elimina la necesidad de librerías externas como Redux o Context API.

```
┌─────────────────────────────────────────────────────────────┐
│                      CAPA DE PRESENTACIÓN                   │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  App.jsx    │  │ Header.jsx  │  │    Guitar.jsx       │ │
│  │  (Root)     │──│  (Layout)   │  │  (Presentational)   │ │
│  └──────┬──────┘  └─────────────┘  └─────────────────────┘ │
│         │                                                   │
├─────────┼───────────────────────────────────────────────────┤
│         │         CAPA DE LÓGICA DE NEGOCIO                 │
│         │                                                   │
│  ┌──────▼──────────────────────────────────────────────────┐│
│  │                    useCart.js                           ││
│  │  ┌──────────┐ ┌────────────┐ ┌───────────────────────┐ ││
│  │  │ Estado   │ │ Acciones   │ │ Derivados (useMemo)   │ ││
│  │  │ (useState)│ │ (functions)│ │ isEmpty, cartTotal    │ ││
│  │  └──────────┘ └────────────┘ └───────────────────────┘ ││
│  │  ┌──────────────────────────────────────────────────────┐│
│  │  │ Side Effects (useEffect) → localStorage sync        ││
│  │  └──────────────────────────────────────────────────────┘│
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                    CAPA DE DATOS                             │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                    db.js                               ││
│  │  Array estático de 12 objetos guitarra                 ││
│  │  { id, name, image, description, price }               ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                   CAPA DE PERSISTENCIA                       │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │              localStorage (navegador)                  ││
│  │  Key: "cart" → JSON.stringify(cart)                     ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

### Principios Arquitectónicos

1. **Separación de Concerns:** Cada componente tiene una responsabilidad única.
2. **Unidireccionalidad:** Los datos fluyen de padre a hijo vía props.
3. **Inmutabilidad:** El estado nunca se muta directamente; se crean nuevos arrays/objetos.
4. **Derivación de Estado:** Valores calculados (`isEmpty`, `cartTotal`) se derivan del estado existente usando `useMemo`.

---

## 4. Estructura de Directorios

```
guitar-eCommerce-react/
│
├── public/                          # Archivos estáticos servidos directamente
│   └── img/                         # Assets de imágenes
│       ├── guitarra_01.jpg ~ 12.jpg # Fotos de productos (12 guitarras)
│       ├── carrito.png              # Icono del carrito de compras
│       ├── header.jpg               # Imagen de fondo del header
│       ├── logo.svg                 # Logo de la marca GuitarLA
│       └── cursos_bg.jpg            # Imagen de fondo (sección cursos)
│
├── src/                             # Código fuente de la aplicación
│   ├── components/                  # Componentes React
│   │   ├── Guitar.jsx              # Tarjeta de producto individual
│   │   └── Header.jsx              # Header + carrito dropdown
│   │
│   ├── data/                        # Capa de datos
│   │   └── db.js                   # Catálogo estático de productos
│   │
│   ├── hooks/                       # Hooks personalizados
│   │   └── useCart.js              # Toda la lógica del carrito
│   │
│   ├── App.jsx                      # Componente raíz de la aplicación
│   ├── main.jsx                     # Entry point (ReactDOM.createRoot)
│   └── index.css                    # Estilos globales + Bootstrap embebido
│
├── index.html                       # HTML de entrada (Vite)
├── package.json                     # Dependencias y scripts npm
├── vite.config.js                   # Configuración de Vite
├── .eslintrc.cjs                    # Configuración de ESLint
├── .gitignore                       # Archivos ignorados por Git
└── README.md                        # Documentación del proyecto
```

---

## 5. Sistema de Componentes

### Árbol de Componentes

```
<StrictMode>
  <App>                              # Raíz — usa useCart()
    <ToastContainer />               # Contenedor de notificaciones
    <Header>                         # Header con navegación y carrito
      <Guitar /> × N                 # Carrito dropdown (lista de ítems)
    </Header>
    <main>
      <Guitar /> × 12                # Cuadrícula de productos
    </main>
    <footer />                       # Footer inline (JSX en App)
  </App>
</StrictMode>
```

### Componente: `App.jsx`

**Responsabilidad:** Componente raíz que orquesta la aplicación.

- Inicializa el hook `useCart()`
- Pasa props a `Header` y cada `Guitar`
- Renderiza `ToastContainer` para notificaciones
- Renderiza el footer (inline)

**Props recibidas de `useCart()`:**
```javascript
const { cart, isEmpty, cartTotal, addToCart, removeFromCart,
        increaseQuantity, decreaseQuantity, emptyCart } = useCart();
```

### Componente: `Header.jsx`

**Responsabilidad:** Barra de navegación superior con carrito dropdown.

- Muestra logo y enlaces de navegación (no funcionales, solo visual)
- Icono de carrito con dropdown al hacer hover
- Tabla de ítems en el carrito con controles +/- y botón de eliminar
- Botón "Vaciar Carrito"
- Estado vacío: mensaje "El carrito está vacío"
- Total del carrito en tiempo real

**Props:**
| Prop | Tipo | Descripción |
|------|------|-------------|
| `cart` | `Array` | Lista de ítems en el carrito |
| `isEmpty` | `Boolean` | Indica si el carrito está vacío |
| `cartTotal` | `Number` | Precio total formateado |
| `removeFromCart` | `Function` | Handler para eliminar un ítem |
| `increaseQuantity` | `Function` | Handler para incrementar cantidad |
| `decreaseQuantity` | `Function` | Handler para decrementar cantidad |
| `emptyCart` | `Function` | Handler para vaciar el carrito |

### Componente: `Guitar.jsx`

**Responsabilidad:** Tarjeta de presentación de un producto individual.

- Muestra imagen, nombre, descripción y precio
- Botón "Agregar al Carrito"

**Props:**
| Prop | Tipo | Descripción |
|------|------|-------------|
| `guitar` | `Object` | Objeto del producto `{ id, name, image, description, price }` |
| `addToCart` | `Function` | Handler para agregar al carrito |

---

## 6. Gestión de Estado

### Estado Principal

El estado se gestiona mediante un **Custom Hook** (`useCart`) que encapsula:

```javascript
// Estado principal
const [cart, setCart] = useState([]);

// Datos estáticos
const [data] = useState(db);
```

### Estado Derivado (useMemo)

Valores calculados que dependen del estado principal:

```javascript
// ¿El carrito está vacío?
const isEmpty = useMemo(() => cart.length === 0, [cart]);

// Precio total del carrito
const cartTotal = useMemo(() => cart.reduce((total, item) => total + (item.price * item.quantity), 0), [cart]);
```

**¿Por qué `useMemo`?**
- Evita recálculos en cada renderizado
- Solo se recalcula cuando `cart` cambia
- Optimización de rendimiento para valores derivados

### Acciones del Carrito

#### `addToCart(item)`
```javascript
const addToCart = (item) => {
    const itemExists = cart.findIndex(guitar => guitar.id === item.id);

    if (itemExists >= 0) {
        // Incrementar cantidad si ya existe (máx. 5)
        const updatedCart = cart.map(guitar => {
            if (guitar.id === item.id && guitar.quantity < MAX_ITEMS_CART) {
                return { ...guitar, quantity: guitar.quantity + 1 };
            }
            return guitar;
        });
        setCart(updatedCart);
    } else {
        // Agregar nuevo ítem con cantidad 1
        item.quantity = 1;
        setCart([...cart, item]);
    }
};
```

#### `removeFromCart(id)`
```javascript
const removeFromCart = (id) => {
    setCart(cart.filter(guitar => guitar.id !== id));
};
```

#### `increaseQuantity(id)` / `decreaseQuantity(id)`
```javascript
const increaseQuantity = (id) => {
    const updatedCart = cart.map(guitar => {
        if (guitar.id === id && guitar.quantity < MAX_ITEMS_CART) {
            return { ...guitar, quantity: guitar.quantity + 1 };
        }
        return guitar;
    });
    setCart(updatedCart);
};

const decreaseQuantity = (id) => {
    const updatedCart = cart.map(guitar => {
        if (guitar.id === id && guitar.quantity > MIN_ITEMS_CART) {
            return { ...guitar, quantity: guitar.quantity - 1 };
        }
        return guitar;
    });
    setCart(updatedCart);
};
```

#### `emptyCart()`
```javascript
const emptyCart = () => {
    setCart([]);
};
```

### Constantes de Control

```javascript
const MAX_ITEMS_CART = 5;
const MIN_ITEMS_CART = 1;
```

---

## 7. Flujo de Datos

```
┌─────────────────────────────────────────────────────────────────┐
│                         FLUJO DE DATOS                          │
│                                                                 │
│  db.js ──→ useState(data) ──→ data (catálogo)                  │
│                                                                 │
│  useState(cart) ──→ cart ──┬──→ Header.jsx (dropdown carrito)  │
│                            └──→ Guitar.jsx × 12 (catálogo)     │
│                                                                 │
│  cart ──→ useMemo(isEmpty) ──→ isEmpty ──→ Header.jsx          │
│  cart ──→ useMemo(cartTotal) ──→ cartTotal ──→ Header.jsx      │
│                                                                 │
│  addToCart(item) ──→ setCart() ──→ cart cambia                 │
│                                      │                          │
│                    ┌─────────────────┘                          │
│                    ▼                                            │
│              useEffect detecta cambio en [cart]                │
│                    │                                            │
│                    ▼                                            │
│              localStorage.setItem("cart", JSON.stringify(cart)) │
│                                                                 │
│  Usuario recarga página                                        │
│                    │                                            │
│                    ▼                                            │
│              useEffect lee localStorage al montar              │
│                    │                                            │
│                    ▼                                            │
│              setCart(JSON.parse(localStorage.getItem("cart")))  │
└─────────────────────────────────────────────────────────────────┘
```

### Flujo de Interacción del Usuario

1. **Agregar producto:** Usuario hace clic en "Agregar al Carrito" → `addToCart(guitar)` → `setCart()` → React re-renderiza → Toast de éxito
2. **Incrementar cantidad:** Usuario hace clic en "+" → `increaseQuantity(id)` → `setCart()` → React re-renderiza → Toast de éxito
3. **Decrementar cantidad:** Usuario hace clic en "-" → `decreaseQuantity(id)` → `setCart()` → React re-renderiza → Toast de advertencia
4. **Eliminar producto:** Usuario hace clic en "X" → `removeFromCart(id)` → `setCart()` → React re-renderiza → Toast de advertencia
5. **Vaciar carrito:** Usuario hace clic en "Vaciar Carrito" → `emptyCart()` → `setCart([])` → React re-renderiza → Toast de error

---

## 8. Modelo de Datos

### Objeto Guitarra (db.js)

```javascript
{
    id: Number,          // Identificador único
    name: String,        // Nombre del producto (ej: "Guitarra Lagrima")
    image: String,       // Ruta relativa de la imagen (ej: "/img/guitarra_01.jpg")
    description: String, // Descripción HTML con formato
    price: Number        // Precio en unidades monetarias
}
```

### Objeto CartItem (en estado)

```javascript
{
    id: Number,          // ID del producto (mismo que Guitarra)
    name: String,        // Nombre del producto
    image: String,       // Ruta de la imagen
    price: Number,       // Precio unitario
    description: String, // Descripción (se preserva al agregar)
    quantity: Number     // Cantidad en el carrito (1-5)
}
```

### Almacenamiento en localStorage

```
Key:    "cart"
Value:  JSON.stringify(Array<CartItem>)
Ejemplo: '[{"id":1,"name":"Guitarra Lagrima","image":"/img/guitarra_01.jpg","price":299,"quantity":2}]'
```

---

## 9. Sistema de Estilos

### Enfoque de Estilos

La application utiliza **Bootstrap 5.2.3** instalado via npm, importado via CSS `@import` en `index.css`, complementado con estilos personalizados.

### Estructura de `index.css`

```css
@import 'bootstrap/dist/css/bootstrap.min.css';  /* Bootstrap desde node_modules */

:root {
  --bs-primary: #e99401;       /* Color primario personalizado (naranja) */
  --bs-dark: #262626;          /* Color oscuro personalizado */
  --bs-body-font-family: 'Outfit', sans-serif;  /* Fuente custom */
}

/* Estilos personalizados de la aplicacion */
/* ... header, carrito, animaciones ... */
```

### Clases Bootstrap Utilizadas

| Categoria | Clases |
|-----------|--------|
| **Grid** | `container-xl`, `row`, `col-4`, `col-8`, `col-md-3`, `col-md-6`, `col-lg-4` |
| **Flexbox** | `d-flex`, `justify-content-center`, `justify-content-end`, `justify-content-md-between`, `align-items-start`, `align-items-center` |
| **Botones** | `btn`, `btn-dark`, `btn-danger` |
| **Imagenes** | `img-fluid` |
| **Tabla** | `table` |
| **Tipografia** | `text-center`, `text-white`, `text-uppercase`, `text-end`, `fw-bold`, `fs-3`, `fs-4` |
| **Espaciado** | `p-2`, `p-3`, `px-5`, `py-2`, `py-5`, `mt-3`, `mt-4`, `mt-5`, `my-4`, `m-md-0` |
| **Background** | `bg-white`, `bg-dark` |
| **Layout** | `w-100`, `gap-4` |

### Google Fonts

- **Fuente:** Outfit (pesos 400, 700, 900)
- **Carga:** Via CDN de Google Fonts en `index.html`

### Animaciones CSS

```css
/* Guitarra decorativa del header — entrada desde la izquierda */
@keyframes slideIn {
    from { transform: translateX(-100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}

/* Imagen de producto — efecto zoom al hover */
.guitarra img:hover {
    transform: scale(1.05);
    transition: transform 0.3s ease;
}
```

---

## 10. Persistencia

### Mecanismo

La persistencia se implementa mediante `localStorage` del navegador, sincronizada automáticamente con el estado de React.

### Sincronización (Estado → localStorage)

```javascript
useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
}, [cart]);
```

**Trigger:** Cada vez que `cart` cambia (add, remove, increase, decrease, empty).

### Restauración (localStorage → Estado)

```javascript
useEffect(() => {
    const cartStorage = localStorage.getItem("cart");
    if (cartStorage) {
        setCart(JSON.parse(cartStorage));
    }
}, []);
```

**Trigger:** Una sola vez al montar el componente (array de dependencias vacío `[]`).

### Flujo Completo

```
1. Usuario agrega producto → setCart([...cart, item])
2. useEffect detecta cambio en [cart] → localStorage.setItem("cart", ...)
3. Usuario recarga página → useEffect lee localStorage → setCart(JSON.parse(...))
4. Estado se restaura con los mismos ítems
```

---

## 11. Manejo de Notificaciones

### Librería: react-toastify

La aplicación utiliza `react-toastify` para mostrar notificaciones contextuales al usuario.

### Configuración Global

```jsx
<ToastContainer
    position="top-center"
    autoClose={2000}
    hideProgressBar={false}
    closeOnClick
    pauseOnHover
    theme="colored"
/>
```

### Tipos de Toast

| Evento | Tipo | Color | Mensaje |
|--------|------|-------|---------|
| Agregar producto | `toast.success` | Verde | "Agregado al Carrito" |
| Incrementar cantidad | `toast.success` | Verde | "Agregado al Carrito" |
| Decrementar cantidad | `toast.warning` | Amarillo | "Eliminado del Carrito" |
| Eliminar producto | `toast.warning` | Amarillo | "Eliminado del Carrito" |
| Vaciar carrito | `toast.error` | Rojo | "Se ha vaciado el carrito" |

---

## 12. Responsive Design

### Breakpoints Utilizados

La aplicación sigue un enfoque **mobile-first** con breakpoints de Bootstrap:

| Breakpoint | Clase Bootstrap | Comportamiento |
|------------|----------------|----------------|
| `< 576px` | (xs) | 1 columna de productos, header apilado |
| `≥ 576px` | `col-sm` | 1 columna de productos |
| `≥ 768px` | `col-md` | 2 columnas de productos |
| `≥ 992px` | `col-lg` | 3 columnas, header horizontal, guitarra decorativa visible |

### Adaptaciones por Breakpoint

- **Mobile:** Header vertical, carrito accesible por hover/clic, productos en 1 columna
- **Tablet:** Productos en 2 columnas
- **Desktop:** Header horizontal completo, productos en 3 columnas, guitarra decorativa animada en el header

---

## 13. Guía de Mantenimiento

### Agregar un Nuevo Producto

1. Agregar imagen en `public/img/` con nombre descriptivo
2. Agregar objeto al array en `src/data/db.js`:
```javascript
{
    id: 13,                          // Siguiente ID disponible
    name: "Nueva Guitarra",
    image: "/img/guitarra_13.jpg",
    description: "Descripción del producto",
    price: 399
}
```

### Modificar Límites de Cantidad

Editar constantes en `src/hooks/useCart.js`:
```javascript
const MAX_ITEMS_CART = 5;  // Cambiar según necesidad
const MAX_ITEMS_CART = 1;  // Cambiar según necesidad
```

### Agregar Nuevo Campo al Producto

1. Actualizar modelo en `src/data/db.js`
2. Actualizar `Guitar.jsx` para mostrar el nuevo campo
3. Actualizar `Header.jsx` si el campo es relevante en el carrito
4. Actualizar modelo `CartItem` en la lógica de `useCart.js`

### Cambiar Estilos

- **Variables CSS globales:** Editar variables en `:root` al inicio de `index.css`
- **Estilos de componente:** Buscar selectores correspondientes al final de `index.css`
- **Bootstrap:** Importar/remover modulos en la linea `@import` de `index.css`

### Agregar Nuevo Componente

1. Crear archivo en `src/components/NombreComponente.jsx`
2. Importar en `App.jsx`
3. Recibir props desde `App.jsx` (datos del carrito si es necesario)
4. Estilos correspondientes en `index.css`

---

## 14. Decisiones de Diseño

### Por que Custom Hook en lugar de Redux/Context?

| Criterio | Custom Hook | Redux/Context |
|----------|-------------|---------------|
| Complejidad | Simple, adecuado para este scope | Overkill para un carrito basico |
| Performance | Sin overhead de providers | Provider nesting |
| Bundle size | 0KB adicionales | ~10KB+ (redux + react-redux) |
| Curva de aprendizaje | Baja | Media-Alta |
| Escalabilidad | Limitada | Alta |

**Decision:** Para una aplicacion con un solo estado compartido (carrito) y 2 componentes consumidores, un Custom Hook es la solucion mas elegante y performante.

### Por que Bootstrap via npm en lugar de CSS embebido?

Bootstrap esta instalado como dependencia de produccion via npm (`bootstrap@^5.2.3`) e importado via `@import` en `index.css`. Esto permite:

- **Actualizaciones seguras:** `npm update bootstrap` actualiza a ultimas versiones
- **Integracion con build tools:** Vite procesa y optimiza el CSS automaticamente
- **Consistencia:** El CSS de Bootstrap siempre esta sincronizado con la version instalada
- **Tree-shaking:** Solo se incluyen los estilos que se importan (en este caso el CSS completo de Bootstrap)

### ¿Por qué datos estáticos en lugar de API?

- La aplicación es un demo/portfolio
- No hay necesidad de backend para catálogo de 12 productos
- Elimina dependencias externas y puntos de fallo
- Facilita el deploy en hosting estático (Netlify)

### ¿Por qué `localStorage` en lugar de cookies o IndexedDB?

- Suficiente para un carrito de compras (pocos datos)
- API simple y ampliamente soportada
- No requiere configuración adicional
- Sincronización sencilla con React state

---

## 15. Limitaciones y Mejoras Futuras

### Limitaciones Actuales

| Limitacion | Impacto | Solucion Potencial |
|-----------|---------|-------------------|
| Sin backend | No hay persistencia en servidor, usuarios no compartidos | Integrar API REST o GraphQL |
| Sin autenticacion | No hay login ni usuarios | Implementar Auth0, Firebase Auth o JWT |
| Sin pasarela de pago | No hay checkout real | Integrar Stripe, PayPal o MercadoPago |
| Sin tests | No hay cobertura de pruebas | Agregar Jest + React Testing Library |
| Sin TypeScript | Sin tipos estaticos | Migrar archivos .jsx a .tsx |
| Sin routing | Solo una vista | Agregar react-router-dom para navegacion |
| Sin SEO | SPA sin prerenderizado | Implementar SSR con Next.js o prerender |
| Datos hardcodeados | No se pueden agregar productos sin modificar codigo | Conectar a CMS o base de datos

### Mejoras Recomendadas (Prioridad)

**Alta:**
1. Migrar a TypeScript para tipado estatico
2. Agregar testing (unit + integration)
3. Implementar lazy loading de imagenes
4. Conectar a API backend real

**Media:**
5. Implementar routing con react-router-dom
6. Agregar pagina de detalle de producto
7. Implementar busqueda y filtros
8. Agregar pagina de checkout
9. Implementar PWA (Progressive Web App)

**Baja:**
10. Migrar a Next.js para SSR/SSG
11. Agregar internacionalización (i18n)
12. Implementar modo oscuro
13. Agregar animaciones con Framer Motion

---

*Documento generado para GuitarLA E-Commerce — Julio 2026*
