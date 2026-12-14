# Casos de Uso
## Diagrama_de_casos_de_uso

### [**Diagrama de casos de uso version 1**](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/fca52cd3739d8286fcf234a78b97fa0b6aa40e34/Trimestre_2/02_casos_de_uso/Diagrama_de_casos_de_uso/Diagrama%20casos%20de%20uso%20V1.jpg)

**¿De qué trata el documento?**
Esta imagen es el Diagrama de Casos de Uso (versión 1) del sistema de ventas, elaborado en Visual Paradigm. Su propósito principal es mostrar de forma visual qué tareas o acciones puede realizar cada tipo de usuario dentro de la plataforma y cómo se relacionan esas funciones entre sí.

**Índice del documento**
- Actores del sistema: Diferenciación de roles entre el Vendedor (a la izquierda) y el Administrador (a la derecha).
- Acceso general (Centro): Procesos obligatorios de inicio y cierre de sesión compartidos por ambos perfiles.
- Gestionar operaciones del vendedor (Izquierda): Funciones operativas como registrar ventas, calcular totales, cobrar (efectivo, tarjeta o pagos digitales), manejar envases retornables, descuentos, productos y compras o devoluciones.
- Gestionar administración del sistema (Derecha): Funciones de control como crear usuarios, restablecer contraseñas, eliminar productos, anular ventas con autorización, registrar proveedores, generar reportes y procesar el cierre de caja.

**Resumen del documento**
El diagrama organiza visualmente las funciones del sistema separando las responsabilidades diarias del vendedor frente a las tareas de control del administrador. Muestra que ambos perfiles deben iniciar y cerrar sesión, pero delimita claramente quién puede cobrar o gestionar envases y quién tiene permisos para tareas críticas como anular ventas, administrar cuentas o revisar reportes. **En conclusión, sirve como un mapa general de permisos y funcionalidades para entender de un vistazo qué puede hacer cada usuario dentro del software.**  

Recuerda que si quieres saber mas de este archivo ingresa aqui --><https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/fca52cd3739d8286fcf234a78b97fa0b6aa40e34/Trimestre_2/02_casos_de_uso/Diagrama_de_casos_de_uso/Diagrama%20casos%20de%20uso%20V1.jpg>


juan Pablo: Diagrama de casos de uso version 2

### [DIAGRAMA DE CASOS DE USO VERSIÓN 3](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/426a6492aed5c823e8ae2b1919774e589b546189/Trimestre_2/02_casos_de_uso/Diagrama_de_casos_de_uso/Diagrama%20casos%20de%20uso%20V3.jpg)

**1.¿De qué trata el documento?**

Es la tercera versión (V3) del diagrama de casos de uso del sistema de ventas para el proyecto, elaborado en Visual Paradigm (edición no comercial). Representa las funciones del sistema agrupadas según dos actores principales (Vendedor/Cajero a la izquierda y Administrador a la derecha), además de las acciones de sesión compartidas al centro.

***Índice del documento:***

- Operaciones de venta, productos, envases retornables, descuentos, cobros y proveedores.   

- Sesión, Validar credenciales y Cerrar sesión.   

- Administración del sistema, usuarios, productos, proveedores, caja, retiros, anulaciones, reportes y auditoría.   

- Flechas punteadas con etiquetas <<include>> y <<extend>>.

**2.Resumen del documento**

El diagrama organiza el funcionamiento del sistema alrededor de dos roles diferenciados y del control de acceso. En el centro, en color naranja, aparecen Iniciar Sesión (vinculado mediante <<include>> con Validar credenciales) y Cerrar sesión, conectados con ambos perfiles.   

A la izquierda, en color rosado, el actor Vendedor/Cajero se asocia con el caso de uso 2. Gestionar operaciones del vendedor, del cual se desprenden múltiples extensiones (<<extend>>) como registrar y actualizar información de productos, gestionar envases retornables (incluyendo 2.3.1 Registrar entrega de envase y 2.3.2 Registrar devolución del envase), gestionar descuentos (2.4.1 Definir descuento), registrar ventas (con 2.5.1 Registrar cambios de productos por parte de los clientes), calcular el total de la venta, registrar métodos de cobro, actualizar productos automáticamente y operaciones con proveedores como registrar compras, pagos y devoluciones.   

A la derecha, en color azul, el actor Administrador se vincula con 1. Gestionar Administración del Sistema, que concentra funciones de gestión y supervisión como registrar usuarios autorizados, restablecer contraseña, actualizar datos personales y de contacto, eliminar productos, gestionar información de proveedores, procesar apertura y cierre de caja, gestionar retiros administrativos (incluyendo 1.9.1 Anular ventas administrativas), anular venta con justificación, registrar pago de turnos, asignar bases diarias, mantener auditoría de movimientos y gestionar reportes (con 1.15.1 Exportar Reportes y 1.15.2 Visualizar reportes).   

