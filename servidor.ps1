# Servidor local simples para o site. Uso: powershell -ExecutionPolicy Bypass -File servidor.ps1
$porta = 8080
$raiz = $PSScriptRoot
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$porta/")
$listener.Start()
Write-Host "A servir $raiz em http://localhost:$porta/ (Ctrl+C para parar)"

$tipos = @{ '.html'='text/html; charset=utf-8'; '.png'='image/png'; '.jpg'='image/jpeg'; '.mp3'='audio/mpeg'; '.css'='text/css'; '.js'='application/javascript' }

while ($listener.IsListening) {
  $c = $listener.GetContext()
  $caminho = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
  if ($caminho -eq '') { $caminho = 'index.html' }
  $ficheiro = [IO.Path]::GetFullPath((Join-Path $raiz $caminho))
  $res = $c.Response
  if ($ficheiro.StartsWith($raiz) -and (Test-Path $ficheiro -PathType Leaf)) {
    $bytes = [IO.File]::ReadAllBytes($ficheiro)
    $ext = [IO.Path]::GetExtension($ficheiro).ToLower()
    $res.ContentType = if ($tipos[$ext]) { $tipos[$ext] } else { 'application/octet-stream' }
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $res.StatusCode = 404
  }
  $res.Close()
}
