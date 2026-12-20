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
| `react` | ^19.3.1 | Libreria de UI declarativa |
| `react-dom` | ^19.3.1 | Renderizado en DOM del navegador |
| `bootstrap` | ^5.3.9 | Framework CSS (grid, utilidades, componentes) |
| `react-toastify` | ^11.2.0 | Sistema de notificaciones toast (inyecta su propio CSS) |

### Dependencias de Desarrollo

| Paquete | Versión | Propósito |
|---------|---------|-----------|
| `vite` | ^8.4.4 | Build tool y dev server (Rolldown) |
| `@vitejs/plugin-react` | ^6.3.1 | Plugin React para Vite (JSX + Fast Refresh) |
| `eslint` / `@eslint/js` | ^9.39.5 | Linting estático (flat config) |
| `globals` | ^17.15.0 | Variables globales por entorno para ESLint |
| `eslint-plugin-react` | ^7.37.5 | Reglas específicas de React |
| `eslint-plugin-react-hooks` | ^7.1.1 | Reglas de Hooks y del React Compiler |
| `eslint-plugin-react-refresh` | ^0.5.8 | Soporte para Fast Refresh |
| `vitest` | ^5.1.2 | Runner de tests integrado con Vite |
| `jsdom` | ^31.3.0 | DOM simulado para los tests |
| `@testing-library/react` | ^16.3.3 | Render y consultas de componentes en tests |
| `@testing-library/user-event` | ^14.6.15 | Simulación de clics y teclado en tests |
| `@testing-library/jest-dom` | ^8.0.0 | Matchers de DOM (`toBeDisabled`, `toHaveClass`…) |

### Herramientas del Ecosistema

- **Vite:** Dev server con HMR (Hot Module Replacement) instantáneo
- **ESLint:** Detección estática de errores y aplicación de consistencia en el código
- **Vitest:** Tests del carrito (`CartProvider`), del `Header` y de `formatCurrency` (`npm test`)
- **GitHub Actions:** `.github/workflows/ci.yml` ejecuta lint, tests y build en cada push a `main` y en cada pull request

Requiere **Node.js 20.19 o superior** (Vite 8).

---

## 3. Arquitectura de la Aplicación

### Patrón Arquitectónico

El estado del carrito vive en un **Context de React** (`CartProvider`). Los componentes que lo necesitan lo leen con el hook `useCart()`, en lugar de recibirlo por props desde `App`. No se usa ninguna librería externa de estado (Redux, Zustand…).

```
┌─────────────────────────────────────────────────────────────┐
│                      CAPA DE PRESENTACIÓN                   │
│                                                             │
│  App.jsx ──┬── Header.jsx ── Cart.jsx ── CartItem.jsx × N   │
│            └── Guitar.jsx × 12                              │
│                                                             │
│  Todos leen el carrito con useCart() (sin prop drilling)    │
├─────────────────────────────────────────────────────────────┤
│                  CAPA DE LÓGICA DE NEGOCIO                  │
│                                                             │
│  context/CartProvider.jsx                                   │
│   · Estado: cart = [{ id, quantity }]  (useState)           │
│   · Acciones: addToCart, increaseQuantity, decreaseQuantity,│
│               removeFromCart, emptyCart                     │
│   · Derivados: cart con datos de db, isEmpty, cartTotal,    │
│                totalItems                                   │
│   · Side effect: sincroniza con localStorage (useEffect)    │
├─────────────────────────────────────────────────────────────┤
│                        CAPA DE DATOS                        │
│                                                             │
│  data/db.js → 12 guitarras { id, name, image, description,  │
│               price }                                       │
├─────────────────────────────────────────────────────────────┤
│                     CAPA DE PERSISTENCIA                    │
│                                                             │
│  localStorage (navegador) · Key "cart" → [{ id, quantity }] │
└─────────────────────────────────────────────────────────────┘
```

### Principios Arquitectónicos

