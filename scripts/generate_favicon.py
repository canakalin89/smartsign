from PIL import Image, ImageDraw


SIZES = {
    r"public\icon-512.png": 512,
    r"public\icon-192.png": 192,
    r"public\favicon.png": 32,
}


def lerp(a, b, t):
    return int(a + (b - a) * t)


def rounded(draw, box, radius, fill):
    draw.rounded_rectangle(box, radius=radius, fill=fill)


for filename, size in SIZES.items():
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    radius = size // 6

    grad = Image.new("RGBA", (size, size))
    grad_draw = ImageDraw.Draw(grad)
    for y in range(size):
        t = y / size
        if t < 0.55:
            k = t / 0.55
            color = (lerp(224, 125, k), lerp(242, 211, k), lerp(254, 252, k), 255)
        else:
            k = (t - 0.55) / 0.45
            color = (lerp(125, 37, k), lerp(211, 99, k), lerp(252, 235, k), 255)
        grad_draw.line([(0, y), (size, y)], fill=color)

    mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    img.paste(grad, (0, 0), mask)
    draw = ImageDraw.Draw(img)

    if size >= 96:
        draw.rectangle([size * 0.12, size * 0.73, size * 0.88, size * 0.85], fill=(34, 197, 94, 170))
        draw.polygon(
            [
                (size * 0.13, size * 0.55),
                (size * 0.21, size * 0.51),
                (size * 0.32, size * 0.79),
                (size * 0.25, size * 0.83),
            ],
            fill=(239, 68, 68, 255),
        )
        draw.polygon(
            [
                (size * 0.15, size * 0.54),
                (size * 0.21, size * 0.51),
                (size * 0.31, size * 0.76),
                (size * 0.26, size * 0.79),
            ],
            fill=(251, 191, 36, 255),
        )
        draw.polygon(
            [
                (size * 0.80, size * 0.49),
                (size * 0.90, size * 0.52),
                (size * 0.82, size * 0.82),
                (size * 0.72, size * 0.78),
            ],
            fill=(250, 204, 21, 255),
        )

    navy = (2, 6, 23, 255)
    white = (248, 250, 252, 255)
    yellow = (250, 204, 21, 255)
    teal = (20, 184, 166, 255)
    red = (239, 68, 68, 255)
    orange = (249, 115, 22, 255)

    rounded(draw, [size * 0.20, size * 0.32, size * 0.80, size * 0.66], max(3, size // 12), white)
    rounded(draw, [size * 0.24, size * 0.36, size * 0.76, size * 0.60], max(2, size // 18), navy)
    rounded(draw, [size * 0.32, size * 0.44, size * 0.48, size * 0.58], max(1, size // 34), yellow)
    rounded(draw, [size * 0.49, size * 0.42, size * 0.65, size * 0.58], max(1, size // 34), teal)
    rounded(draw, [size * 0.66, size * 0.41, size * 0.75, size * 0.58], max(1, size // 34), white)
    draw.line(
        [(size * 0.52, size * 0.50), (size * 0.56, size * 0.54), (size * 0.64, size * 0.45)],
        fill=orange,
        width=max(2, size // 24),
        joint="curve",
    )
    draw.ellipse([size * 0.71, size * 0.32, size * 0.78, size * 0.39], fill=red)

    if size >= 96:
        rounded(draw, [size * 0.28, size * 0.24, size * 0.40, size * 0.32], max(2, size // 28), red)
        draw.polygon(
            [(size * 0.33, size * 0.26), (size * 0.37, size * 0.28), (size * 0.33, size * 0.30)],
            fill=white,
        )
        draw.polygon(
            [
                (size * 0.58, size * 0.22),
                (size * 0.78, size * 0.28),
                (size * 0.64, size * 0.36),
                (size * 0.46, size * 0.29),
            ],
            fill=(29, 78, 216, 255),
        )

    img.save(filename)
    print(f"Saved {filename} ({size}x{size})")
