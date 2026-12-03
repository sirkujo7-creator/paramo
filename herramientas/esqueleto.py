"""Figuras animadas por deformación (como Spine): capas, relleno de lo tapado y mallas con esqueleto.

Uso:  python3 herramientas/esqueleto.py   y después   python3 herramientas/atlas.py

1. Separa la figura completa en capas (pierna trasera, pierna delantera, cuerpo, brazo
   cercano) con polígonos dibujados sobre la hoja original.
2. Rellena lo que una capa tenía tapado (el torso detrás del brazo, el muslo trasero
   detrás del delantero, el pantalón bajo la chaqueta) propagando el color vecino y
   agregando el grano del papel, para que al moverse no aparezcan huecos.
3. Guarda las capas en arte/sprites/generado/ (las empaqueta herramientas/atlas.py).
4. Escribe js/esqueleto.js: huesos, y por capa una malla con dos huesos por vértice.

Las zonas y articulaciones están en píxeles de la hoja original; si la hoja cambia,
hay que revisarlas con una cuadrícula encima.
"""
import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = os.path.join(os.path.dirname(__file__), '..')
PASO = 12
UMBRAL = 80

FIGURAS = {
  'neutroP': {
    'hoja': 'personaje-neutro-perfil',
    'pies': [525, 1495],
    'huesos': {   # hueso: (padre, articulación en reposo)
      'cadera':     (None,         [480, 800]),
      'torso':      ('cadera',     [480, 800]),
      'cabeza':     ('torso',      [515, 300]),
      'bufanda':    ('torso',      [578, 398]),
      'mochila':    ('torso',      [420, 420]),
      'brazoC':     ('torso',      [455, 395]),
      'antebrazoC': ('brazoC',     [470, 630]),
      'manoC':      ('antebrazoC', [487, 802]),
      'brazoL':     ('torso',      [585, 430]),
      'antebrazoL': ('brazoL',     [622, 660]),
      'manoL':      ('antebrazoL', [660, 802]),
      'musloC':     ('cadera',     [545, 830]),
      'piernaC':    ('musloC',     [575, 1080]),
      'pieC':       ('piernaC',    [588, 1350]),
      'musloL':     ('cadera',     [430, 830]),
      'piernaL':    ('musloL',     [380, 1080]),
      'pieL':       ('piernaL',    [385, 1350]),
    },
    # zonas de la figura (polígonos en px de la hoja)
    'zonas': {
      'brazoC':  [(385,360),(520,365),(526,460),(512,640),(500,760),(545,798),(550,870),(532,948),(444,948),(428,802),(394,792),(384,640),(377,470)],
      'piernaC': [(472,808),(626,800),(652,1000),(642,1300),(792,1428),(792,1510),(514,1510),(514,1300),(490,1050),(472,930)],
      'piernas': [(250,806),(800,806),(800,1520),(250,1520)],          # todo lo que está bajo la chaqueta
      'bufanda': [(545,392),(612,392),(628,648),(545,648)],
      'mochila': [(262,388),(405,388),(418,662),(262,662)],
      'brazoL':  [(592,628),(702,640),(708,760),(738,800),(742,918),(628,918),(612,800),(600,700)],
    },
    # lo que cada capa tenía tapado y hay que rellenar
    # (siempre dentro de la silueta de la figura)
    'tapado': {
      'cuerpo':  [[(368,356),(524,360),(532,460),(518,640),(506,760),(508,812),(368,812)]],        # torso detrás del brazo
      'piernaL': [[(455,775),(572,775),(560,860),(535,930),(505,985),(478,1010),(462,990)],                  # muslo trasero detrás del delantero
                  [(330,770),(470,770),(470,830),(330,830)],                                       # pantalón bajo la chaqueta
                  [(436,790),(500,790),(500,955),(436,955)]],                                      # detrás de la mano cercana
      'piernaC': [[(480,770),(612,770),(622,830),(476,830)],
                  [(478,790),(556,790),(556,955),(478,955)]],
    },
    # capas en orden de dibujo, con los huesos que pueden moverlas
    'capas': ['piernaL', 'piernaC', 'cuerpo', 'brazoC'],
  },
}

def poligonos(tam, lista, desenfoque=0):
    m = Image.new('L', tam, 0); d = ImageDraw.Draw(m)
    for p in lista: d.polygon(p, fill=255)
    if desenfoque: m = m.filter(ImageFilter.GaussianBlur(desenfoque))
    return np.array(m, np.float32) / 255

