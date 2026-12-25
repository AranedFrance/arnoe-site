"""Prépare les images de la page variations.html à partir du dossier Gamme/Variations du Drive.

Usage : python outils/variations.py   (demande Pillow et numpy), puis python outils/construire.py
Un dossier = une ligne, décrite dans "variations" de montres.json. Le vrai logo est reposé sur chaque cadran.
Le repérage du logo suppose un cadran clair et le cadrage des photos actuelles : vérifier le résultat à l'œil.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

RACINE = Path(__file__).resolve().parent.parent
SOURCE = Path("G:/Drive partagés/Arnoe Watches/Gamme/Variations")
SORTIE = RACINE / "assets" / "variations"
L = Image.open(RACINE / "assets/design-pack/logos/png/logo-horizontal-couleur.png").convert("RGBA")
L = L.crop(L.getchannel("A").getbbox())
_r = np.where(np.asarray(L)[:, :int(L.width * .12), 3].max(1) > 128)[0]
HAUT, BAS = _r[0], _r[-1]  # hauteur de la lettre « a » dans le logo


def poser_logo(im, zone):
    P = np.asarray(im).astype(float).copy()
    x, y, x2, y2 = zone
    m = P[y:y2, x:x2].min(2) < 150
    cols = np.where(m.any(0))[0]
    x0, x1 = x + cols[0], x + cols[-1] + 1
    l = np.where(m[:, cols[0]:cols[0] + int((x1 - x0) * .17)].any(1))[0]
    y0, y1 = y + l[0], y + l[-1] + 1
    h = y1 - y0
    X0, Y0, X1, Y1 = round(x0 - h * .35), round(y0 - h * .6), round(x1 + h * .35), round(y1 + h * .3)
    H, W = Y1 - Y0, X1 - X0
    # efface l'ancien logo en prolongeant le fond du cadran
    t, b = P[Y0-3:Y0, X0:X1].mean(0), P[Y1:Y1+3, X0:X1].mean(0)
    g, d = P[Y0:Y1, X0-3:X0].mean(1), P[Y0:Y1, X1:X1+3].mean(1)
    v, u = np.linspace(0, 1, H)[:, None, None], np.linspace(0, 1, W)[None, :, None]
    fond = (1-v)*t[None] + v*b[None] + (1-u)*g[:, None] + u*d[:, None] - ((1-u)*(1-v)*t[0] + u*(1-v)*t[-1] + (1-u)*v*b[0] + u*v*b[-1])
    fond += np.random.default_rng(1).normal(0, .8, (H, W, 1))
    # pose le logo à la même place et à la même taille
    ex, ey = L.width / (x1 - x0), (BAS - HAUT) / h
    z = 6
    n = np.asarray(L).astype(float)
    n[:, :, :3] *= n[:, :, 3:] / 255
    a = np.stack([np.asarray(Image.fromarray(n[:, :, i].astype("uint8")).transform(
        (W*z, H*z), Image.AFFINE, (ex/z, 0, (X0-x0)*ex, 0, ey/z, HAUT + (Y0-y0)*ey), Image.BICUBIC).resize((W, H), Image.BOX)).astype(float)
        for i in range(4)], 2)
    P[Y0:Y1, X0:X1] = fond * (1 - .94*a[:, :, 3:]/255) + .94*a[:, :, :3]
    return Image.fromarray(P.clip(0, 255).astype("uint8"))


if __name__ == "__main__":
    SORTIE.mkdir(exist_ok=True)
    for serie in json.loads((RACINE / "outils/montres.json").read_text(encoding="utf-8"))["variations"]:
        for ref in serie["refs"]:
            im = Image.open(next((SOURCE / serie["dossier"]).glob(ref + "-0*.jp*g"))).convert("RGB")
            carre = im.width == im.height  # les photos de la phase de lune sont carrées
            zone, (cx, cy), k = ((940, 765, 1110, 835), (1034, 925), .912) if carre else ((775, 895, 975, 975), (885, 1075), 1)
            im = poser_logo(im, zone)
            w, h = 520 * k, 650 * k
            im = im.crop((round(cx-w), round(cy-h), round(cx+w), round(cy+h)))
            for largeur, suffixe in ((900, ""), (400, "-400")):
                im.resize((largeur, largeur * 5 // 4), Image.LANCZOS).save(SORTIE / f"{ref.lower()}{suffixe}.webp", quality=86, method=5)
            print(serie["dossier"], ref)
