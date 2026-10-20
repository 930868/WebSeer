let http = require('http');

http.createServer(function (req, res) {
	res.writeHead(200, {'Content-type': 'text/plain'});
	res.end('Hello World!');
}).listen(80, '0.0.0.0', () => {
	console.log('Servidor escuchando en el puerto 80');
});
