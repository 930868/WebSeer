# WebSeer

WebSeer es una plataforma de monitorización de servicios que permite consultar el estado y rendimiento de empresas y servicios online a partir de los reportes realizados por los usuarios.

La idea es ofrecer una visión rápida y sencilla de si un servicio está funcionando correctamente, si está experimentando problemas o si existe un aumento anormal de incidencias.

El funcionamiento está inspirado en plataformas como DownDetector, pero WebSeer amplía la información disponible mediante valoraciones de rendimiento y diferentes gráficos que permiten analizar la situación con más detalle.

## Usuarios

WebSeer está pensado principalmente para tres tipos de usuarios.

### Usuario normal

Cualquier persona puede utilizar WebSeer para consultar el estado de los servicios disponibles en la plataforma.

Un usuario sin cuenta puede:

- Consultar los reportes realizados por otros usuarios.
    
- Consultar el estado actual de una empresa o servicio.
    
- Ver estadísticas y gráficos de rendimiento.
    
- Consultar la valoración de rendimiento.
    
- Consultar el historial de incidencias.
    

Si el usuario se registra, además podrá:

- Crear sus propios reportes.
    
- Indicar el tipo de problema que está experimentando.
    
- Consultar sus reportes anteriores.
    
- Gestionar su cuenta.
    

Los reportes de los usuarios son uno de los elementos principales de WebSeer, ya que permiten detectar aumentos de problemas en un servicio en tiempo real.

## Administrador

Los administradores son responsables de mantener la plataforma funcionando correctamente y de gestionar su seguridad.

Entre sus funciones se encuentran:

- Gestionar usuarios.
    
- Gestionar empresas y servicios.
    
- Revisar y moderar reportes.
    
- Detectar y gestionar posibles abusos de la plataforma.
    
- Gestionar permisos y roles.
    
- Supervisar la seguridad del sistema.
    
- Consultar estadísticas generales.
    
- Gestionar incidencias relacionadas con la plataforma.
    
- Configurar determinados aspectos del sistema.
    

El administrador debe tener acceso a herramientas suficientes para detectar comportamientos anómalos y evitar que los reportes falsos o el uso abusivo de la plataforma alteren los resultados.

## Empresa

Las empresas pueden utilizar WebSeer para monitorizar la percepción de sus propios servicios.

Una empresa podrá suscribirse a un servicio de notificaciones que le permita recibir correos electrónicos automáticamente cuando se detecte un número elevado de reportes negativos.

Por ejemplo, si normalmente un servicio recibe pocos reportes y en un periodo corto se produce un aumento significativo, WebSeer puede detectar esta situación y enviar una notificación a los responsables de la empresa.

Estas notificaciones pueden servir para detectar problemas antes de que lleguen a ser identificados internamente o para complementar las herramientas de monitorización que ya utilice la empresa.

## Información de los servicios

Cada empresa o servicio dispone de una página propia en WebSeer donde se muestra su estado y rendimiento.

La información se representa mediante diferentes elementos visuales para que el usuario pueda identificar rápidamente si existe algún problema.

La página incluye:

- Número de reportes recientes.
    
- Evolución de los reportes.
    
- Tipos de problemas registrados.
    
- Distribución de los reportes.
    
- Historial de incidencias.
    
- Valoración de rendimiento mediante estrellas.
    
- Gráficos de rendimiento.
    
- Evolución del servicio a lo largo del tiempo.
    

La representación de los reportes sigue un concepto similar al utilizado por DownDetector, mostrando los momentos en los que se produce un aumento significativo de incidencias.

Además, WebSeer incorpora una valoración mediante estrellas que resume el rendimiento del servicio a partir de los datos disponibles.

Esta valoración debe entenderse como un indicador de rendimiento y no como una valoración subjetiva de la empresa.

## Reportes

Los usuarios registrados pueden crear reportes cuando tengan problemas con un servicio.

Dependiendo del servicio, el reporte puede incluir información como:

- Tipo de problema.
    
- Momento en el que ocurrió.
    
- Servicio afectado.
    
