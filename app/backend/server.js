// Servidor principal para la gestión de peticiones

const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// JSON por defecto de la libería express
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Librerías del navegador instaladas como dependencias de npm, servidas en /js/vendor/
//   Chart.js -> /js/vendor/chart.umd.js      EmailJS -> /js/vendor/email.min.js
app.use('/js/vendor', express.static(path.join(__dirname, 'node_modules', 'chart.js', 'dist')));
app.use('/js/vendor', express.static(path.join(__dirname, 'node_modules', '@emailjs', 'browser', 'dist')));

// Enrutador global de todas las tablas
const api_router = require('./api.router');
const frontend_router = require('./frontend.router')
app.use(api_router);
app.use(frontend_router)

app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