1. **Separación de responsabilidades:** cada componente hace una sola cosa (`Header` abre y cierra el carrito, `Cart` lo pinta, `CartItem` pinta una fila).
2. **Una sola fuente de verdad:** el carrito guarda solo `{ id, quantity }`; nombre, precio e imagen se leen siempre del catálogo (`db.js`).
3. **Inmutabilidad:** el estado nunca se muta; las actualizaciones usan la forma funcional `setCart(prev => ...)`.
4. **Estado derivado:** `isEmpty`, `cartTotal` y `totalItems` se calculan a partir de `cart`, no se guardan aparte.

---

## 4. Estructura de Directorios

```
guitar-eCommerce-react/
│
├── public/                          # Archivos estáticos servidos directamente
│   ├── favicon.svg                  # Icono de la pestaña
│   └── img/                         # Assets de imágenes
│       ├── guitarra_01.webp ~ 12    # Fotos de productos (12 guitarras, WebP)
│       ├── carrito.png              # Icono del carrito de compras
│       ├── header.webp              # Imagen de fondo del header
│       └── logo.svg                 # Logo de la marca GuitarLA
│
├── src/                             # Código fuente de la aplicación
│   ├── components/                  # Componentes React
│   │   ├── Cart.jsx                # Contenido del carrito desplegable
│   │   ├── CartItem.jsx            # Fila de un producto en el carrito
│   │   ├── Guitar.jsx              # Tarjeta de producto individual
│   │   ├── Header.jsx              # Header + botón que abre el carrito
│   │   └── Header.test.jsx         # Tests del desplegable y accesibilidad
│   │
│   ├── constants/
│   │   └── cart.js                 # MAX/MIN_ITEMS_CART y clave de localStorage
│   │
│   ├── context/
│   │   ├── CartContext.js          # createContext() del carrito
│   │   ├── CartProvider.jsx        # Estado y lógica del carrito
│   │   └── CartProvider.test.jsx   # Tests de acciones, límites y localStorage
│   │
│   ├── data/                        # Capa de datos
│   │   └── db.js                   # Catálogo estático de productos
│   │
│   ├── helpers/
│   │   ├── formatCurrency.js       # Formato de precios en euros (es-ES)
│   │   └── formatCurrency.test.js  # Tests del formato de moneda
│   │
│   ├── test/
│   │   └── setup.js                # Configuración común de los tests
│   │
│   ├── hooks/
│   │   └── useCart.js              # Acceso al contexto del carrito
│   │
│   ├── App.jsx                      # Componente raíz de la aplicación
│   ├── main.jsx                     # Entry point (ReactDOM.createRoot + CartProvider)
│   └── index.css                    # Estilos globales + Bootstrap
│
├── index.html                       # HTML de entrada (Vite)
├── package.json                     # Dependencias y scripts npm
├── vite.config.js                   # Configuración de Vite y Vitest
├── eslint.config.js                 # Configuración de ESLint 9 (flat config)
├── .github/workflows/ci.yml         # CI: lint, tests y build
├── .gitignore                       # Archivos ignorados por Git
└── README.md                        # Documentación del proyecto
```

---

## 5. Sistema de Componentes

### Árbol de Componentes

```
<StrictMode>
  <CartProvider>                     # Estado global del carrito
    <App>                            # Raíz — lee el catálogo con useCart()
      <ToastContainer />             # Contenedor de notificaciones
      <Header>                       # Logo + botón del carrito
        <Cart>                       # Desplegable del carrito
          <CartItem /> × N           # Una fila por producto
        </Cart>
      </Header>
      <main>
        <Guitar /> × 12              # Cuadrícula de productos
      </main>
      <footer />                     # Footer inline (JSX en App)
    </App>
  </CartProvider>
</StrictMode>
```

### Componente: `App.jsx`

**Responsabilidad:** estructura de la página.

- Lee `catalog` con `useCart()` y pinta un `Guitar` por producto
- Renderiza `ToastContainer` con la configuración global de los avisos
- Renderiza el footer (inline)

No recibe props.

### Componente: `Header.jsx`

