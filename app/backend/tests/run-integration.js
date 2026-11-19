'use strict';

//npm test

const { spawnSync } = require('node:child_process');
const path = require('node:path');

const appDir = path.resolve(__dirname, '..', '..');
const composeFile = path.join(appDir, 'compose.test.yaml');
const baseArgs = ['compose', '-p', 'webseer-integration', '-f', composeFile];

function docker(args, opciones = {}) {
  const proceso = spawnSync('docker', [...baseArgs, ...args], {
    cwd: appDir,
    stdio: 'inherit',
    ...opciones,
  });
  if (proceso.error) {
    console.error(`No se ha podido ejecutar Docker: ${proceso.error.message}`);
    return 1;
  }
  return proceso.status ?? 1;
}

console.log('\nPreparando entorno de pruebas aislado de WebSeer...\n');

// Evita reutilizar un volumen de test viejo si una ejecucion anterior fallo.
const anterior = docker(['down', '--volumes', '--remove-orphans']);
if (anterior !== 0) {
  console.error('No se ha podido limpiar el entorno anterior de pruebas.');
  process.exit(anterior);
}

let resultado = 1;
try {
  resultado = docker(['up', '--build', '--abort-on-container-exit', '--exit-code-from', 'tests']);
} finally {
  console.log('\nEliminando contenedores y datos temporales de pruebas...\n');
  const limpieza = docker(['down', '--volumes', '--remove-orphans']);
  if (limpieza !== 0 && resultado === 0) resultado = limpieza;
}

if (resultado === 0) console.log('\nPruebas terminadas correctamente.');
else console.error('\nHan fallado las pruebas o la preparacion del entorno. Revisa el informe anterior.');
process.exit(resultado);
