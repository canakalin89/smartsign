from PIL import Image, ImageDraw, ImageFont
import os

def get_font(size):
    for font_path in [
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\tahomabd.ttf",
        r"C:\Windows\Fonts\calibrib.ttf",
    ]:
        if os.path.exists(font_path):
            return ImageFont.truetype(font_path, size)
    return ImageFont.load_default()

SIZES = {
    r"public\icon-512.png": 512,
    r"public\icon-192.png": 192,
    r"public\favicon.png": 32,
}

for filename, size in SIZES.items():
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    radius = size // 6

    # Gradient background (manual)
    grad = Image.new("RGBA", (size, size))
    grad_draw = ImageDraw.Draw(grad)
    for y in range(size):
        t = y / size
        r = int(79 + (124 - 79) * t)
        g = int(70 + (58 - 70) * t)
        b = int(229 + (237 - 229) * t)
        grad_draw.line([(0, y), (size, y)], fill=(r, g, b, 255))

    # Rounded mask
    mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)

    # Apply rounded mask to gradient
    img.paste(grad, (0, 0), mask)
    draw = ImageDraw.Draw(img)

    # Pixel corner dots
    dot_color = (255, 255, 255, 180)
    dot_size = max(2, size // 28)
    margin = size // 7
    for dx, dy in [(0, 0), (1, 0), (0, 1), (1, 1)]:
        x = margin + dx * (size - 2 * margin - dot_size)
        y = margin + dy * (size - 2 * margin - dot_size)
        draw.rounded_rectangle([x, y, x + dot_size, y + dot_size], radius=dot_size // 3, fill=dot_color)

    # Big "P"
    font_size = int(size * 0.52)
    font = get_font(font_size)
    text = "P"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    x = (size - text_w) // 2
    y = (size - text_h) // 2 - size // 25
    draw.text((x, y), text, fill=(255, 255, 255, 255), font=font)

    img.save(filename)
    print(f"Saved {filename} ({size}x{size})")
