# Pruebas sin errores con cURL
curl -X GET http://localhost:80/api/usuarios
curl -X GET http://localhost:80/api/usuarios/1
curl -X POST http://localhost:80/api/usuarios -H "Content-Type: application/json" -d '{"email": "juan@example.com", "contrasena": "hash", "nombre": "Juan", "activo": true, "rol": "usuario"}'
curl -X PUT http://localhost:80/api/usuarios/1 -H "Content-Type: application/json" -d '{"email": "juan@example.com", "contrasena": "hash", "nombre": "Juan", "activo": true, "rol": "usuario"}'
curl -X DELETE http://localhost:80/api/usuarios/1

curl -X GET http://localhost:80/api/usuarios_comunes
curl -X GET http://localhost:80/api/administradores
curl -X GET http://localhost:80/api/visitas_diarias
curl -X GET http://localhost:80/api/empresas
curl -X GET http://localhost:80/api/servicios
curl -X GET http://localhost:80/api/solicitudes_asociacion
curl -X GET http://localhost:80/api/tipos_reporte
curl -X GET http://localhost:80/api/reportes
curl -X GET http://localhost:80/api/metricas

# Pruebas con errores con cURL
curl -X GET http://localhost:80/api/tabla_que_no_existe
curl -X GET http://localhost:80/api/usuarios/231293481924792
curl -X POST http://localhost:80/api/usuarios -H "Content-Type: application/json" -d '{"campo_que_no_existe1": "Juan", "campo_que_no_existe2": "juan@example.com"}'
curl -X PUT http://localhost:80/api/usuarios/1001313 -H "Content-Type: application/json" -d '{"email": "juan@example.com", "contrasena": "hash", "nombre": "Juan"}'
curl -X DELETE http://localhost:80/api/usuarios/1001313
