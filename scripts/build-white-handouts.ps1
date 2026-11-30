param([switch]$Force)
$ErrorActionPreference = 'Stop'
$buildArgs = @((Join-Path $PSScriptRoot 'generateExamPdfs.js'))
if ($Force) { $buildArgs += '--force' }
node @buildArgs
exit $LASTEXITCODE
