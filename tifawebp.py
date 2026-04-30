import os
import re
from PIL import Image

# Evitar warnings por imágenes enormes
Image.MAX_IMAGE_PIXELS = None

ROOT = "media"
MAX_SIZE = 2500
QUALITY = 85

# 🔴 ÚLTIMA FOTO EXISTENTE
START_INDEX = 301  # porque ya tienes foto300.webp
counter = START_INDEX

def extract_number(filename):
    m = re.search(r'(\d+)', filename)
    return int(m.group(1)) if m else None

for subdir, _, files in os.walk(ROOT):

    # Solo TIFF
    tiffs = [f for f in files if f.lower().endswith((".tif", ".tiff"))]

    # ✅ mantener orden por número original
    tiffs.sort(key=lambda f: extract_number(f) or 0)

    for filename in tiffs:
        input_path = os.path.join(subdir, filename)

        output_name = f"foto{counter}.webp"
        output_path = os.path.join(subdir, output_name)

        # Si ya existe, no pisar
        if os.path.exists(output_path):
            print(f"⏭ Ya existe {output_name}, salto")
            counter += 1
            continue

        try:
            with Image.open(input_path) as img:
                img = img.convert("RGB")
                img.thumbnail((MAX_SIZE, MAX_SIZE), Image.LANCZOS)
                img.save(output_path, "webp", quality=QUALITY, method=6)

            print(f"✅ {filename} → {output_name}")

            # ⚠️ borrar TIFF (solo si estás segura)
            os.remove(input_path)

            counter += 1

        except Exception as e:
            print(f"❌ Error con {filename}: {e}")