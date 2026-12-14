## Modelado de Negocio

### [BPMN VERSIÓN 1](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/2d5a9eb437e8f46f59660f2875dcb1bdd63878ef/Trimestre_1/03_modelado_negocio_BPMN/Doc_BPMN_V1.jpg)

**1. ¿De qué trata el documento?**

Este documento presenta la primera versión del diagrama de procesos de negocio (BPMN) del proyecto All Campo, diseñado para representar visualmente cómo fluyen las actividades, decisiones y tareas entre los distintos roles del supermercado.

***Índice del documento***

- Actores y carriles (pools/lanes) participantes en el proceso

- Flujo principal de actividades desde el inicio hasta el cierre de cada operación

- Compuertas de decisión, eventos y puntos de control del negocio

**2. Resumen del documento**

Antes de programar cualquier sistema, es fundamental entender paso a paso cómo trabaja el negocio en la vida real y quién es responsable de cada tarea. Este diagrama BPMN (versión 1) traduce los procesos diarios del supermercado en un mapa visual claro, mostrando el orden de las actividades, los momentos en que se toma una decisión y cómo se conectan las áreas. Su principal aporte es darle al equipo una visión compartida y ordenada de la operación, facilitando detectar cuellos de botella y definir exactamente qué procesos debe apoyar el software.

*Si deseas saber más sobre este documento, lo puedes encontrar aquí:* [BPMN versión 1](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/2d5a9eb437e8f46f59660f2875dcb1bdd63878ef/Trimestre_1/03_modelado_negocio_BPMN/Doc_BPMN_V1.jpg)


### [**BPMN version 2**](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/9fb8efb97c8e5851f3d11e7cd137b4b2ca623dd1/Trimestre_1/03_modelado_negocio_BPMN/BPMN_V2.jpg)

**¿De qué trata el documento?**
Esta imagen es un mapa de procesos (diagrama BPMN) que ilustra paso a paso todas las actividades diarias que se realizan en el supermercado desde que abre hasta que cierra. Su propósito principal es mostrar visualmente cómo se conectan las distintas áreas del negocio y evidenciar que actualmente las tareas se registran de manera manual.   **Índice del documento**
- Gestión de ventas: Proceso principal de atención en caja, cálculo de totales, cobro en efectivo o digital, entrega y registro manual.
- Gestión de efectivo: Manejo, resguardo y conteo del dinero en la caja registradora.Gestión de existencias: Inspección de estantes, solicitudes de compra y reabastecimiento de mercancía.
- Compras y proveedores: Creación de pedidos, recepción, verificación y pago a proveedores.
- Control administrativo (Jefe y Subjefe): Revisión de registros, verificación de información y toma de decisiones al cierre.

**Resumen del documento**
El diagrama describe el funcionamiento operativo actual del supermercado, comenzando con la apertura de la tienda y dividiendo el trabajo diario en cinco áreas simultáneas. Muestra cómo al atender a un cliente se calcula la cuenta, se procesa el pago (ya sea en efectivo o por medios digitales), se entrega el producto y se anota la venta manualmente.   Paralelamente, el mapa refleja cómo se vigila el exceso de efectivo en caja, se revisan los estantes vacíos para pedir mercancía a los proveedores y cómo al final del día el jefe y el subjefe verifican cuentas y consolidad datos para tomar decisiones de compra. En conclusión, ofrece una vista clara del flujo de trabajo actual para identificar dónde ocurren los registros manuales y poder sistematizarlos.

Recuerda que si quieres saber mas de este archivo ingresa aqui --><https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/9fb8efb97c8e5851f3d11e7cd137b4b2ca623dd1/Trimestre_1/03_modelado_negocio_BPMN/BPMN_V2.jpg>


### [BPMN VERSIÓN 3](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/b8c0a7e92ec472f7d951683d89d0727bce8920fc/Trimestre_1/03_modelado_negocio_BPMN/BPMN_V2.jpg)

**1.¿De qué trata el documento?**

Es el modelado de procesos de negocio en notación BPMN (BPMN ALL-CAMPO, versión 1.0), elaborado en Bizagi Modeler por Cristian Camilo Plazas Martinez. Representa gráficamente el Proceso de Gestión de ventas de ALL CAMPO y cinco subprocesos operativos clave para entender cómo fluyen las ventas, el efectivo, el inventario, las compras a proveedores y el control administrativo.

***Índice del documento:*** 

- Título del diagrama en Bizagi y estructura del proceso principal y sus subprocesos.   

- Flujo dividido por áreas o carriles (Gestión de ventas, Gestión de efectivo, Gestión de existencias, Compras a proveedores y Control administrativo) y listado de 5 subprocesos.   

- Consolidar datos del negocio, Crear solicitud de compra e Inspeccionar estanterías de la tienda.   

- Procesar pago del cliente y Verificar pedido.

**2.Resumen del documento**

El documento modela en diagramas BPMN cómo opera el negocio ALL-CAMPO desde que inician las operaciones diarias hasta el cierre y control administrativo. En el proceso principal, el flujo arranca calculando la base de dinero e integra cinco áreas: atención y cobro de ventas (distinguiendo entre pago en efectivo o digital, entrega de productos y registro manual de la venta), manejo de efectivo (caja de cambio, caja registradora, exceso de efectivo y conteo/organización), gestión de existencias (revisión de estantes, solicitudes de compra y reabastecimiento), compras a proveedores (crear pedido, recibir entrega, verificar, pagar y registrar) y control administrativo (revisar registros, pagos y efectivo, verificar información, consolidar datos y tomar decisiones de compra).   

A partir de ese flujo general, el documento desglosa cinco subprocesos detallados:

- Recopila datos de ventas, pagos y existencias, valida si la información es correcta (corrigiendo si no lo es), genera el informe y lo almacena.   

- Identifica productos requeridos, selecciona proveedor, define cantidades, prepara y revisa la solicitud, permite modificarla si no se aprueba y finalmente la envía al proveedor.   

- Revisa disponibilidad, detecta bajo stock y agotados, genera alerta de existencias si hace falta reabastecer y actualiza el estado de las existencias.   

- Recibe y valida el monto (pidiendo corrección si no cuadra), identifica si el pago es en efectivo o digital, procesa según corresponda, confirma y registra la transacción.   

- Compara la entrega contra el pedido, revisa cantidades y estado de los productos, aprueba la entrega o reporta incidencias si hay discrepancias y actualiza los registros de existencias.

*Si deseas saber más sobre este documento, lo puedes encontrar aquí:* [BPMN versión 3](https://github.com/luanaarevalo204-sketch/Proyecto_Sistema_de_Ventas/blob/b8c0a7e92ec472f7d951683d89d0727bce8920fc/Trimestre_1/03_modelado_negocio_BPMN/BPMN_V2.jpg)

