# Pergunta ao Windows o que está tocando (Spotify, YouTube no navegador, Winamp,
# player do Windows... qualquer coisa que aparece no controle de mídia da barra).
# Devolve JSON: {"titulo":..., "artista":..., "album":..., "app":..., "tocando":true}
# ou "null" se não tiver nada.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
try {
    Add-Type -AssemblyName System.Runtime.WindowsRuntime
    $asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
        $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and
        $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
    } | Select-Object -First 1
    function Esperar($op, [Type]$tipo) {
        $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op))
        $t.Wait(-1) | Out-Null
        $t.Result
    }
    $null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]
    $gerente = Esperar ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

    # Prefere uma sessão que esteja tocando; senão, a "atual" do Windows.
    $sessao = $null
    foreach ($s in $gerente.GetSessions()) {
        if ($s.GetPlaybackInfo().PlaybackStatus -eq 'Playing') { $sessao = $s; break }
    }
    if (-not $sessao) { $sessao = $gerente.GetCurrentSession() }
    if (-not $sessao) { 'null'; exit 0 }

    $info = Esperar ($sessao.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
    if (-not $info.Title) { 'null'; exit 0 }
    [pscustomobject]@{
        titulo  = $info.Title
        artista = $(if ($info.Artist) { $info.Artist } else { $info.AlbumArtist })
        album   = $info.AlbumTitle
        app     = $sessao.SourceAppUserModelId
        tocando = ($sessao.GetPlaybackInfo().PlaybackStatus -eq 'Playing')
    } | ConvertTo-Json -Compress
} catch {
    'null'
}
