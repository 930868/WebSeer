$ErrorActionPreference = 'Stop'

Push-Location $PSScriptRoot

try {
    $estado = docker inspect `
      -f '{{.State.Running}}' `
      webseer-backend-modelo-test

    if ($LASTEXITCODE -ne 0 -or $estado.Trim() -ne 'true') {
        throw 'El backend de pruebas no esta funcionando'
    }

    $config = @(
      docker inspect `
        -f '{{range .Config.Env}}{{println .}}{{end}}' `
        webseer-backend-modelo-test
    )

    if ($config -notcontains 'DB_HOST=webseer-modelo-test') {
        throw 'ERROR: El backend no apunta a la base de pruebas'
    }

    $puertos = docker port webseer-backend-modelo-test 3000/tcp

    if ($LASTEXITCODE -ne 0 -or
        -not ($puertos -match '127\.0\.0\.1:3001')) {
        throw 'ERROR: El backend debe usar el puerto local 3001'
    }

    New-Item -ItemType Directory -Force `
      -Path '.\evidencias' | Out-Null

    $fecha = Get-Date -Format 'yyyyMMdd-HHmmss'
    $salida = ".\evidencias\integracion-$fecha.txt"

    Write-Host ''
    Write-Host 'EJECUTANDO TESTS WEBSEER' -ForegroundColor Cyan
    Write-Host 'Base de datos: webseer-modelo-test'
    Write-Host 'API: http://127.0.0.1:3001'
    Write-Host ''

    node --test `
      .\backend\tests\integration\webseer.integration.test.js `
      2>&1 | Tee-Object -FilePath $salida

    $codigo = $LASTEXITCODE

    Write-Host ''
    Write-Host "Resultados guardados: $salida"

    if ($codigo -ne 0) {
        throw 'ALGUNA PRUEBA HA FALLADO'
    }

    Write-Host 'TODAS LAS PRUEBAS SUPERADAS' -ForegroundColor Green
}
finally {
    Pop-Location
}
