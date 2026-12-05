"""Genera las páginas arte/atlas*.webp y js/atlas.js a partir de las hojas de arte/sprites/.

Uso:  python3 herramientas/atlas.py
Necesita Pillow y numpy. Cada hoja se separa en piezas (en orden de lectura:
filas de arriba abajo, de izquierda a derecha) y cada pieza recibe un nombre.
Si una hoja cambia, se revisa aquí que el número y el orden de piezas sigan
siendo los mismos; el script se detiene si no coinciden.

Limpieza: corta los restos semitransparentes y repinta el borde de cada pieza
con el color de su interior (quita los halos amarillos, rojizos o verdes que
deja el generador de imágenes).
"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from piezas import mascara, componentes, orden_lectura

RAIZ = os.path.join(os.path.dirname(__file__), '..')
MARGEN = 6           # píxeles transparentes alrededor de cada pieza
ESCALA_FIGURAS = .6
# hojas de animación: el centro horizontal de cada cuadro es el del torso, no el de las piernas abiertas
CENTRAR_TORSO = {'oso-camina', 'abelardo-camina', 'mula-camina', 'perro-camina', 'personaje-camina', 'personaje-camina-espalda', 'patron-camina', 'ruben-camina', 'wilson-camina', 'yesenia-camina'}
# hojas que ChatGPT entregó con un resplandor semitransparente alrededor de cada objeto
CON_RESPLANDOR = {'fuego-materiales'}  # las figuras animadas vienen a unos 1.500 px de alto
ANCHO = 4096         # ancho del atlas
# hojas en cuadrícula regular (columnas, filas): cada celda es una pieza y se queda solo su figura mayor.
# Sirve cuando las figuras quedan muy juntas y la detección las une o las parte.
# piezas cuyo recorte arrastra un trozo de la vecina: se queda solo la figura mayor
SOLO_MAYOR = {'pala'}
REJILLA = {'patron-calla': (3, 2), 'patron-camina': (6, 2), 'patron-habla': (3, 2),
           'ruben': (3, 2), 'matilde': (3, 2), 'wilson': (3, 2), 'yesenia': (3, 2),
           'ruben-camina': (6, 1), 'wilson-camina': (6, 1), 'yesenia-camina': (6, 1),
           'abelardo': (3, 2), 'abelardo-camina': (6, 1), 'mula-camina': (6, 1), 'perro': (4, 2), 'perro-camina': (6, 2),
           'oso': (3, 2), 'oso-camina': (6, 1), 'jauria': (3, 2)}

# hojas con cortes verticales a mano (x en píxeles): figuras unidas por un resplandor, de anchos desiguales
CORTES = {'recuerdos-aurora': [0, 388, 694, 1126, 1440, 1725, 2172], 'huellas': [0, 496, 875, 1295, 1710, 2172]}

# hoja: (nombres en orden de lectura, escala, umbral de alfa, celda de detección, unión)
HOJAS = {
    'frailejones': (['frailejon1', 'frailejon2', 'frailejon3', 'frailejonDesnudo'], 1, 40, 4, 3),
    'objetos':     (['moto', 'fogata', 'jarro'], 1, 40, 4, 3),
    'pajonal':     (['pajonal2', 'pajonal3', 'pajonal6', 'pajonal1', 'pajonal4', 'pajonal5'], 1, 40, 4, 3),
    'personaje':   (['pie', 'agachado', 'sentado'], 1, 40, 4, 3),
    # posturas completas: misma escala que personaje.png
    'personaje-posturas-1': (['dormir', 'soplar', 'reparar', 'tiritar'], 1, 40, 4, 3),
    'personaje-posturas-2': (['escribir', 'cojear', 'visera', 'tendido'], 1, 40, 4, 3),
    # figura completa para animar por deformación (herramientas/esqueleto.py)
    # (las capas de las figuras animadas, generadas por herramientas/esqueleto.py, se agregan solas abajo)
    # caminata por cuadros: cada cuadro se centra en el torso (ver CENTRAR_TORSO)
    'personaje-camina':         (['caminaP1','caminaP2','caminaP3','caminaP4','caminaP5','caminaP6'], 1, 80, 4, 3),
    'personaje-camina-espalda': (['caminaE1','caminaE2','caminaE3','caminaE4','caminaE5','caminaE6'], 1, 80, 4, 3),
    # escena del fuego (las hojas vienen con resplandor: ver CON_RESPLANDOR)
    'fuego-materiales': (['pajonalSeco','pajonalHumedo','hojasFrailejon','astillas','leño1','leño2','leño3',
                          'piedra1','piedra2','piedra3','piedra4','cajaFosforos','fosforo','papel'], .6, 120, 2, 1),
    'fuego-estados':    (['fogataTipi','fogataMedia','fogataBrasas','fogataCeniza'], .6, 80, 2, 1),
    # manos en primer plano para las escenas táctiles
    'manos': (['manoFosforo', 'manosAgua', 'manoPalma', 'manoCongelada', 'manoNavaja'], .7, 80, 2, 1),
    # el hilo de los mineros: el campamento y los hombres del patrón
    'motos-patron': (['moto-patron-1', 'moto-patron-2'], .5, 40, 4, 3),
    'campamento-objetos': (['motobomba', 'canaleta', 'batea', 'carpa', 'olla', 'radio', 'botella',
                            'cuchara-amalgama', 'bolsitas', 'costales', 'pala'], .5, 40, 4, 1),
    'patron-calla': (['calla-brazos', 'calla-moto', 'calla-navaja', 'calla-bloquea', 'calla-costal', 'calla-espalda'], .6, 40, 4, 3),
    'patron-habla': (['habla-pie', 'habla-batea', 'habla-senala', 'habla-cigarrillo', 'habla-celular', 'habla-susurra'], .7, 40, 4, 3),
    # Matilde, la hermana de Aurora
    'matilde': (['matilde-flores', 'matilde-cartas', 'matilde-hoja', 'matilde-termo', 'matilde-rodillas', 'matilde-camina'], .7, 40, 4, 3),
    # los mineros (en el estilo del viajero)
    'ruben':   (['ruben-pala', 'ruben-batea', 'ruben-motobomba', 'ruben-fuego', 'ruben-cabeza', 'ruben-rodillas'], .7, 40, 4, 3),
    'wilson':  (['wilson-costal', 'wilson-cigarrillo', 'wilson-manos', 'wilson-paso', 'wilson-tendido', 'wilson-morral'], .7, 40, 4, 3),
    'yesenia': (['yesenia-olla', 'yesenia-sirve', 'yesenia-paquete', 'yesenia-rosario', 'yesenia-grita', 'yesenia-carpa'], .7, 40, 4, 3),
    'ruben-camina':   (['ruben-camina1','ruben-camina2','ruben-camina3','ruben-camina4','ruben-camina5','ruben-camina6'], .6, 40, 4, 3),
    'wilson-camina':  (['wilson-camina1','wilson-camina2','wilson-camina3','wilson-camina4','wilson-camina5','wilson-camina6'], .6, 40, 4, 3),
    'yesenia-camina': (['yesenia-camina1','yesenia-camina2','yesenia-camina3','yesenia-camina4','yesenia-camina5','yesenia-camina6'], .6, 40, 4, 3),
    'patron-camina': (['habla-camina1','habla-camina2','habla-camina3','habla-camina4','habla-camina5','habla-camina6',
                       'calla-camina1','calla-camina2','calla-camina3','calla-camina4','calla-camina5','calla-camina6'], 1, 40, 4, 3),
    # don Abelardo, el arriero, sus mulas y el perro criollo
    'abelardo': (['abelardo-ruana', 'abelardo-dibuja', 'abelardo-panela', 'abelardo-sombrero', 'abelardo-espalda', 'abelardo-cansado'], .7, 40, 4, 3),
    'abelardo-camina': (['abelardo-camina1','abelardo-camina2','abelardo-camina3','abelardo-camina4','abelardo-camina5','abelardo-camina6'], .6, 40, 4, 3),
    'mulas': (['mula-castana', 'mula-castana-come', 'mula-gris', 'mula-gris-echada'], .6, 40, 2, 1),
    'mula-camina': (['mula-camina1','mula-camina2','mula-camina3','mula-camina4','mula-camina5','mula-camina6'], .6, 40, 4, 3),
    'perro': (['perro-pie', 'perro-acerca', 'perro-sentado', 'perro-duerme', 'perro-come', 'perro-enfermo', 'perro-ladra', 'perro-viejo'], .6, 40, 4, 3),
    'perro-camina': (['perro-camina1','perro-camina2','perro-camina3','perro-camina4','perro-camina5','perro-camina6',
                      'perro-trota1','perro-trota2','perro-trota3','perro-trota4','perro-trota5','perro-trota6'], .6, 40, 4, 3),
    # Aurora: lo que dejó y lo que se recuerda de ella
    'aurora-objetos': (['carpa-aurora', 'cuaderno-plastico', 'lata', 'cruz', 'mochila-escarcha', 'termometro', 'cintas', 'boton'], .5, 40, 4, 3),
    'recuerdos-aurora': (['aurora-mide', 'aurora-frasco', 'aurora-escribe', 'aurora-golpea', 'aurora-perro', 'aurora-descansa'], .6, 40, 4, 3),
    # fauna: la osa andina, los perros asilvestrados y las huellas en el barro
    'oso': (['oso-anda', 'oso-pie', 'oso-come', 'oso-echada', 'oso-cria', 'oso-huye'], .6, 40, 4, 3),
    'oso-camina': (['oso-camina1','oso-camina2','oso-camina3','oso-camina4','oso-camina5','oso-camina6'], .6, 40, 4, 3),
    'jauria': (['jauria-negro', 'jauria-rayado', 'jauria-blanco', 'jauria-negro-corre', 'jauria-rayado-grune', 'jauria-blanco-come'], .6, 40, 4, 3),
    'huellas': (['huella-oso', 'huella-venado', 'huella-perro', 'huella-mula', 'huella-bota'], .5, 40, 4, 3),
}

def limpiar(pieza):
    """Quita restos semitransparentes y repinta el borde con el color del interior."""
    a = np.array(pieza).astype(np.float32)
    alfa = a[..., 3]
    alfa[alfa < 24] = 0
    opaco = alfa > 235
    # interior: opaco y a más de 2 píxeles del borde
    interior = opaco.copy()
    for _ in range(2):
        e = interior.copy()
        e[1:] &= interior[:-1]; e[:-1] &= interior[1:]; e[:, 1:] &= interior[:, :-1]; e[:, :-1] &= interior[:, 1:]
        interior = e
    color = a[..., :3].copy()
    conocido = interior.copy()
    # propaga el color del interior hacia afuera, 4 pasos
    for _ in range(4):
        suma = np.zeros_like(color); n = np.zeros(alfa.shape, np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            c = np.roll(color, (dy, dx), (0, 1)); k = np.roll(conocido, (dy, dx), (0, 1))
            suma += c * k[..., None]; n += k
        nuevo = (~conocido) & (n > 0)
        color[nuevo] = suma[nuevo] / n[nuevo][:, None]
        conocido |= nuevo
    # el borde y también los píxeles transparentes cercanos: al filtrar la textura,
    # su color se mezcla con el contorno, así que deben tener el color de la pieza
    borde = ~interior & conocido
    a[..., :3][borde] = color[borde]
    a[..., 3] = alfa
    a[..., :3][(alfa == 0) & ~conocido] = 0             # lo invisible y lejano, sin color
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')

def sin_motas(pieza, umbral):
    """Borra trocitos sueltos que quedaron dentro del recorte (motas del generador)."""
    m = mascara(pieza, umbral)
    cajas = componentes(m, escala=2, unir=1, area_min=1)
    if len(cajas) < 2: return pieza
    grande = max(c[2] * c[3] for c in cajas)
    a = np.array(pieza)
    for x, y, w, h in cajas:
        if w * h < grande * .02: a[y:y+h, x:x+w, 3] = 0
    return Image.fromarray(a, 'RGBA')

def capas_generadas():
    """Capas que escribe herramientas/esqueleto.py: se recortan enteras, igual que su malla."""
    piezas = []
    carpeta = os.path.join(RAIZ, 'arte', 'sprites', 'generado')
    if not os.path.isdir(carpeta): return piezas
    for arch in sorted(os.listdir(carpeta)):
        if not arch.endswith('.png'): continue
        im = Image.open(os.path.join(carpeta, arch)).convert('RGBA')
        p = im.crop(im.getchannel('A').point(lambda v: 255 if v > 80 else 0).getbbox())
        p = p.resize((round(p.width * ESCALA_FIGURAS), round(p.height * ESCALA_FIGURAS)), Image.LANCZOS)
        piezas.append((arch[:-4].replace('-', '_'), limpiar(p)))
    return piezas

def sin_resplandor(p, borde=2):
    """Conserva el objeto y un borde fino de antialias; borra el halo semitransparente que lo rodea."""
    a = np.array(p)
    nucleo = a[..., 3] > 200
    cerca = nucleo.copy()
    for _ in range(borde):
        e = cerca.copy(); e[1:] |= cerca[:-1]; e[:-1] |= cerca[1:]; e[:, 1:] |= cerca[:, :-1]; e[:, :-1] |= cerca[:, 1:]; cerca = e
    a[..., 3] = np.where(cerca, a[..., 3], 0)
    return Image.fromarray(a, 'RGBA')

def solo_mayor(p, umbral):
    """Deja solo la pieza conectada más grande del recorte (los vecinos que se colaron, fuera)."""
    a = np.array(p); m = a[..., 3] > umbral
    h, w = m.shape; etiqueta = np.zeros((h, w), np.int32); tamaños = [0]; n = 0
    for y0, x0 in zip(*np.nonzero(m)):
        if etiqueta[y0, x0]: continue
        n += 1; pila = [(y0, x0)]; etiqueta[y0, x0] = n; cuenta = 0
        while pila:
            y, x = pila.pop(); cuenta += 1
            for yy, xx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not etiqueta[yy, xx]:
                    etiqueta[yy, xx] = n; pila.append((yy, xx))
        tamaños.append(cuenta)
    if n < 2: return p
    mayor = int(np.argmax(tamaños))
    # conserva la pieza mayor y su borde suave (antialias a 2 px)
    dentro = etiqueta == mayor
    for _ in range(2):
        e = dentro.copy(); e[1:] |= dentro[:-1]; e[:-1] |= dentro[1:]; e[:, 1:] |= dentro[:, :-1]; e[:, :-1] |= dentro[:, 1:]
        dentro = e & ((etiqueta == 0) | (etiqueta == mayor))
    a[..., 3] = np.where(dentro, a[..., 3], 0)
    p = Image.fromarray(a, 'RGBA')
    return p.crop(p.getchannel('A').point(lambda v: 255 if v > umbral else 0).getbbox())

def centrar_torso(p, umbral):
    """Agrega margen transparente para que el torso (mitad superior) quede en el centro del recorte."""
    al = np.array(p.getchannel('A')) > umbral
    cx = np.nonzero(al[:int(p.height * .55)])[1].mean()
    izq, der = cx, p.width - cx
    ancho = int(2 * max(izq, der)) + 2
    c = Image.new('RGBA', (ancho, p.height), (0, 0, 0, 0)); c.paste(p, (int(ancho / 2 - cx), 0))
    return c

# páginas del atlas: cada una es una imagen aparte que el motor carga cuando una escena la pide.
# La base (viajero, paisaje, fuego, manos, mallas) se carga al inicio; las demás, solo si hacen falta.
PAGINAS = ['base', 'mineros', 'aurora', 'fauna']
PAGINA_DE = {
    'mineros': ['motos-patron', 'campamento-objetos', 'patron-calla', 'patron-habla', 'patron-camina',
                'ruben', 'wilson', 'yesenia', 'ruben-camina', 'wilson-camina', 'yesenia-camina'],
    'aurora':  ['matilde', 'abelardo', 'abelardo-camina', 'mulas', 'mula-camina', 'perro', 'perro-camina',
                'aurora-objetos', 'recuerdos-aurora'],
    'fauna':   ['oso', 'oso-camina', 'jauria', 'huellas'],
}
def pagina(hoja):
    for pg, hojas in PAGINA_DE.items():
        if hoja in hojas: return PAGINAS.index(pg)
    return 0
CALIDAD_WEBP = 90

def recortar_hojas():
    piezas = [(n, im, 0) for n, im in capas_generadas()]
    for hoja, (nombres, escala, umbral, celda, unir) in HOJAS.items():
        ruta = os.path.join(RAIZ, 'arte', 'sprites', hoja + '.png')
        im = Image.open(ruta).convert('RGBA')
        if hoja in CORTES:
            xs = CORTES[hoja]; cajas = [(xs[i], 0, xs[i + 1] - xs[i], im.height) for i in range(len(xs) - 1)]
        elif hoja in REJILLA:
            nc, nf = REJILLA[hoja]; cw, cf = im.width / nc, im.height / nf
            cajas = [(round(c * cw), round(f * cf), round(cw), round(cf)) for f in range(nf) for c in range(nc)]
        else:
            cajas = orden_lectura(componentes(mascara(im, umbral), escala=celda, unir=unir))
        if len(cajas) != len(nombres):
            sys.exit(f'{hoja}.png: se esperaban {len(nombres)} piezas y hay {len(cajas)}. Revisa HOJAS en herramientas/atlas.py.')
        for nombre, (x, y, w, h) in zip(nombres, cajas):
            p = sin_motas(im.crop((x, y, x + w, y + h)), umbral)
            p = p.crop(p.getchannel('A').point(lambda v: 255 if v > umbral else 0).getbbox())   # recortar de nuevo sin las motas
            if hoja in CON_RESPLANDOR: p = solo_mayor(sin_resplandor(p), umbral)
            elif hoja in REJILLA or nombre in SOLO_MAYOR: p = solo_mayor(p, umbral)
            if hoja in CENTRAR_TORSO: p = centrar_torso(p, umbral)
            if escala != 1: p = p.resize((max(1, round(p.width * escala)), max(1, round(p.height * escala))), Image.LANCZOS)
            piezas.append((nombre, limpiar(p), pagina(hoja)))
    return piezas

def empaquetar(piezas):
    """Estantes: de la más alta a la más baja, llenando filas de ANCHO píxeles."""
    orden = sorted(piezas, key=lambda p: -p[1].height)
    x = y = alto_fila = 0; lugares = {}
    for nombre, im in orden:
        w, h = im.width + 2 * MARGEN, im.height + 2 * MARGEN
        if x + w > ANCHO: x = 0; y += alto_fila; alto_fila = 0
        lugares[nombre] = (x, y, w, h); x += w; alto_fila = max(alto_fila, h)
    alto = y + alto_fila
    alto += (-alto) % 4                                  # WebGL2 no exige potencia de dos
    atlas = Image.new('RGBA', (ANCHO, alto), (0, 0, 0, 0))
    for nombre, im in piezas:
        x, y, w, h = lugares[nombre]
        atlas.paste(im, (x + MARGEN, y + MARGEN))
    return atlas, lugares

def archivo(i):
    return 'atlas.webp' if i == 0 else f'atlas-{PAGINAS[i]}.webp'

def main():
    piezas = recortar_hojas()
    tams, lineas = [], []
    viejo = os.path.join(RAIZ, 'arte', 'atlas.png')
    if os.path.exists(viejo): os.remove(viejo)               # el atlas de una sola página quedó atrás
    for i in range(len(PAGINAS)):
        suyas = [(n, im) for n, im, pg in piezas if pg == i]
        atlas, lugares = empaquetar(suyas)
        # WebP con pérdida leve: una sexta parte del PNG; el alfa casi sin pérdida para no ensuciar los bordes
        atlas.save(os.path.join(RAIZ, 'arte', archivo(i)), 'WEBP', quality=CALIDAD_WEBP, alpha_quality=95, method=6)
        tams.append(f'[{atlas.width},{atlas.height}]')
        lineas += [f"  '{n}':[{x},{y},{w},{h},{i}]" for n, (x, y, w, h) in lugares.items()]
        kb = os.path.getsize(os.path.join(RAIZ, 'arte', archivo(i))) // 1024
        print(f'{archivo(i)}: {atlas.width}×{atlas.height}, {len(lugares)} piezas, {kb} KB')
    with open(os.path.join(RAIZ, 'js', 'atlas.js'), 'w') as f:
        f.write('/* Generado por herramientas/atlas.py a partir de arte/sprites/*.png.\n'
                '   Cada pieza: [x, y, ancho, alto, página] en píxeles de su página (ATLAS_PAGINAS). */\n')
        f.write('const ATLAS_PAGINAS = [' + ', '.join(f"'{archivo(i)}'" for i in range(len(PAGINAS))) + '];\n')
        f.write('const ATLAS_TAMS = [' + ', '.join(tams) + '];\n')
        f.write('const ATLAS_TAM = ATLAS_TAMS[0];   // la página base (mallas y escenas táctiles)\n')
        f.write('const ATLAS = {\n' + ',\n'.join(lineas) + '\n};\n')

if __name__ == '__main__':
    main()