**Responsabilidad:** barra superior con el logo y el botón del carrito.

- El icono del carrito es un `<button>` que abre y cierra el desplegable con clic, toque o teclado
- El desplegable se cierra con **Escape** (el foco vuelve al botón) o con un clic fuera
- Muestra un contador con el total de unidades (`totalItems`)
- `aria-expanded`, `aria-controls` y un `aria-label` que indica el número de productos

No recibe props; lee `totalItems` con `useCart()`.

### Componente: `Cart.jsx`

**Responsabilidad:** contenido del carrito desplegable.

- Estado vacío: "El carrito está vacío"
- Tabla de productos (una fila `CartItem` por producto)
- Total a pagar y botón "Vaciar carrito"

**Props:**
| Prop | Tipo | Descripción |
|------|------|-------------|
| `id` | `String` | `id` del contenedor (lo usa `aria-controls` del botón) |
| `isOpen` | `Boolean` | Si el desplegable está visible |

### Componente: `CartItem.jsx`

**Responsabilidad:** una fila del carrito.

- Imagen, nombre y precio del producto
- Botones `−` / `+` (se desactivan en 1 y en 5 unidades) y botón `X` para eliminar
- Cada botón tiene un `aria-label` con el nombre del producto

**Props:**
| Prop | Tipo | Descripción |
|------|------|-------------|
| `item` | `Object` | Producto del carrito `{ id, name, image, price, quantity }` |

### Componente: `Guitar.jsx`

**Responsabilidad:** tarjeta de presentación de un producto.

- Muestra imagen (con `loading="lazy"`), nombre, descripción y precio
- Botón "Agregar al carrito" que llama a `addToCart` desde `useCart()`

**Props:**
| Prop | Tipo | Descripción |
|------|------|-------------|
| `guitar` | `Object` | Objeto del producto `{ id, name, image, description, price }` |

---

## 6. Gestión de Estado

### Estado Principal

El estado vive en `CartProvider` (`src/context/CartProvider.jsx`):

```javascript
// Solo se guarda el id y la cantidad de cada producto.
const [cart, setCart] = useState(loadCart); // [{ id, quantity }]
```