*Si deseas saber más sobre este documento, lo puedes encontrar aquí:* [Diagrama de casos de uso version 3](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/426a6492aed5c823e8ae2b1919774e589b546189/Trimestre_2/02_casos_de_uso/Diagrama_de_casos_de_uso/Diagrama%20casos%20de%20uso%20V3.jpg)

### [**Diagrama de casos de uso version 4**](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/fca52cd3739d8286fcf234a78b97fa0b6aa40e34/Trimestre_2/02_casos_de_uso/Diagrama_de_casos_de_uso/Diagrama%20casos%20de%20uso%20V4.jpg)

**¿De qué trata el documento?**
Esta imagen es el Diagrama de Casos de Uso (versión 4) del sistema de ventas, elaborado en Visual Paradigm. Su propósito principal es mostrar de forma visual y estructurada todas las funciones de la plataforma agrupadas por módulos, diferenciando claramente qué acciones realiza el Vendedor/Cajero y cuáles corresponden al Administrador (quien además hereda los permisos operativos del vendedor).

**Índice del documento**
- Actores y acceso (Centro y extremos): Roles de Vendedor/Cajero (izquierda) y Administrador (derecha), junto con los procesos obligatorios de inicio de sesión (con validación de credenciales) y cierre de sesión.
- Módulo 3: Gestionar ventas (Arriba a la izquierda, en verde): Registro de ventas, cálculo de totales, cobros, apertura y cierre de caja, anulaciones y retiros administrativos.
- Módulo 2: Gestionar productos (Abajo a la izquierda, en amarillo): Registro y edición de artículos, márgenes de utilidad, envases retornables, proveedores, compras, pagos y devoluciones.
- Módulo 1: Gestionar usuarios (Arriba a la derecha, en azul): Creación de cuentas, control de roles, recuperación de claves, contratos laborales, horarios, pagos de turnos y tareas diarias.Módulo 4: Generar reportes (Abajo a la derecha, en azul): Consulta de historial de ventas, visualización de estadísticas y exportación de informes.

**Resumen del documento**

El diagrama organiza por colores los cuatro grandes bloques funcionales del software, dejando del lado izquierdo toda la operación comercial diaria (ventas, caja, inventario y proveedores) y del lado derecho el control administrativo (personal, turnos, seguridad y reportes). Además, muestra cómo ambos perfiles comparten el acceso seguro mediante inicio de sesión y cómo el administrador supervisa tanto la gestión interna como las operaciones de venta.

Recuerda que si quieres saber mas de este archivo ingresa aqui --><https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/fca52cd3739d8286fcf234a78b97fa0b6aa40e34/Trimestre_2/02_casos_de_uso/Diagrama_de_casos_de_uso/Diagrama%20casos%20de%20uso%20V4.jpg>


### [DIAGRAMA DE CASOS DE USO VERSIÓN 5](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/83c25c186440a6ab4560a01990f9c8fb07ec38b1/Trimestre_2/02_casos_de_uso/Diagrama_de_casos_de_uso/Diagrama%20casos%20de%20uso%20V5.jpeg)

**1. ¿De qué trata el documento?**

Este documento contiene la quinta versión del diagrama de casos de uso del sistema All Campo, representando de forma gráfica y actualizada los distintos roles (actores) y las funcionalidades principales a las que tiene acceso cada uno dentro de la plataforma.

***Índice del documento***

- Mejoras y ajustes visuales respecto a la versión 4

- Actores del sistema (jefe, subjefe, empleado) y sus relaciones

- Mapa general de casos de uso organizados por módulos y permisos

**2. Resumen del documento**

Cuando un sistema tiene varios tipos de usuarios, es clave visualizar rápidamente quién puede hacer qué dentro de la aplicación. Esta versión 5 del diagrama de casos de uso ofrece la vista gráfica más actualizada y completa de las funcionalidades del sistema All Campo y su relación con cada rol, alineada con las especificaciones extendidas. Su principal aporte es permitir que cualquier integrante del equipo o evaluador comprenda de un vistazo el alcance funcional y los permisos del sistema de manera sencilla y ordenada.

*Si deseas saber más sobre este documento, lo puedes encontrar aquí:* [Diagrama de casos de uso version 5](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/83c25c186440a6ab4560a01990f9c8fb07ec38b1/Trimestre_2/02_casos_de_uso/Diagrama_de_casos_de_uso/Diagrama%20casos%20de%20uso%20V5.jpeg)

