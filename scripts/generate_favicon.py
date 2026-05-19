from PIL import Image, ImageDraw


SIZES = {
    r"public\icon-512.png": 512,
    r"public\icon-192.png": 192,
    r"public\favicon.png": 32,
}


def lerp(a, b, t):
    return int(a + (b - a) * t)


for filename, size in SIZES.items():
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    grad = Image.new("RGBA", (size, size))
    grad_draw = ImageDraw.Draw(grad)

    for y in range(size):
        t = y / size
        if t < 0.55:
            k = t / 0.55
            color = (lerp(15, 18, k), lerp(23, 59, k), lerp(42, 143, k), 255)
        else:
            k = (t - 0.55) / 0.45
            color = (lerp(18, 15, k), lerp(59, 118, k), lerp(143, 110, k), 255)
        grad_draw.line([(0, y), (size, y)], fill=color)

    mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=size // 5, fill=255)
    img.paste(grad, (0, 0), mask)
    draw = ImageDraw.Draw(img)

    navy = (2, 6, 23, 255)
    screen = (248, 250, 252, 255)
    colors = [
        (239, 68, 68, 255),
        (249, 115, 22, 255),
        (250, 204, 21, 255),
        (34, 197, 94, 255),
        (6, 182, 212, 255),
        (37, 99, 235, 255),
    ]

    draw.rounded_rectangle(
        [size * 0.18, size * 0.22, size * 0.82, size * 0.73],
        radius=max(3, size // 12),
        fill=navy,
    )
    draw.rounded_rectangle(
        [size * 0.24, size * 0.28, size * 0.76, size * 0.64],
        radius=max(2, size // 17),
        fill=screen,
    )

    tile_radius = max(1, size // 42)
    tile = size * 0.105
    gap = size * 0.016
    x0 = size * 0.305
    y0 = size * 0.34
    positions = [(0, 0), (1, 0), (2, 0), (0, 1), (1, 1), (2, 1)]
    for index, (col, row) in enumerate(positions):
        x = x0 + col * (tile + gap)
        y = y0 + row * (tile + gap)
        draw.rounded_rectangle([x, y, x + tile, y + tile], radius=tile_radius, fill=colors[index])

    x = x0 + 2.78 * (tile + gap)
    y = y0 + tile + gap
    draw.rounded_rectangle([x, y, x + tile * 0.68, y + tile], radius=tile_radius, fill=(124, 58, 237, 255))

    dot_r = max(2, size // 22)
    draw.ellipse([size * 0.72, size * 0.25, size * 0.72 + dot_r * 2, size * 0.25 + dot_r * 2], fill=colors[0])

    if size >= 96:
        draw.rectangle([size * 0.40, size * 0.72, size * 0.60, size * 0.79], fill=navy)
        draw.rounded_rectangle([size * 0.34, size * 0.78, size * 0.66, size * 0.83], radius=max(1, size // 48), fill=navy)
        for index in range(3):
            left = size * (0.31 + index * 0.14)
            draw.rounded_rectangle(
                [left, size * 0.18, left + size * 0.10, size * 0.21],
                radius=max(1, size // 80),
                fill=(248, 250, 252, 224),
            )

    img.save(filename)
    print(f"Saved {filename} ({size}x{size})")
