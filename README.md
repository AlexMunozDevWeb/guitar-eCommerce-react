# Carrito-app
### URL DE LA APP SUBIDA A Netlify: https://6651dcbb620e7f42a54d9217--lustrous-naiad-3d94ff.netlify.app/

## Comandos
- npm run dev

## Formas de escribir CSS en REACT 
Utilizar una forma de incluir el CSS por proyecto, es mas facil de sostener.  
No hay mejores o peores.

- CSS Plano
- SASS
- Módulos de CSS
- LIbrerias basadas en componentes
- Framework CSS (Boostrap, Tailwind...)
- Styled components

## Componentes en REACT
- Básicamente es añadir HTML y JS en un mismo archivo.
- React utiliza componentes para la creación de aplicaciones y sitios web.
- Un componente puede tener la extensión .jsx o .txs, también es posible que reconozca .js pero lo recomendable es utilizar .jsx para JavaScript y .txs para TypeScript.
- Propósito de un componente: 
    - Ser reutilizable. 
    - Separar funcionaliadad.

## ¿Qué es JSX? - JavaScript Syntax Extension
- Desarrollada por Meta
- Los componentes son funciones y muestran HTML
- Lenguaje de template o vistas
- Una vez que se compila son archivos JS con funciones y objetos
- Un elemento en HTML tiene una etiqueta de apertura y cierra.
- Uso de fragments. <> HTML </>

## REACT Hooks
- Los hooks te permiten utilizar las diferentes funciones de React en tus componentes. 
- React tiene una serie de Hooks pero también se pueden crear personalizados. 
- Los Hooks están disponibles desde la versión 16.8, previo a ello se tenían que crear Clases para crear y modificar el State, con los hooks no es necesario.  

Tipos de hooks:
- useState
- useEffect
- useContext
- useReducer
- useCallback
- useMemo
- useRef
- useImperativeHandle
- useLayoutEffect
- useInsertionEffect
- useTransition
- useDeferredValue
- useId
- useSyncExternalStore  

## ¿Qué es el useState o el estado en React? 

El Estado es una variable con información relevante en nuestra aplicación React, algunas veces el state pertenece a un componente en específico o algunas veces deseas compartirlo a lo largo de diferentes componentes.  
Piensa en el state como el resultado de alguna interacción en el sitio o aplicación web: el listado de clientes, la imagen a mostrar en  una galería, si un usuario esta autenticado o no.
  
- Creado con el hook useState()

Cada vez que el state cambia, la aplicación de React va a renderizar y actualizarse con esos cambios, no es necesario hacer nada más y tu Interfaz siempre estará sincronizada con el state.

### Reglas de los Hooks

- Los Hooks se colocan en la parte superior de las componentes.
- No se deben de colocar dentro de condicionales o dentro de un return.

## useEffect

Después de useState es el mas utilizado.

- useEffect siempre es un callback, que dependiendo de como lo declares va a realizar diferentes acciones.

Usos
- Se ejecuta automáticamente cuando el componente este listo.
- Debido a que le podemos pasar una dependencia y estar escuchando por los cambios que suceden en una variable, puede actualizar el componente cuando ese cambio suceda.
- Dependiendo del valor que pasemos en el array de dependencias o no pasemos nada, el hook del useEffect hará algo diferente.

## Statements y Expressión
### Statements

Una app de JS es una serie de statements, cada statement es una instrucción para hacer algo.

Algunos Statements son:
- Creación de variables
- Código condicionales con if
- Lanzar errores con throw new Error()
- Iterar con While o For

### Expressions
Una expresión es algo que produce un valor.

- Ternarios
- Utilizar un Array Method que genere un nuevo array
- .map que genera un nuevo array a diferencia de forEach

## Props en React
- Se utilizan para comunicarse entre componentes.
- Puede pasar informción de un componente padre al hijo pero no se puede pasar del hijo al padre.
- Los props se parecen a los atributos en HTML. 
- Puede pasarle array, objetos o funciones.

## Evento en REACT
- Es muy similar a como lo hace JavaScript de forma nativa con algunos cambios
- Los eventos son camelCase, es decir en lugar de onclick se utiliza onClick
- También a diferencia de JS y HTML, donde se coloca el nombre de la función en un string en React (JSX) se utiliza la función entre llaves {}

## Inmutabilidad en REACT
- Un ejemplo sencillo de cuando se muta un elemento es array.push(), en este caso se esta mutanto y modifica el array original. 

- Sin embargo, cuando se utiliza el spread operator, no modifica el state el original y no muta.

- Documentación de mutaciones: https://doesitmutate.xyz/

## El Hook useMemo
- Este hook sirve para mejorar el performance de nuestra aplicacion. 
Ej. const isEmpty = useMemo( () => cart.length === 0, [cart] );
En este caso solo se ejecuta la funcionalidad cuando la dependencia "[cart]" ha sufrido un cambio.
- Es aconsejable revisar su funcionalidad porque en algunos casos puede ser contraproducente porque nuestra app deja de ser dinámicay la hace mas estática.

## Hooks personalizados
- Es una gran ventaja crear Hooks personalizados y es la de incorporar State y otros Hooks de REACT al propio codigo para poder reutilizarlo en otros proyectos.
- Organiza el codigo
- son funciones de JS