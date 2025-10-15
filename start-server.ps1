Param([int]$Port=5500)
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot
Start-Process "http://localhost:$Port/index.html"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
function Get-ContentType($p){ switch -regex ($p){ '\.html$'{'text/html; charset=utf-8'} '\.css$'{'text/css; charset=utf-8'} '\.js$'{'application/javascript; charset=utf-8'} '\.json$'{'application/json; charset=utf-8'} '\.svg$'{'image/svg+xml'} '\.jpg$'{'image/jpeg'} '\.jpeg$'{'image/jpeg'} '\.png$'{'image/png'} default{'application/octet-stream'} } }
try{ while($true){ $c=$listener.GetContext(); $r=$c.Request; $s=$c.Response; $rel=[System.Uri]::UnescapeDataString($r.Url.AbsolutePath.TrimStart('/')); if([string]::IsNullOrWhiteSpace($rel)){$rel='index.html'} $full=Join-Path (Get-Location) $rel; if(!(Test-Path $full)){ $s.StatusCode=404; $b=[System.Text.Encoding]::UTF8.GetBytes('<h1>404</h1>'); $s.ContentType='text/html; charset=utf-8'; $s.OutputStream.Write($b,0,$b.Length); $s.Close(); continue } $bytes=[System.IO.File]::ReadAllBytes($full); $s.ContentType=Get-ContentType $full; $s.ContentLength64=$bytes.LongLength; $s.OutputStream.Write($bytes,0,$bytes.Length); $s.Close() } } finally{ $listener.Stop(); $listener.Close() }