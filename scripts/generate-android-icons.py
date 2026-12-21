import os
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path.cwd()
SRC = ROOT / "public" / "icon-512.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"
BG_COLOR = (5, 8, 7, 255)  # #050807

DENSITIES = {
    "mipmap-mdpi": (48, 108),
    "mipmap-hdpi": (72, 162),
    "mipmap-xhdpi": (96, 216),
    "mipmap-xxhdpi": (144, 324),
    "mipmap-xxxhdpi": (192, 432),
}


def make_canvas(size: int) -> Image.Image:
    return Image.new("RGBA", (size, size), BG_COLOR)


def main():
    if not SRC.exists():
        raise FileNotFoundError(f"Missing source icon: {SRC}")

    src_img = Image.open(SRC).convert("RGBA")

    for folder, (legacy_size, fg_size) in DENSITIES.items():
        out_dir = RES / folder
        out_dir.mkdir(parents=True, exist_ok=True)

        # Standard square launcher icon
        square = make_canvas(legacy_size)
        resized = src_img.resize((legacy_size, legacy_size), Image.Resampling.LANCZOS)
        square.alpha_composite(resized)
        square.convert("RGB").save(out_dir / "ic_launcher.png", "PNG")

        # Round launcher icon
        round_icon = Image.new("RGBA", (legacy_size, legacy_size), (0, 0, 0, 0))
        mask = Image.new("L", (legacy_size, legacy_size), 0)
        draw = ImageDraw.Draw(mask)
        draw.ellipse((0, 0, legacy_size - 1, legacy_size - 1), fill=255)
        round_icon.paste(square, (0, 0), mask)
        round_icon.save(out_dir / "ic_launcher_round.png", "PNG")

        # Adaptive foreground icon (66% safe zone centered on transparent canvas)
        fg = Image.new("RGBA", (fg_size, fg_size), (0, 0, 0, 0))
        inner = int(fg_size * 0.68)
        offset = (fg_size - inner) // 2
        fg_art = src_img.resize((inner, inner), Image.Resampling.LANCZOS)
        fg.alpha_composite(fg_art, (offset, offset))
        fg.save(out_dir / "ic_launcher_foreground.png", "PNG")

    print("Generated Nizam Android launcher icons for all DPI densities.")


if __name__ == "__main__":
    main()
