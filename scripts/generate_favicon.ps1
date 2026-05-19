Add-Type -AssemblyName System.Drawing

$sizes = @{
  "public\icon-512.png" = 512
  "public\icon-192.png" = 192
  "public\favicon.png" = 32
}

function Lerp-Channel($a, $b, $t) {
  return [int]($a + ($b - $a) * $t)
}

function New-RoundedRectPath($x, $y, $w, $h, $r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Fill-RoundedRect($graphics, $brush, $x, $y, $w, $h, $r) {
  $path = New-RoundedRectPath $x $y $w $h $r
  $graphics.FillPath($brush, $path)
  $path.Dispose()
}

foreach ($entry in $sizes.GetEnumerator()) {
  $filename = $entry.Key
  $size = $entry.Value

  $bitmap = New-Object System.Drawing.Bitmap $size, $size
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  for ($y = 0; $y -lt $size; $y++) {
    $t = $y / $size
    if ($t -lt 0.55) {
      $k = $t / 0.55
      $r = Lerp-Channel 15 18 $k
      $g = Lerp-Channel 23 59 $k
      $b = Lerp-Channel 42 143 $k
    } else {
      $k = ($t - 0.55) / 0.45
      $r = Lerp-Channel 18 15 $k
      $g = Lerp-Channel 59 118 $k
      $b = Lerp-Channel 143 110 $k
    }
    $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, $r, $g, $b))
    $graphics.DrawLine($pen, 0, $y, $size, $y)
    $pen.Dispose()
  }

  $clip = New-RoundedRectPath 0 0 ($size - 1) ($size - 1) ([int]($size / 5))
  $graphics.SetClip($clip, [System.Drawing.Drawing2D.CombineMode]::Exclude)
  $graphics.Clear([System.Drawing.Color]::Transparent)
  $graphics.ResetClip()
  $clip.Dispose()

  $navy = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 2, 6, 23))
  $screen = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 248, 250, 252))
  $red = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 239, 68, 68))
  $orange = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 249, 115, 22))
  $yellow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 250, 204, 21))
  $green = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 34, 197, 94))
  $cyan = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 6, 182, 212))
  $blue = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 37, 99, 235))
  $purple = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 124, 58, 237))

  Fill-RoundedRect $graphics $navy ($size * 0.18) ($size * 0.22) ($size * 0.64) ($size * 0.51) ([Math]::Max(3, [int]($size / 12)))
  Fill-RoundedRect $graphics $screen ($size * 0.24) ($size * 0.28) ($size * 0.52) ($size * 0.36) ([Math]::Max(2, [int]($size / 17)))

  $tileRadius = [Math]::Max(1, [int]($size / 42))
  $tile = $size * 0.105
  $gap = $size * 0.016
  $x0 = $size * 0.305
  $y0 = $size * 0.34
  $colors = @($red, $orange, $yellow, $green, $cyan, $blue)
  $positions = @(
    @(0, 0), @(1, 0), @(2, 0),
    @(0, 1), @(1, 1), @(2, 1)
  )
  for ($i = 0; $i -lt $positions.Length; $i++) {
    $col = $positions[$i][0]
    $row = $positions[$i][1]
    Fill-RoundedRect $graphics $colors[$i] ($x0 + $col * ($tile + $gap)) ($y0 + $row * ($tile + $gap)) $tile $tile $tileRadius
  }
  Fill-RoundedRect $graphics $purple ($x0 + 2.78 * ($tile + $gap)) ($y0 + ($tile + $gap)) ($tile * 0.68) $tile $tileRadius

  $dotR = [Math]::Max(2, [int]($size / 22))
  $graphics.FillEllipse($red, ($size * 0.72), ($size * 0.25), ($dotR * 2), ($dotR * 2))

  if ($size -ge 96) {
    $graphics.FillRectangle($navy, ($size * 0.40), ($size * 0.72), ($size * 0.20), ($size * 0.07))
    Fill-RoundedRect $graphics $navy ($size * 0.34) ($size * 0.78) ($size * 0.32) ($size * 0.05) ([Math]::Max(1, [int]($size / 48)))

    $barBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(224, 248, 250, 252))
    for ($i = 0; $i -lt 3; $i++) {
      Fill-RoundedRect $graphics $barBrush ($size * (0.31 + $i * 0.14)) ($size * 0.18) ($size * 0.10) ($size * 0.03) ([Math]::Max(1, [int]($size / 80)))
    }
    $barBrush.Dispose()
  }

  $bitmap.Save((Join-Path (Get-Location) $filename), [System.Drawing.Imaging.ImageFormat]::Png)
  $graphics.Dispose()
  $bitmap.Dispose()
  $navy.Dispose()
  $screen.Dispose()
  $red.Dispose()
  $orange.Dispose()
  $yellow.Dispose()
  $green.Dispose()
  $cyan.Dispose()
  $blue.Dispose()
  $purple.Dispose()

  Write-Host "Saved $filename ($size x $size)"
}
