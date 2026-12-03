"""Utilidades para separar las piezas de una hoja de sprites (sin scipy).
Uso directo:  python3 herramientas/piezas.py arte/sprites/hoja.png  → lista las piezas en orden de lectura."""
import sys
import numpy as np
from PIL import Image

def mascara(im, umbral=40):
    return np.array(im.getchannel('A')) > umbral

def componentes(m, escala=4, unir=3, area_min=400):
    """Cajas (x, y, ancho, alto) de las piezas. Trabaja a 1/escala y une piezas a menos de `unir` celdas."""
    h, w = m.shape
    hs, ws = (h + escala - 1) // escala, (w + escala - 1) // escala
    p = np.zeros((hs * escala, ws * escala), bool); p[:h, :w] = m
    c = p.reshape(hs, escala, ws, escala).any(axis=(1, 3))
    # dilatar para unir trocitos de la misma pieza
    d = c.copy()
    for _ in range(unir):
        e = d.copy()
        e[1:] |= d[:-1]; e[:-1] |= d[1:]; e[:, 1:] |= d[:, :-1]; e[:, :-1] |= d[:, 1:]
        d = e
    etiqueta = np.zeros(d.shape, np.int32); n = 0; cajas = []
    for y0 in range(hs):
        for x0 in np.nonzero(d[y0] & (etiqueta[y0] == 0))[0]:
            n += 1; pila = [(y0, x0)]; etiqueta[y0, x0] = n
            ys = [y0]; xs = [x0]
            while pila:
                y, x = pila.pop()
                for yy, xx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                    if 0 <= yy < hs and 0 <= xx < ws and d[yy, xx] and not etiqueta[yy, xx]:
                        etiqueta[yy, xx] = n; pila.append((yy, xx)); ys.append(yy); xs.append(xx)
            y1, y2, x1, x2 = min(ys), max(ys) + 1, min(xs), max(xs) + 1
            # caja exacta con la máscara original
            sub = m[y1*escala:y2*escala, x1*escala:x2*escala]
            if sub.sum() < area_min: continue
            yy, xx = np.nonzero(sub)
            cajas.append((x1*escala + xx.min(), y1*escala + yy.min(), xx.max() - xx.min() + 1, yy.max() - yy.min() + 1))
    return cajas

def orden_lectura(cajas, fila=None):
    """Ordena por filas (de arriba abajo) y dentro de cada fila de izquierda a derecha."""
    if not cajas: return []
    alto = fila or int(np.median([c[3] for c in cajas]) * .6)
    cajas = sorted(cajas, key=lambda c: c[1] + c[3] / 2)
    filas, actual, ref = [], [], None
    for c in cajas:
        cy = c[1] + c[3] / 2
        if ref is None or abs(cy - ref) < alto: actual.append(c); ref = cy if ref is None else ref
        else: filas.append(actual); actual = [c]; ref = cy
    filas.append(actual)
    return [c for f in filas for c in sorted(f, key=lambda c: c[0])]

if __name__ == '__main__':
    for f in sys.argv[1:]:
        im = Image.open(f).convert('RGBA')
        cs = orden_lectura(componentes(mascara(im)))
        print(f, im.size, len(cs))
        for i, c in enumerate(cs): print('  %2d  x%4d y%4d  %4dx%4d' % ((i,) + c))
