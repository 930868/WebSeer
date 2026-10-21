// Servidor principal para la gestión de peticiones

const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// JSON por defecto de la libería express
app.use(express.json());

// Lista de enrutadores de todas las tablas
const testRouter = require('./route/test_route');
app.use('/test', testRouter);

app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
