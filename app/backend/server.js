// Servidor principal para la gestión de peticiones

const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// JSON por defecto de la libería express
app.use(express.json());

// Lista de enrutadores de todas las tablas
const servicioRouter = require('./route/servicio_route');
app.use('/servicios', servicioRouter);

app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
