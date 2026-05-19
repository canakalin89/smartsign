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
      $r = Lerp-Channel 224 125 $k
      $g = Lerp-Channel 242 211 $k
      $b = Lerp-Channel 254 252 $k
    } else {
      $k = ($t - 0.55) / 0.45
      $r = Lerp-Channel 125 37 $k
      $g = Lerp-Channel 211 99 $k
      $b = Lerp-Channel 252 235 $k
    }
    $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, $r, $g, $b))
    $graphics.DrawLine($pen, 0, $y, $size, $y)
    $pen.Dispose()
  }

  $clip = New-RoundedRectPath 0 0 ($size - 1) ($size - 1) ([int]($size / 6))
  $graphics.SetClip($clip, [System.Drawing.Drawing2D.CombineMode]::Exclude)
  $graphics.Clear([System.Drawing.Color]::Transparent)
  $graphics.ResetClip()
  $clip.Dispose()

  $navy = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 2, 6, 23))
  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 248, 250, 252))
  $blue = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 37, 99, 235))
  $orange = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 249, 115, 22))
  $teal = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 20, 184, 166))
  $yellow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 250, 204, 21))
  $red = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 239, 68, 68))

  if ($size -ge 96) {
    $green = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(170, 34, 197, 94))
    $pencilRed = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 239, 68, 68))
    $pencilYellow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 251, 191, 36))
    $ruler = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 250, 204, 21))
    $graphics.FillRectangle($green, ($size * 0.12), ($size * 0.73), ($size * 0.76), ($size * 0.12))
    $graphics.FillPolygon($pencilRed, @(
      [System.Drawing.PointF]::new($size * 0.13, $size * 0.55),
      [System.Drawing.PointF]::new($size * 0.21, $size * 0.51),
      [System.Drawing.PointF]::new($size * 0.32, $size * 0.79),
      [System.Drawing.PointF]::new($size * 0.25, $size * 0.83)
    ))
    $graphics.FillPolygon($pencilYellow, @(
      [System.Drawing.PointF]::new($size * 0.15, $size * 0.54),
      [System.Drawing.PointF]::new($size * 0.21, $size * 0.51),
      [System.Drawing.PointF]::new($size * 0.31, $size * 0.76),
      [System.Drawing.PointF]::new($size * 0.26, $size * 0.79)
    ))
    $graphics.FillPolygon($ruler, @(
      [System.Drawing.PointF]::new($size * 0.80, $size * 0.49),
      [System.Drawing.PointF]::new($size * 0.90, $size * 0.52),
      [System.Drawing.PointF]::new($size * 0.82, $size * 0.82),
      [System.Drawing.PointF]::new($size * 0.72, $size * 0.78)
    ))
    $green.Dispose()
    $pencilRed.Dispose()
    $pencilYellow.Dispose()
    $ruler.Dispose()
  }

  Fill-RoundedRect $graphics $white ($size * 0.20) ($size * 0.32) ($size * 0.60) ($size * 0.34) ([Math]::Max(3, [int]($size / 12)))
  Fill-RoundedRect $graphics $navy ($size * 0.24) ($size * 0.36) ($size * 0.52) ($size * 0.24) ([Math]::Max(2, [int]($size / 18)))

  $tileRadius = [Math]::Max(1, [int]($size / 34))
  Fill-RoundedRect $graphics $yellow ($size * 0.32) ($size * 0.44) ($size * 0.16) ($size * 0.14) $tileRadius
  Fill-RoundedRect $graphics $teal ($size * 0.49) ($size * 0.42) ($size * 0.16) ($size * 0.16) $tileRadius
  Fill-RoundedRect $graphics $white ($size * 0.66) ($size * 0.41) ($size * 0.09) ($size * 0.17) $tileRadius

  $checkPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 249, 115, 22)), ([Math]::Max(2, [int]($size / 24)))
  $checkPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $checkPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $checkPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $graphics.DrawLines($checkPen, @(
    [System.Drawing.PointF]::new($size * 0.52, $size * 0.50),
    [System.Drawing.PointF]::new($size * 0.56, $size * 0.54),
    [System.Drawing.PointF]::new($size * 0.64, $size * 0.45)
  ))
  $checkPen.Dispose()

  $graphics.FillEllipse($red, ($size * 0.71), ($size * 0.32), ($size * 0.07), ($size * 0.07))

  if ($size -ge 96) {
    $play = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 239, 68, 68))
    Fill-RoundedRect $graphics $play ($size * 0.28) ($size * 0.24) ($size * 0.12) ($size * 0.08) ([Math]::Max(2, [int]($size / 28)))
    $graphics.FillPolygon($white, @(
      [System.Drawing.PointF]::new($size * 0.33, $size * 0.26),
      [System.Drawing.PointF]::new($size * 0.37, $size * 0.28),
      [System.Drawing.PointF]::new($size * 0.33, $size * 0.30)
    ))
    $cap = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 29, 78, 216))
    $graphics.FillPolygon($cap, @(
      [System.Drawing.PointF]::new($size * 0.58, $size * 0.22),
      [System.Drawing.PointF]::new($size * 0.78, $size * 0.28),
      [System.Drawing.PointF]::new($size * 0.64, $size * 0.36),
      [System.Drawing.PointF]::new($size * 0.46, $size * 0.29)
    ))
    $play.Dispose()
    $cap.Dispose()
  }

  $bitmap.Save((Join-Path (Get-Location) $filename), [System.Drawing.Imaging.ImageFormat]::Png)
  $graphics.Dispose()
  $bitmap.Dispose()
  $navy.Dispose()
  $white.Dispose()
  $blue.Dispose()
  $orange.Dispose()
  $teal.Dispose()
  $yellow.Dispose()
  $red.Dispose()

  Write-Host "Saved $filename ($size x $size)"
}