def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def cadena(y, cortes, nombres, mezcla=28):
    pesos = {}; resto = np.ones_like(y)
    for n, c in zip(nombres, cortes):
        sig = suave(c - mezcla, c + mezcla, y); pesos[n] = resto * (1 - sig); resto = resto * sig
    pesos[nombres[-1]] = resto
    return pesos

def rellenar(rgba, conocido, hueco, semilla=7):
    """Rellena `hueco` propagando el color de los píxeles conocidos y agrega grano de papel."""
    ys, xs = np.nonzero(hueco)
    if not len(ys): return rgba
    y0, y1, x0, x1 = max(0, ys.min()-80), ys.max()+80, max(0, xs.min()-80), xs.max()+80
    salida = rgba.copy()
    salida[y0:y1, x0:x1] = rellenar_ventana(rgba[y0:y1, x0:x1], conocido[y0:y1, x0:x1], hueco[y0:y1, x0:x1], semilla)
    return salida

def rellenar_ventana(rgba, conocido, hueco, semilla):
    color = rgba[..., :3].astype(np.float32).copy()
    sabe = conocido.copy(); falta = hueco & ~sabe
    for _ in range(400):
        if not falta.any(): break
        suma = np.zeros_like(color); n = np.zeros(sabe.shape, np.float32)
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
            suma += np.roll(color * sabe[..., None], (dy, dx), (0, 1)); n += np.roll(sabe, (dy, dx), (0, 1))
        nuevo = falta & (n > 0)
        color[nuevo] = suma[nuevo] / n[nuevo][:, None]; sabe |= nuevo; falta &= ~nuevo
    # suavizar el relleno y devolverle textura
    lisa = np.array(Image.fromarray(color.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6)), np.float32)
    rng = np.random.default_rng(semilla)
    grano = np.array(Image.fromarray((rng.normal(128, 40, hueco.shape)).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)), np.float32) - 128
    salida = rgba.astype(np.float32).copy()
    salida[..., :3][hueco] = (lisa[hueco] + grano[hueco][:, None] * .12)
    salida[..., 3][hueco] = 255
    return salida.clip(0, 255).astype(np.uint8)

def capas_de(f, im):
    tam = im.size; a = np.array(im)
    figura = a[..., 3] > 8
    z = {k: poligonos(tam, [v]) > .5 for k, v in f['zonas'].items()}
    brazo = z['brazoC'] & figura
    lejano = z['brazoL']                       # la mano lejana va con el cuerpo, no con las piernas
    pc = z['piernaC'] & z['piernas'] & figura & ~brazo
    pl = z['piernas'] & figura & ~z['piernaC'] & ~brazo & ~lejano
    cuerpo = figura & ~brazo & ~pc & ~pl
    mascaras = {'brazoC': brazo, 'piernaC': pc, 'piernaL': pl, 'cuerpo': cuerpo}
    capas = {}
    for nombre, m in mascaras.items():
        c = a.copy(); c[..., 3] = np.where(m, a[..., 3], 0)
        huecos = f['tapado'].get(nombre, [])
        if huecos:
            hueco = (poligonos(tam, huecos) > .5) & figura & ~(m & (a[..., 3] > 200))
            c = rellenar(c, m & (a[..., 3] > 200), hueco)
        capas[nombre] = c
    return capas

def pesos(nombre_capa, xs, ys, f, tam):
    w = {h: np.zeros_like(xs) for h in f['huesos']}
    z = {k: poligonos(tam, [v], 8) for k, v in f['zonas'].items()}
    m = lambda k: z[k][ys.astype(int).clip(0, tam[1]-1), xs.astype(int).clip(0, tam[0]-1)]
    if nombre_capa in ('piernaC', 'piernaL'):
        lado = nombre_capa[-1]
        for k, v in cadena(ys, (1080, 1350), ('muslo'+lado, 'pierna'+lado, 'pie'+lado), 40).items(): w[k] += v
        # lo más alto del muslo sigue a la cadera
        cad = w['muslo'+lado] * (1 - suave(790, 880, ys)) * .6; w['muslo'+lado] -= cad; w['cadera'] += cad
    elif nombre_capa == 'brazoC':
        for k, v in cadena(ys, (630, 802), ('brazoC', 'antebrazoC', 'manoC'), 30).items(): w[k] += v
        hombro = w['brazoC'] * (1 - suave(380, 440, ys)) * .5; w['brazoC'] -= hombro; w['torso'] += hombro
    else:
        bl = m('brazoL')
        for k, v in cadena(ys, (660, 802), ('brazoL', 'antebrazoL', 'manoL'), 30).items(): w[k] += v * bl
        bu = m('bufanda') * (1 - bl) * suave(400, 480, ys); w['bufanda'] += bu
        mo = m('mochila') * (1 - bl) * .6; w['mochila'] += mo
        resto = np.clip(1 - bl - bu - mo, 0, 1)
        ca = resto * (1 - suave(270, 330, ys)); w['cabeza'] += ca
        tor = resto - ca
        bajo = tor * suave(700, 810, ys) * .5; w['cadera'] += bajo; w['torso'] += tor - bajo
    return w