- Zona o ubicación aproximada, cuando sea necesario y permitido.
    
- Información adicional proporcionada por el usuario.
    

Los reportes se utilizan de forma agregada para generar las estadísticas y gráficos de WebSeer.

Para evitar que un número reducido de reportes falsos altere las estadísticas, el sistema deberá contar con mecanismos de detección de abuso y medidas de moderación.

## Detección de incidencias

Uno de los objetivos principales de WebSeer es detectar cuándo el número de reportes de un servicio se encuentra por encima de su comportamiento habitual.

Para ello, el sistema puede comparar los reportes actuales con los datos históricos del servicio.

Cuando se detecta un incremento significativo, la plataforma puede mostrarlo como una posible incidencia.

La detección puede tener en cuenta factores como:

- Número de reportes recientes.
    
- Comportamiento habitual del servicio.
    
- Evolución de los reportes durante las últimas horas.
    
- Tipo de problemas reportados.
    
- Duración del incremento.
    
- Datos históricos.
    

De esta forma se intenta diferenciar entre el uso normal de un servicio y una posible interrupción o degradación.

## Gráficos y estadísticas

WebSeer utiliza gráficos para representar la evolución de los servicios de una forma sencilla de interpretar.

Algunos de los gráficos previstos son:

- Reportes a lo largo del tiempo.
    
- Comparación con periodos anteriores.
    
- Distribución por tipo de problema.
    
- Evolución de la valoración de rendimiento.
    
- Horas con mayor número de incidencias.
    
- Historial de interrupciones.
    

La información mostrada dependerá de los datos disponibles para cada servicio.

## Valoración de rendimiento

Cada servicio puede disponer de una valoración representada mediante estrellas.

Esta valoración se calcula a partir de diferentes indicadores relacionados con el funcionamiento del servicio.

La intención es proporcionar un resumen visual que permita hacerse una idea rápida del rendimiento reciente, mientras que los gráficos y estadísticas permiten consultar la información con mayor profundidad.

La valoración puede variar con el tiempo a medida que se reciben nuevos reportes y cambian las condiciones del servicio.

## Notificaciones para empresas

Las empresas que estén suscritas al sistema de alertas podrán recibir correos electrónicos cuando se detecten determinadas condiciones.

Por ejemplo:

> Se ha detectado un aumento significativo de reportes negativos en su servicio.

Las condiciones que provocan una alerta pueden configurarse para evitar enviar notificaciones innecesarias por pequeñas variaciones normales.

El sistema también debe evitar enviar múltiples correos por una misma incidencia cuando esta se mantiene durante un periodo prolongado.

## Seguridad

La seguridad es una parte importante de WebSeer, especialmente porque los reportes de los usuarios pueden afectar directamente a la información mostrada públicamente.

Entre las medidas previstas se encuentran:

- Autenticación segura.
    
- Control de permisos según el tipo de usuario.
    
- Protección frente a spam.
    
- Limitación de reportes.
    
- Validación de datos recibidos.
    
- Protección de las cuentas de usuario.
    
- Registro de acciones administrativas.
    
- Protección de las interfaces de administración.
    
- Medidas contra intentos automatizados de manipular los reportes.
    

Los datos sensibles de los usuarios no deben mostrarse públicamente ni utilizarse para identificar individualmente a una persona en los gráficos o estadísticas.

## Objetivo del proyecto

El objetivo de WebSeer es crear una plataforma sencilla para saber rápidamente si un servicio está teniendo problemas y, al mismo tiempo, proporcionar información suficiente para analizar qué está ocurriendo.

Para los usuarios, esto significa poder comprobar si un problema que están experimentando afecta también a otras personas.

Para las empresas, significa disponer de otra fuente de información sobre el estado percibido de sus servicios y recibir avisos cuando se produzcan aumentos importantes de incidencias.

## Estado del proyecto

WebSeer se encuentra actualmente en desarrollo.

Las funcionalidades pueden cambiar durante el desarrollo y algunas de las características descritas en este documento pueden estar todavía pendientes de implementación.

## Licencia

La licencia del proyecto se definirá próximamente.
