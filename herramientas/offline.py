#!/usr/bin/env python3
"""Escribe offline.json: la lista de archivos que el juego necesita para abrir sin internet.
La página la lee después de arrancar y guarda en caché lo que falte (ver sw.js).
Correr después de agregar arte o archivos: python3 herramientas/offline.py"""
import json, os, hashlib
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
lista = ['./', 'index.html', 'manifest.webmanifest']
for carpeta, ext in [('js', '.js'), ('js/datos', '.js'), ('fuentes', '.woff2')]:
    lista += sorted(f'{carpeta}/{f}' for f in os.listdir(carpeta) if f.endswith(ext))
lista += sorted(f'arte/{f}' for f in os.listdir('arte') if f.endswith(('.webp', '.png')))
lista += sorted(f'arte/capas/{f}' for f in os.listdir('arte/capas') if f.endswith(('.webp', '.png')))
h = hashlib.sha1()
for f in lista:
    if os.path.isfile(f):
        h.update(f.encode()); h.update(str(os.path.getsize(f)).encode())
peso = sum(os.path.getsize(f) for f in lista if os.path.isfile(f))
json.dump({'version': h.hexdigest()[:10], 'archivos': lista}, open('offline.json', 'w'), ensure_ascii=False, indent=0)
print(len(lista), 'archivos,', round(peso/1e6, 1), 'MB')
