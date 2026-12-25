"""Prépare les photos officielles : détourage, recadrage, webp, photos.json.

Usage : python3 tools/photos.py <dossier des originaux>   (dépendances : pillow, numpy, scipy)
Les originaux appartiennent aux fabricants : usage personnel, ils ne sont pas versionnés.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "assets" / "photos"
G, C, P = "Photo Garmin", "Photo COROS", "Photo Polar"


def matte(im: Image.Image, disc: tuple[float, float, float] | None, loops: bool) -> Image.Image:
    """Fond blanc relié au bord -> transparent ; l'ombre devient un noir translucide."""
    a = np.asarray(im.convert("RGB")).astype(float)
    lo, lum = a.min(2), a.mean(2)
    chroma = a.max(2) - lo
    h, w = lo.shape
    lab, n = nd.label((lo > 200) & (chroma < 22))
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    ok = np.isin(lab, list(edge))
    if loops and n:
        idx = np.arange(1, n + 1)
        size, white = nd.sum(lab > 0, lab, idx), nd.maximum(lo, lab, idx)
        cen = nd.center_of_mass(lab > 0, lab, idx)
        for i, s, m, (cy, cx) in zip(idx, size, white, cen):
            inside = disc and (np.hypot(cx / w - disc[0], cy / h - disc[1]) < disc[2] or (disc is FRONT and cy < 0.65 * h))
            if s > 200 and m > 246 and not inside:
                ok |= lab == i
    # ombre de contact : gris neutres sous la montre, reliés au fond
    ys = np.where(~ok & (lo < 90))[0]
    if len(ys):
        low = np.zeros_like(ok)
        low[int(ys.max() - h * 0.035):] = True
        ok |= nd.binary_propagation(ok & low, mask=low & (chroma < 16) & (lo > 78))
    al, col = np.ones((h, w)), a.copy()
    al[ok] = 1 - lum[ok] / 255
    col[ok] = 0
    rim = nd.binary_dilation(ok, iterations=2) & ~ok & (chroma < 40)
    al[rim] = np.clip(1 - lum[rim] / 255 * 0.92, 0, 1)
    col[rim] = np.minimum(col[rim], 40)
    al[al < 0.07] = 0
    return Image.fromarray(np.dstack([col, al * 255]).astype("uint8"), "RGBA")


def trim(im: Image.Image, pad: float = 0.03) -> Image.Image:
    m = np.asarray(im)[:, :, 3] > 70
    y, x = np.where(m)
    p = int(pad * max(im.size))
    return im.crop((max(0, x.min() - p), max(0, y.min() - p), min(im.width, x.max() + p), min(im.height, y.max() + p)))