def malla(capa, f, nombres, nombre_capa):
    alfa = capa[..., 3]
    caja = Image.fromarray(alfa).point(lambda v: 255 if v > UMBRAL else 0).getbbox()
    x0, y0, x1, y1 = caja
    gx = np.arange(x0, x1 + PASO, PASO); gy = np.arange(y0, y1 + PASO, PASO)
    nx, ny = len(gx), len(gy); lleno = alfa > 8
    usar = np.zeros((ny - 1, nx - 1), bool)
    for j in range(ny - 1):
        for i in range(nx - 1):
            usar[j, i] = lleno[gy[j]:min(gy[j+1], alfa.shape[0]), gx[i]:min(gx[i+1], alfa.shape[1])].any()
    indice = -np.ones((ny, nx), int); verts = []
    for j in range(ny):
        for i in range(nx):
            if usar[max(0,j-1):j+1, max(0,i-1):i+1].any(): indice[j, i] = len(verts); verts.append((gx[i], gy[j]))
    tris = []
    for j in range(ny - 1):
        for i in range(nx - 1):
            if usar[j, i]:
                a, b, c, d = indice[j, i], indice[j, i+1], indice[j+1, i], indice[j+1, i+1]; tris += [a, b, c, b, d, c]
    v = np.array(verts, np.float32)
    w = pesos(nombre_capa, v[:, 0], v[:, 1], f, (capa.shape[1], capa.shape[0]))
    W = np.stack([w[h] for h in nombres], 1)
    orden = np.argsort(-W, 1)[:, :2]
    p = np.take_along_axis(W, orden, 1); p = p / np.maximum(p.sum(1, keepdims=True), 1e-6)
    return {'caja': [int(x0), int(y0), int(x1), int(y1)],
            'v': [round(float(c), 1) for c in v.flatten()], 'h': [int(c) for c in orden.flatten()],
            'p': [round(float(c), 3) for c in p[:, 0]], 'i': [int(c) for c in tris]}

def main():
    salida = {}
    os.makedirs(os.path.join(RAIZ, 'arte', 'sprites', 'generado'), exist_ok=True)
    for nombre, f in FIGURAS.items():
        im = Image.open(os.path.join(RAIZ, 'arte', 'sprites', f['hoja'] + '.png')).convert('RGBA')
        capas = capas_de(f, im)
        nombres = list(f['huesos'])
        datos = {'pies': f['pies'], 'capas': [],
                 'huesos': [{'nombre': h, 'padre': nombres.index(f['huesos'][h][0]) if f['huesos'][h][0] else -1, 'reposo': f['huesos'][h][1]} for h in nombres]}
        for c in f['capas']:
            Image.fromarray(capas[c], 'RGBA').save(os.path.join(RAIZ, 'arte', 'sprites', 'generado', f'{nombre}-{c}.png'))
            m = malla(capas[c], f, nombres, c); m['atlas'] = f'{nombre}_{c}'
            datos['capas'].append(m)
            print(f'{nombre}/{c}: {len(m["v"])//2} vértices, {len(m["i"])//3} triángulos')
        salida[nombre] = datos
    with open(os.path.join(RAIZ, 'js', 'esqueleto.js'), 'w') as fh:
        fh.write('/* Generado por herramientas/esqueleto.py: figuras animadas por deformación.\n'
                 '   Por capa: caja (recorte en px de la hoja), v (vértices x, y), h (dos huesos por vértice),\n'
                 '   p (peso del primero; el segundo pesa 1-p), i (triángulos), atlas (nombre del recorte). */\n')
        fh.write('const ESQUELETO = ' + json.dumps(salida, separators=(',', ':')) + ';\n')

if __name__ == '__main__':
    main()
