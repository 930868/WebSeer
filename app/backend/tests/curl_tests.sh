# TODO
# Pruebas sin errores con cURL 
curl -X GET http://localhost:80/test/
curl -X GET http://localhost:80/test/1
curl -X POST http://localhost:80/test -H "Content-Type: application/json" -d '{"name": "Juan","email": "juan@example.com"}'
curl -X PUT http://localhost:80/test/1 -H "Content-Type: application/json" -d '{"name": "Juan","email": "juan@example.com"}'
curl -X DELETE http://localhost:80/test/1

# Pruebas con errores con cURL
curl -X GET http://localhost:80/tabla_que_no_existe
curl -X GET http://localhost:80/test/231293481924792
curl -X POST http://localhost:80/test -H "Content-Type: application/json" -d '{"campo_que_no_existe1": "Juan","campo_que_no_existe2": "juan@example.com"}'
curl -X PUT http://localhost:80/test/1001313 -H "Content-Type: application/json" -d '{"campo_que_no_existe1": "Juan","campo_que_no_existe2": "juan@example.com"}'
curl -X DELETE