THREE, RIGHT, FRONT, NONE = (0.41, 0.49, 0.2), (0.59, 0.49, 0.2), (0.5, 0.49, 0.185), None
# (source, sortie, type, légende) ; type : t et r trois-quarts (gauche, droite), f face, p profil/dos, a déjà détouré, b détouré mais coupé au cadre, s scène, u écran d'app, c écran recadré
S = [
    ("fr255", G, [("ga-fr255-0", "t", "Vue de trois quarts"), ("ga-fr255-1", "f", "De face, cadran"), ("ga-fr255-7", "p", "Profil"),
     ("ga-fr255-6", "p", "Dos et capteurs"), ("ga-fr255-2", "r", "Interface : statut VFC"), ("ga-fr255-4", "f", "Interface : choix du sport"),
     ("m/fr255-00", "s.46", "Au poignet"), ("m/fr255-01", "s.62", "En trail"), ("m/fr255-04", "c", "Application sur téléphone : fiche d'un sentier")]),
    ("fr265", G, [("ga-fr265-0", "t", "Vue de trois quarts"), ("ga-fr265-1", "f", "Interface : en course"), ("ga-fr265-7", "p", "Profil"),
     ("ga-fr265-6", "p", "Dos et capteurs"), ("ga-fr265-2", "r", "Interface : Training Readiness"), ("ga-fr265-3", "f", "Interface : séance suggérée"),
     ("ga-fr265-5", "f", "Interface : Spotify"), ("m/fr265-00", "s.8", "En course")]),
    ("fr965", G, [("ga-fr965-0", "t", "Vue de trois quarts"), ("ga-fr965-3", "f", "Interface : cartographie"), ("ga-fr965-7", "p", "Profil"),
     ("ga-fr965-6", "p", "Dos et capteurs"), ("ga-fr965-5", "f", "Interface : Training Readiness"), ("ga-fr965-1", "f", "Interface : statut d'entraînement"),
     ("m/fr965-01", "s.4", "Détail de la lunette en titane"), ("m/fr965-02", "s.72", "En course")]),
    ("fr570", G, [("ga-fr570-0", "t", "Vue de trois quarts"), ("ga-fr570-5", "f", "Interface : en course"), ("ga-fr570-7", "p", "Profil"),
     ("ga-fr570-6", "p", "Dos et capteurs"), ("ga-fr570-2", "r", "Interface : préparation et statut"), ("ga-fr570-3", "f", "Interface : appel au poignet"),
     ("m/fr570-00", "s.66", "Au poignet, autre coloris")]),
    ("fr170", G, [("ga-fr170-0", "t", "Vue de trois quarts"), ("ga-fr170-5", "f", "Interface : aperçus"), ("ga-fr170-4", "p", "Profil"),
     ("ga-fr170-1", "f", "Interface : musique"), ("ga-fr170-3", "f", "Interface : ressenti d'effort")]),
    ("venu4", G, [("ga-venu4-0", "t", "Vue de trois quarts, coloris gris"), ("ga-venu4leather-0", "t", "Cadran à aiguilles, lot avec bracelet cuir"),
     ("ga-venu4-1", "f", "Interface : VFC nocturne"), ("ga-venu4-7", "p", "Profil acier"), ("ga-venu4-6", "p", "Dos, capteur et ECG"),
     ("ga-venu4-2", "r", "Interface : séance du jour"), ("ga-venu4-3", "f", "Interface : musique"), ("m/venu4-09", "s.44", "Au poignet"),
     ("m/venu4-03", "s.55", "En salle, autre coloris"), ("m/venu4-11", "u", "Garmin Connect et la montre")]),
    ("venu4s", G, [("ga-venu4s-0", "t", "Vue de trois quarts, coloris gris"), ("ga-venu4s-1", "f", "Interface : VFC nocturne"), ("ga-venu4s-7", "p", "Profil acier"),
     ("ga-venu4s-6", "p", "Dos, capteur et ECG"), ("ga-venu4s-2", "r", "Interface : séance du jour"), ("ga-venu4s-3", "f", "Interface : musique"),
     ("m/venu4-01", "s.5", "Lampe torche, autre coloris"), ("m/venu4-00", "s.5", "Portée en ville")]),
    ("pace4", C, [("cg-pace4-B2", "a", "Vue de trois quarts"), ("cg-pace4-B1", "a", "De face"), ("cg-pace4-B5", "b", "Profil"),
     ("cg-pace4-B3", "b", "Dos et capteurs"), ("cg-pace4-B4", "b", "Vue rasante"), ("cg-pace4-W2", "a", "Coloris blanc")]),
    ("pacepro", C, [("co-07.png", "a", "Vue de trois quarts"), ("co-08.png", "a", "De face"), ("co-09.png", "a", "Profil"),
     ("co-10.png", "a", "Dos et capteurs"), ("co-02.png", "a", "Coloris gris")]),
    ("pace4pro", C, [("cg-p4p-2", "a", "Vue de trois quarts"), ("cg-p4p-1", "a", "De face"), ("cg-p4p-4", "b", "Profil titane"),
     ("cg-p4p-3", "b", "Dos et capteurs"), ("cg-p4p-5", "b", "Vue rasante, verre saphir")]),
]
polar = SRC / "polar.json"
if polar.exists():
    S += [(w, P, [tuple(x) for x in v]) for w, v in json.loads(polar.read_text()).items()]

NAMES = {"fr255": "Forerunner 255", "fr265": "Forerunner 265", "fr965": "Forerunner 965", "fr570": "Forerunner 570", "fr170": "Forerunner 170 Music",
         "venu4": "Venu 4 45 mm", "venu4s": "Venu 4 41 mm", "pace4": "Pace 4", "pacepro": "Pace Pro", "pace4pro": "Pace 4 Pro",
         "m3": "Vantage M3", "grit": "Grit X2", "v3": "Vantage V3"}
OUT.mkdir(parents=True, exist_ok=True)
index: dict[str, list[dict]] = {}
for wid, credit, items in S:
    for i, (f, kind, cap) in enumerate(items):
        im = Image.open(SRC / f)
        if kind[0] == "s":
            fx, W, H = float(kind[1:]), im.width, im.height
            cw = min(W, int(H * 1.0))
            x = int(max(0, min(W - cw, W * fx - cw / 2)))
            im = im.convert("RGB").crop((x, 0, x + cw, H))
        elif kind == "a":
            im = trim(im.convert("RGBA"))
        elif kind == "b":
            im = im.convert("RGBA")
        elif kind == "c":
            im = im.convert("RGB").crop((178, 62, 520, 752))
        elif kind == "u":
            im = trim(matte(im, None, False))
        else:
            im = trim(matte(im, {"t": THREE, "r": RIGHT, "f": FRONT, "p": NONE}[kind], True))
        im.thumbnail((940, 940), Image.LANCZOS)
        name = f"{wid}-{i}.webp"
        im.save(OUT / name, "WEBP", quality=82, method=6, alpha_quality=88)
        index.setdefault(wid, []).append({"file": name, "alt": f"{NAMES[wid]}, {cap[0].lower() + cap[1:]}", "credit": f"{cap}. {credit}.",
                                          "k": {"s": "scene", "b": "bleed"}.get(kind[0], "cut"), "front": kind == "f" or "De face" in cap})
(OUT / "photos.json").write_text(json.dumps(index, ensure_ascii=False, indent=1))
print({k: len(v) for k, v in index.items()}, f"{sum(p.stat().st_size for p in OUT.glob('*.webp')) / 1e6:.1f} Mo")
