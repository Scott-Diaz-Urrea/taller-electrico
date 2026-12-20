# Sube la carpeta ordenada de diagramas a OneDrive de a una marca, sin llenar el disco C
# (pedido del usuario, 2026-12-20). Copia D:\Diagramas taller\lemon-ordenado\<Marca> a
# OneDrive\Diagramas taller\<Marca> y la marca como "solo en línea" (attrib +U -P): OneDrive
# borra la copia local cuando termina de subirla. Antes de cada marca espera a que el disco C
# tenga espacio para ella más 10 GB. Se puede volver a correr: no recopia lo que ya está.
$ErrorActionPreference = 'Continue'
$src = 'D:\Diagramas taller\lemon-ordenado'
$dst = Join-Path $env:USERPROFILE 'OneDrive\Diagramas taller'
$log = Join-Path $PSScriptRoot '..\manuales\subir-onedrive.log'
function Anotar($t) { $l = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $t"; Write-Host $l; Add-Content -Path $log -Value $l -Encoding UTF8 }
function LibreC { (Get-PSDrive C).Free }
if (-not (Test-Path $src)) { Anotar "No existe $src"; exit 1 }
New-Item -ItemType Directory -Force -Path $dst | Out-Null
Anotar "Inicio: $src -> $dst. Libre en C: $([math]::Round((LibreC)/1GB,1)) GB"
attrib +U -P "$dst\*" /S /D | Out-Null   # lo que ya estaba copiado, también solo en línea
foreach ($m in Get-ChildItem -Directory $src | Sort-Object Name) {
  $tam = (Get-ChildItem -Recurse -File $m.FullName -Exclude *.part | Measure-Object Length -Sum).Sum
  while ((LibreC) -lt ($tam + 10GB)) {
    Anotar "Esperando espacio en C para $($m.Name) ($([math]::Round($tam/1GB,1)) GB): libre $([math]::Round((LibreC)/1GB,1)) GB"
    Start-Sleep -Seconds 120
  }
  Anotar "Copiando $($m.Name) ($([math]::Round($tam/1GB,1)) GB)"
  robocopy $m.FullName (Join-Path $dst $m.Name) /E /XO /XF *.part /R:3 /W:10 /NP /NFL /NDL /NJH | Out-Null
  if ($LASTEXITCODE -ge 8) { Anotar "  ERROR robocopy $LASTEXITCODE en $($m.Name)" }
  attrib +U -P (Join-Path $dst "$($m.Name)\*") /S /D | Out-Null
}
foreach ($f in 'indice.json') { if (Test-Path "$src\$f") { Copy-Item "$src\$f" "$dst\$f" -Force; Anotar "Copiado $f" } }
Anotar "Termino. Libre en C: $([math]::Round((LibreC)/1GB,1)) GB. OneDrive sigue subiendo en segundo plano."