`loadCart` lee `localStorage` de forma segura (ver [Persistencia](#10-persistencia)).

### Estado Derivado

```javascript
// Une las cantidades con los datos actuales del catálogo
const cartItems = useMemo(() => cart.map(/* ... */), [cart]);

const isEmpty = cartItems.length === 0;
const cartTotal = cartItems.reduce((t, item) => t + item.quantity * item.price, 0);
const totalItems = cartItems.reduce((t, item) => t + item.quantity, 0);
```

Al exponerlo, `cart` es `cartItems`: cada producto con sus datos del catálogo y su `quantity`.

### Acciones del Carrito

Todas las acciones comprueban el límite **antes** de actualizar, lanzan el aviso correspondiente y actualizan con la forma funcional de `setCart`, para no trabajar con un estado desactualizado.

```javascript
const clampQuantity = (q) => Math.min(Math.max(q, MIN_ITEMS_CART), MAX_ITEMS_CART);

const changeQuantity = (cart, id, delta) =>
  cart.map((item) =>
    item.id === id ? { ...item, quantity: clampQuantity(item.quantity + delta) } : item
  );

function addToCart(guitar) {
  if (getQuantity(guitar.id) >= MAX_ITEMS_CART) {
    toast.info(`Máximo ${MAX_ITEMS_CART} unidades por producto`);
    return;
  }
  toast.success("Agregado al carrito");
  setCart((prev) =>
    prev.some((item) => item.id === guitar.id)
      ? changeQuantity(prev, guitar.id, 1)
      : [...prev, { id: guitar.id, quantity: 1 }]
  );
}
```

| Acción | Qué hace |
|--------|----------|
| `addToCart(guitar)` | Añade el producto o suma 1 (máx. 5; si no, aviso de máximo) |
| `increaseQuantity(id)` | Suma 1 (máx. 5; si no, aviso de máximo) |
| `decreaseQuantity(id)` | Resta 1 (mín. 1) |
| `removeFromCart(id)` | Quita el producto del carrito |
| `emptyCart()` | Vacía el carrito |

### Constantes de Control

En `src/constants/cart.js`:

```javascript
export const MAX_ITEMS_CART = 5;
export const MIN_ITEMS_CART = 1;
export const CART_STORAGE_KEY = "cart";
```

### Hook `useCart()`

```javascript
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return context;
}
```

Devuelve `{ catalog, cart, isEmpty, cartTotal, totalItems, addToCart, increaseQuantity, decreaseQuantity, removeFromCart, emptyCart }`.

---

## 7. Flujo de Datos

```
┌─────────────────────────────────────────────────────────────────┐
│                         FLUJO DE DATOS                          │
│                                                                 │
│  Al cargar: localStorage ──→ loadCart() ──→ cart [{id,quantity}]│
│                                                                 │
│  cart + db.js ──→ cartItems ──┬──→ isEmpty, cartTotal,          │
│                               │    totalItems                   │
│                               ▼                                 │
│                    CartContext (useCart)                        │
│                    ├──→ Header  (totalItems)                    │
│                    ├──→ Cart    (cart, isEmpty, cartTotal)      │
│                    ├──→ CartItem (acciones de cantidad)         │
│                    └──→ Guitar  (addToCart)                     │
│                                                                 │
│  Acción ──→ setCart(prev => ...) ──→ cart cambia                │
│                                        │                        │
│                                        ▼                        │
│              useEffect([cart]) ──→ localStorage.setItem(...)    │
└─────────────────────────────────────────────────────────────────┘
```

### Flujo de Interacción del Usuario

1. **Agregar producto:** clic en "Agregar al carrito" → `addToCart(guitar)` → aviso de éxito (o de máximo si ya hay 5)
2. **Incrementar cantidad:** clic en "+" → `increaseQuantity(id)` → aviso de éxito
3. **Decrementar cantidad:** clic en "−" → `decreaseQuantity(id)` → aviso de advertencia
4. **Eliminar producto:** clic en "X" → `removeFromCart(id)` → aviso de advertencia
5. **Vaciar carrito:** clic en "Vaciar carrito" → `emptyCart()` → aviso de error

---

## 8. Modelo de Datos

### Objeto Guitarra (db.js)

```javascript
{
    id: Number,          // Identificador único
    name: String,        // Nombre del producto (ej: "Lukather")
    image: String,       // Nombre del archivo sin extensión (ej: "guitarra_01")
    description: String, // Descripción en texto plano
    price: Number        // Precio en euros
}
```

### Ítem del carrito en el estado

```javascript
{
    id: Number,          // ID del producto (mismo que Guitarra)
    quantity: Number     // Cantidad en el carrito (1-5)
}
```

### Ítem del carrito expuesto por `useCart()`

Es el objeto Guitarra del catálogo más `quantity`:

```javascript
{ id, name, image, description, price, quantity }
```

### Almacenamiento en localStorage

```
Key:     "cart"
Value:   JSON.stringify(Array<{ id, quantity }>)
Ejemplo: '[{"id":1,"quantity":2},{"id":3,"quantity":1}]'
```

### Formato de precios

Los precios se muestran con `formatCurrency()` (`src/helpers/formatCurrency.js`), que usa `Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", useGrouping: "always" })`. Ejemplo: `1.007,00 €`.

---

## 9. Sistema de Estilos

### Enfoque de Estilos

La aplicación utiliza **Bootstrap 5.3** instalado via npm, importado con `@import` en `index.css`, complementado con estilos personalizados.

### Estructura de `index.css`

```css
@import 'bootstrap/dist/css/bootstrap.min.css';  /* Bootstrap desde node_modules */

:root {
  --bs-primary: #e99401;       /* Color primario personalizado (naranja) */
  --bs-dark: #262626;          /* Color oscuro personalizado */
  --bs-body-font-family: 'Outfit', sans-serif;  /* Fuente custom */
}

/* Estilos personalizados: carrito (.carrito, .carrito-toggle,
   .carrito-badge, #carrito.is-open), títulos y header */
```

El desplegable del carrito está oculto por defecto y se muestra cuando tiene la clase `is-open`, que `Header` añade según su estado.

### Clases Bootstrap Utilizadas

| Categoria | Clases |
|-----------|--------|
| **Grid** | `container-xl`, `row`, `col-4`, `col-8`, `col-md-3`, `col-md-6`, `col-lg-4` |
| **Flexbox** | `d-flex`, `justify-content-center`, `justify-content-end`, `justify-content-md-between`, `align-items-start`, `align-items-center`, `gap-2` |
| **Botones** | `btn`, `btn-dark`, `btn-danger` |
| **Imagenes** | `img-fluid` |
| **Tabla** | `table`, `align-middle` |
| **Tipografia** | `text-center`, `text-white`, `text-uppercase`, `text-end`, `fw-bold`, `fs-3`, `fs-4` |
| **Espaciado** | `p-2`, `p-3`, `py-5`, `mt-3`, `mt-4`, `mt-5`, `my-4`, `m-md-0` |
| **Background** | `bg-white`, `bg-dark` |
| **Layout** | `w-100` |
| **Accesibilidad** | `visually-hidden` |

### Google Fonts

- **Fuente:** Outfit (pesos 400, 700, 900)
- **Carga:** Via CDN de Google Fonts en `index.html`

---

## 10. Persistencia

### Mecanismo

El carrito se guarda en `localStorage`. Solo se guarda `{ id, quantity }` de cada producto.

### Restauración (localStorage → Estado)

Se hace una sola vez, como valor inicial de `useState`:

```javascript
function loadCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    if (!Array.isArray(stored)) return [];

    return stored
      .filter((item) => item && db.some((g) => g.id === item.id) && Number.isInteger(item.quantity))
      .map(({ id, quantity }) => ({ id, quantity: clampQuantity(quantity) }));
  } catch {
    return [];
  }
}
```

- Si el valor está corrupto o no es un array, el carrito empieza vacío.
- Se descartan los productos que ya no existen en el catálogo.
- Las cantidades se ajustan al rango 1-5.
- Los carritos guardados con el formato antiguo (producto completo) se convierten solos a `{ id, quantity }`.

### Sincronización (Estado → localStorage)

```javascript
useEffect(() => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // localStorage puede no estar disponible (modo privado, cuota llena…)
  }
}, [cart]);
```

**Trigger:** cada vez que `cart` cambia.

### Flujo Completo

```
1. Usuario agrega producto → setCart(prev => [...prev, { id, quantity: 1 }])
2. useEffect detecta cambio en [cart] → localStorage.setItem("cart", ...)
3. Usuario recarga la página → useState(loadCart) lee y valida localStorage
4. El carrito se restaura con precios y nombres actuales del catálogo
```

---

## 11. Manejo de Notificaciones

### Librería: react-toastify

La aplicación utiliza `react-toastify` para mostrar notificaciones contextuales al usuario.

### Configuración Global

En `App.jsx`; las acciones llaman a `toast.success(...)`, `toast.warning(...)`, etc. sin repetir opciones:

```jsx
<ToastContainer role="status" position="top-center" autoClose={2000} />
```

`role="status"` hace que los lectores de pantalla anuncien los avisos sin interrumpir.

### Tipos de Toast

| Evento | Tipo | Color | Mensaje |
|--------|------|-------|---------|
| Agregar producto | `toast.success` | Verde | "Agregado al carrito" |
| Incrementar cantidad | `toast.success` | Verde | "Agregado al carrito" |
| Superar 5 unidades | `toast.info` | Azul | "Máximo 5 unidades por producto" |
| Decrementar cantidad | `toast.warning` | Amarillo | "Eliminado del carrito" |
| Eliminar producto | `toast.warning` | Amarillo | "Eliminado del carrito" |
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
| `≥ 992px` | `col-lg` | 3 columnas, header horizontal |

### Adaptaciones por Breakpoint

- **Mobile:** Header vertical, carrito que se abre con un toque, productos en 1 columna
- **Tablet:** Productos en 2 columnas
- **Desktop:** Header horizontal completo, productos en 3 columnas

---

## 13. Guía de Mantenimiento

### Agregar un Nuevo Producto

1. Agregar la imagen en formato WebP en `public/img/` (ej: `guitarra_13.webp`)
2. Agregar objeto al array en `src/data/db.js`:
```javascript
{
    id: 13,                          // Siguiente ID disponible
    name: "Nueva Guitarra",
    image: "guitarra_13",            // Archivo public/img/guitarra_13.webp
    description: "Descripción del producto",
    price: 399
}
```

### Modificar Límites de Cantidad

Editar constantes en `src/constants/cart.js`:
```javascript
export const MAX_ITEMS_CART = 5;  // Cambiar según necesidad
export const MIN_ITEMS_CART = 1;  // Cambiar según necesidad
```

### Agregar Nuevo Campo al Producto

1. Actualizar modelo en `src/data/db.js`
2. Actualizar `Guitar.jsx` para mostrar el nuevo campo
3. Actualizar `CartItem.jsx` si el campo es relevante en el carrito

El carrito toma los datos del catálogo, así que no hace falta tocar `CartProvider.jsx`.

### Cambiar Estilos

- **Variables CSS globales:** Editar variables en `:root` al inicio de `index.css`
- **Estilos de componente:** Buscar selectores correspondientes al final de `index.css`
- **Bootstrap:** Importar/remover modulos en la linea `@import` de `index.css`

### Agregar Nuevo Componente

1. Crear archivo en `src/components/NombreComponente.jsx`
2. Importarlo donde se use
3. Si necesita el carrito, leerlo con `useCart()` en lugar de recibirlo por props
4. Estilos correspondientes en `index.css`

---

## 14. Decisiones de Diseño

### ¿Por qué Context + hook en lugar de Redux?

| Criterio | Context + `useCart()` | Redux |
|----------|------------------------|-------|
| Complejidad | Simple, adecuado para este scope | Excesivo para un carrito básico |
| Bundle size | 0 KB adicionales | ~10 KB+ (redux + react-redux) |
| Prop drilling | Ninguno: cada componente lee lo que necesita | Ninguno |
| Curva de aprendizaje | Baja | Media-Alta |

**Decisión:** hay un solo estado compartido (el carrito) pero lo usan cuatro componentes a distintos niveles (`Header`, `Cart`, `CartItem`, `Guitar`). Un Context evita pasar 7 props de nivel en nivel sin añadir dependencias.

### Por que Bootstrap via npm en lugar de CSS embebido?

Bootstrap esta instalado como dependencia de produccion via npm (`bootstrap@^5.3.9`) e importado via `@import` en `index.css`. Esto permite:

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
| Sin TypeScript | Sin tipos estaticos | Migrar archivos .jsx a .tsx |
| Sin routing | Solo una vista | Agregar react-router-dom para navegacion |
| Sin SEO | SPA sin prerenderizado | Implementar SSR con Next.js o prerender |
| Datos hardcodeados | No se pueden agregar productos sin modificar codigo | Conectar a CMS o base de datos

### Mejoras Recomendadas (Prioridad)

**Alta:**
1. Migrar a TypeScript para tipado estatico
2. Ampliar los tests (tests end-to-end con Playwright)
3. Conectar a API backend real

**Media:**
4. Implementar routing con react-router-dom
5. Agregar pagina de detalle de producto
6. Implementar busqueda y filtros
7. Agregar pagina de checkout
8. Implementar PWA (Progressive Web App)

**Baja:**
9. Migrar a Next.js para SSR/SSG
10. Agregar internacionalización (i18n)
11. Implementar modo oscuro
12. Agregar animaciones con Framer Motion

---

*Documento generado para GuitarLA E-Commerce — Julio 2026*
