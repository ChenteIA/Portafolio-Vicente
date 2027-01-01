# Teclado 3D de habilidades

Las imágenes de `public/teclado/` y `src/components/keyboardSprites.ts` salen de aquí.

Para cambiar una tecla: edita su `svg` y `color` en `keys.json` (mismo orden que `SKILLS` en `SkillsKeyboard.tsx`; la última es la barra espaciadora) y ejecuta:

```bash
pip install bpy playwright pillow numpy && playwright install chromium
python tools/teclado/iconos.py
python tools/teclado/render.py test 700 40     # vista rápida en test.png
python tools/teclado/render.py full 1400 110   # render final (unos 6 min)
python tools/teclado/pack.py .
```

El modelo tiene 33 teclas y la barra (6 columnas x 6 filas). Para más teclas hay que ajustar `pos` en `render.py`.
