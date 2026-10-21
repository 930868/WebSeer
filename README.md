# WebSeer
---
WebSeer es una plataforma de monitorización de servicios que permite consultar el estado y rendimiento de empresas y servicios online a partir de los reportes realizados por los usuarios.
La idea es ofrecer una visión rápida y sencilla de si un servicio está funcionando correctamente, si está experimentando problemas o si existe un aumento anormal de incidencias.
El funcionamiento está inspirado en plataformas como DownDetector, pero WebSeer amplía la información disponible mediante valoraciones de rendimiento y diferentes gráficos que permiten analizar la situación con más detalle.

## Dependencias

- Docker
- Docker Compose

## Organización del Proyecto

El proyecto expone una base de datos Postgresql a través de una API REST implementada en Node.js + Express.js:

```text
├── backend
│   ├── controller
│   │   └── test_controller.js
│   ├── dao
│   │   └── TestDAO.js
│   ├── db
│   │   └── pool.js
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   ├── route
│   │   └── test_route.js
│   ├── server.js
│   ├── tests
│   │   └── curl_tests.sh
│   └── vo
│       └── TestVO.js
├── compose.yaml
├── frontend
├── postgresql
│   ├── connect.sh
│   └── tablas.sql
├── start.sh
├── stop.sh
└── update.sh
```


## Ejecución

Se han facilitado varios ejecutables para la ejecución de este proyecto:

- start.sh: Ejecuta el proyecto en un entorno Linux (recomendado por la asignatura). Borra el estado anterior e inicia la base de datos sin poblar.
- stop.sh: Para y elimina cualquier persistencia de la aplicación web.
- update.sh: Ejecuta el proyecto en un entorno Linux (recomendado por la asignatura). No borra la base de datos.




## Licencia

La licencia del proyecto se definirá próximamente.
