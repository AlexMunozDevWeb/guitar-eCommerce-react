<div align="center">

# GuitarLA

### E-Commerce de Guitarras — Aplicación Web Full-Stack (Frontend)

[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react&logoColor=white)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.2-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.2-7952B3?style=flat-square&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**[Demo en Vivo](https://react-guitar.netlify.app/)**

<br>

Tienda en línea de guitarras con carrito de compras interactivo, notificaciones toast y persistencia de datos en localStorage.

</div>

---

## Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Arquitectura](#-arquitectura)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Instalación y Uso](#-instalación-y-uso)
- [API del Custom Hook](#-api-del-custom-hook)
- [Documentación](#-documentación)
- [Licencia](#-licencia)

---

## Características

- **Catalogo de Productos** — 12 guitarras en cuadricula responsive (1-3 columnas segun breakpoint).
- **Carrito de Compras** — Operaciones CRUD completas: agregar, incrementar, decrementar, eliminar y vaciar.
- **Límites de Cantidad** — Control de stock por ítem (mín. 1, máx. 5 unidades).
- **Notificaciones Toast** — Feedback visual contextual para cada acción del carrito (éxito, advertencia, error).
- **Persistencia de Datos** — El carrito se guarda en `localStorage` (solo `{ id, quantity }`) y se valida al cargarlo.
- **Accesible** — Carrito desplegable con clic o teclado (Escape para cerrar), botones con `aria-label` y precios en euros.
- **Diseño Responsive** — Layout adaptable desde mobile hasta desktop (mobile-first).

---

## Tecnologías

| Capa | Tecnología | Versión |
|------|-----------|---------|
| **UI Library** | React | 18.2.0 |
| **Build Tool** | Vite | 5.2.0 |
| **Compiler** | SWC (via @vitejs/plugin-react-swc) | 3.5.0 |
| **Estilos** | Bootstrap + CSS Custom | 5.2.3 |
| **Notificaciones** | react-toastify | 10.0.5 |
| **Linting** | ESLint | 8.57.0 |

---

## Arquitectura

El estado del carrito vive en un **Context** (`CartProvider`) y los componentes lo consumen con el hook `useCart()`, sin pasar props de nivel en nivel.

```
┌─────────────────────────────────────────┐
│              main.jsx                   │
│   <StrictMode><CartProvider><App/>      │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│      context/CartProvider.jsx           │
│  Estado: cart [{ id, quantity }]        │
│  Derivados: cart con datos de db,       │
│             isEmpty, cartTotal,         │
│             totalItems                  │
│  Side Effects: localStorage (useEffect) │
│  Acciones: add, remove, increase,       │
│            decrease, empty              │
└──────────────────┬──────────────────────┘
                   │ useCart()
┌──────────────────▼──────────────────────┐
│               App.jsx                   │
└──────┬─────────────────────┬────────────┘
       │                     │
┌──────▼──────┐     ┌───────▼────────────┐
│ Header.jsx  │     │   Guitar.jsx       │
│  └ Cart.jsx │     │   Tarjeta de       │
│   └ CartItem│     │   Producto         │
└─────────────┘     └────────────────────┘

┌─────────────────────────────────────────┐
│           data/db.js                    │
│  Array de 12 objetos guitarra           │
│  { id, name, image, description, price }│
└─────────────────────────────────────────┘
```

---

## Estructura del Proyecto

```
guitar-eCommerce-react/
├── public/
│   └── img/                  # Imágenes estáticas (productos, logos, backgrounds)
├── src/
│   ├── components/
│   │   ├── Cart.jsx          # Contenido del carrito desplegable
│   │   ├── CartItem.jsx      # Fila de un producto en el carrito
│   │   ├── Guitar.jsx        # Tarjeta de producto individual
│   │   └── Header.jsx        # Header con botón del carrito (clic)
│   ├── constants/
│   │   └── cart.js           # Límites de cantidad y clave de localStorage
│   ├── context/
│   │   ├── CartContext.js    # Contexto del carrito
│   │   └── CartProvider.jsx  # Estado + lógica del carrito
│   ├── data/
│   │   └── db.js             # Base de datos estática de productos
│   ├── helpers/
│   │   └── formatCurrency.js # Formato de precios en euros
│   ├── hooks/
│   │   └── useCart.js        # Acceso al contexto del carrito
│   ├── App.jsx                # Componente raíz
│   ├── main.jsx               # Entry point de React
│   └── index.css              # Estilos globales + Bootstrap
├── index.html
├── package.json
├── vite.config.js
└── .eslintrc.cjs
```

---

## Instalación y Uso

### Prerrequisitos

- [Node.js](https://nodejs.org/) v18.0 o superior
- npm v9+ o yarn

### Pasos

```bash
# Clonar el repositorio
git clone https://github.com/ALEMU12-gif/guitar-eCommerce-react.git

# Navegar al directorio
cd guitar-eCommerce-react

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

### Comandos Disponibles

| Comando | Descripción |
|---------|------------|
| `npm run dev` | Inicia el servidor de desarrollo en `localhost:5173` |
| `npm run build` | Genera el build de producción en `dist/` |
| `npm run preview` | Vista previa del build de producción |
| `npm run lint` | Ejecuta ESLint sobre archivos `.js` y `.jsx` |

---

## API del Custom Hook

### `useCart()`

Hook que da acceso al contexto del carrito. Debe usarse dentro de `<CartProvider>`.

**Retorna:**

| Propiedad | Tipo | Descripción |
|-----------|------|-------------|
| `catalog` | `Array` | Catálogo completo de guitarras (`db`) |
| `cart` | `Array` | Ítems del carrito con datos del catálogo `{ id, image, name, description, price, quantity }` |
| `isEmpty` | `Boolean` | `true` si el carrito está vacío |
| `cartTotal` | `Number` | Precio total del carrito |
| `totalItems` | `Number` | Número total de unidades en el carrito |
| `addToCart` | `Function` | Agrega un producto o incrementa su cantidad |
| `removeFromCart` | `Function` | Elimina un producto del carrito |
| `increaseQuantity` | `Function` | Incrementa la cantidad de un ítem (máx. 5) |
| `decreaseQuantity` | `Function` | Decrementa la cantidad de un ítem (mín. 1) |
| `emptyCart` | `Function` | Vacía completamente el carrito |

---

## Documentación

Documentación técnica detallada disponible en [`/docs`](./docs/):

- [Documentación Técnica](./docs/DOCUMENTACION_TECNICA.md) — Arquitectura, diseño, decisiones técnicas y guía de mantenimiento.

---

## Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

---

<div align="center">

**GuitarLA** — Desarrollado con React + Vite

</div>
