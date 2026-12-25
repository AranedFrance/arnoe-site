"""Construit le catalogue arnoe à partir de montres.json.

Usage : python outils/construire.py
Une caractéristique à null dans montres.json n'est pas affichée ; dès qu'elle est remplie,
elle apparaît sur la page de la montre et dans le comparatif.
"""
import json, re
from html import escape
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
D = json.loads((RACINE / "outils" / "montres.json").read_text(encoding="utf-8"))
M, MAIL = D["montres"], D["contact"]
VUES = [(0, "Face"), (60, "Vue à 60°"), (120, "Vue à 120°"), (180, "Dos"), (240, "Vue à 240°"), (300, "Vue à 300°")]
# Ce que montrent les photos, commun à toutes les montres
COMMUN = [("Cadran", "Blanc, chiffres et index bleus"), ("Aiguilles", "Bleues"),
          ("Boîtier", "Rond, finition polie, couronne cannelée"), ("Bracelet", "Noir, motif façon crocodile"),
          ("Fermoir", "Boucle déployante")]
INDIC = [("seconde", "Seconde"), ("jour", "Jour"), ("date", "Date"), ("autre", "Autre indication"), ("mouvement", "Mouvement"), ("pile", "Pile"), ("precision", "Précision")]
TECH = [("diametre", "Diamètre"), ("epaisseur", "Épaisseur"), ("matiere_boitier", "Matière du boîtier"), ("verre", "Verre"),
        ("etancheite", "Étanchéité"), ("matiere_bracelet", "Matière du bracelet"), ("garantie", "Garantie")]


def typo(h):
    """Apostrophes et espaces insécables, hors balises."""
    out = []
    for p in re.split(r"(<[^>]+>)", h):
        if not p.startswith("<"):
            p = re.sub(r"(?<=\w)'(?=\w)", "’", p)
            p = re.sub(r" (?=[:?!;%€»])", "\u00a0", p).replace("« ", "«\u00a0")
        out.append(p)
    return "".join(out)


def prix(m):
    return escape(m["prix"]) if m["prix"] else "Prix à venir"


def page(titre, desc, corps, base="", script="", annexe=False):
    a = "" if base == "" else base
    accueil = a + "index.html"
    ancre = accueil if base or annexe else ""
    nav = "".join(f'<a href="{ancre}#{i}">{t}</a>' for i, t in
                  [("gamme", "La gamme"), ("comparer", "Comparer"), ("savoie", "La Savoie")])
    nav += f'<a href="{a}variations.html"{" aria-current=page" if annexe else ""}>Les couleurs</a>'
    liens = "".join(f'<li><a href="{a}montres/{m["ref"].lower()}.html">{m["ref"]}</a></li>' for m in M)
    h = f"""<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="header">
  <div class="wrap">
    <a class="brand" href="{accueil}" aria-label="arnoe, accueil"><img src="{a}assets/img/logo-savoie-couleur.svg" alt="arnoe, assemblé en Savoie" width="170" height="47"></a>
    <button class="burger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
    <nav class="nav" id="nav" aria-label="Navigation principale">{nav}<a class="btn btn-primary" href="{ancre}#contact">Nous écrire</a></nav>
  </div>
</header>
<main id="contenu">
{corps}
</main>
<footer class="footer">
  <div class="wrap">
    <div class="top">
      <div class="brand"><img src="{a}assets/img/logo-savoie-negatif.svg" alt="arnoe, assemblé en Savoie" width="195" height="54"><p>Huit montres à quartz au cadran blanc, marquées de la croix de Savoie.</p></div>
      <div><h2 class="ft">Les montres</h2><ul>{liens}</ul></div>
      <div><h2 class="ft">Contact</h2><ul><li><a href="mailto:{MAIL}">{MAIL}</a></li></ul></div>
    </div>
    <div class="trait" aria-hidden="true"></div>
    <div class="bottom"><span>© <span id="year">2026</span> arnoe</span><span>Visuels de présentation, non contractuels.</span></div>
  </div>
</footer>
<script src="{a}assets/js/main.js?v=10"></script>
<script src="{a}assets/js/cadran.js?v=10"></script>
{script}</body>
</html>
"""
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(titre)}</title>
<meta name="description" content="{escape(desc)}">
<meta name="theme-color" content="#12315F">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="{a}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{a}assets/css/tokens.css?v=10">
<link rel="stylesheet" href="{a}assets/css/style.css?v=10">
<link rel="stylesheet" href="{a}assets/css/catalogue.css?v=10">
</head>
""" + typo(h)


def carte(m, a="", niveau="h3"):
    k = m["ref"].lower()
    return f"""<article class="carte reveal">
  <a href="{a}montres/{k}.html">
    <span class="photo"><img src="{a}assets/montres/{k}-carte-000.webp" alt="Montre arnoe {m['ref']}, vue de face" width="900" height="1047" loading="lazy"><img class="alt" src="{a}assets/montres/{k}-carte-060.webp" alt="" width="900" height="1047" loading="lazy"></span>
    <{niveau}>{m['nom']}</{niveau}>
    <span class="ref">{m['ref']}</span>
    <span class="res">{m['resume']}</span>
    <span class="bas"><span>{prix(m)}</span><span class="lien">Voir la montre</span></span>
  </a>
</article>"""


def accueil():
    cols = [("seconde", "Seconde"), ("jour", "Jour"), ("date", "Date"), ("autre", "Autre indication"), ("mouvement", "Mouvement")]
    cols += [c for c in [("etancheite", "Étanchéité"), ("prix", "Prix")] if any(m[c[0]] for m in M)]
    tetes = "".join(f'<th scope="col">{t}</th>' for _, t in cols)
    corps_t = "".join(f"""<tr><th scope="row"><a href="montres/{m['ref'].lower()}.html"><img src="assets/montres/{m['ref'].lower()}-cadran.webp" alt="" width="374" height="374" loading="lazy"><span><b>{m['nom']}</b><small>{m['ref']}</small></span></a></th>""" + "".join(f"<td>{escape(m[c]) if m[c] else '<span class=non>Non</span>'}</td>" for c, _ in cols) + "</tr>" for m in M)
    essai = "".join(f'<button type="button" value="{m["ref"]}" data-dit="{escape(m["resume"])}" aria-pressed="{"true" if i == 4 else "false"}">{m["nom"]}</button>' for i, m in enumerate(M))
    commun = "".join(f"<li><b>{t}</b>{v}</li>" for t, v in COMMUN)
    return page("arnoe : montres au cadran blanc", "Le catalogue arnoe : huit montres à quartz au cadran blanc et aux aiguilles bleues, marquées de la croix de Savoie.", f"""<section class="ouverture">
  <div class="t">
    <h1>Huit montres, un même cadran blanc.</h1>
    <p class="intro">Essayez-les : ce cadran est à l'heure, choisissez ce qu'il vous dit.</p>
    <div class="essai" data-essai role="group" aria-label="Choisir une montre">{essai}</div>
    <p class="dit" data-essai-texte aria-live="polite">{M[4]['resume']}</p>
    <a class="btn btn-clair" data-essai-lien href="montres/{M[4]['ref'].lower()}.html">Voir cette montre</a>
  </div>
  <div class="v" role="img" aria-label="Cadran arnoe illustré, à l'heure de votre appareil"><div class="vivant" data-cadran="{M[4]['ref']}"><img src="assets/montres/accueil.webp" alt="" width="1200" height="1700"></div></div>
</section>

<section class="bloc" id="gamme">
  <div class="wrap">
    <div class="tete reveal"><h2>La gamme</h2></div>
    <div class="cartes">
{chr(10).join(carte(m) for m in M)}
    </div>
  </div>
</section>

<section class="bloc clair" id="comparer">
  <div class="wrap">
    <div class="tete reveal"><h2>Ce qui les distingue</h2><p>Même cadran blanc, même bracelet. Les indications et le mouvement changent. Sept modèles partagent un boîtier en acier de 40,5 mm ; celui du second fuseau horaire est encore à l'étude.</p></div>
    <div class="tableau reveal" tabindex="0" role="region" aria-label="Comparatif des huit montres">
      <table><thead><tr><th scope="col">Montre</th>{tetes}</tr></thead><tbody>{corps_t}</tbody></table>
    </div>
    <div class="panneau reveal"><h3>Ce qu'elles partagent</h3><ul class="commun">{commun}</ul></div>
  </div>
</section>

<section class="savoie" id="savoie">
  <div class="t reveal"><h2>La croix de Savoie, à la place du « o »</h2><p>Une croix blanche sur fond rouge : le drapeau de la Savoie occupe une lettre du nom. C'est la seule touche de rouge sur le cadran.</p></div>
  <div class="drapeau" role="img" aria-label="Le drapeau de la Savoie"></div>
</section>

<section class="bloc ecrire" id="contact">
  <div class="wrap reveal">
    <h2>Une question sur une montre ?</h2>
    <p>Disponibilité, prix, taille au poignet : écrivez-nous en précisant la référence.</p>
    <a class="btn btn-clair" href="mailto:{MAIL}?subject=Question%20sur%20une%20montre%20arnoe">Écrire à arnoe</a>
  </div>
</section>""")


def fiche(m):
    k = m["ref"].lower()
    a = "../"
    l, h = m["image"]
    hd = l == 1400  # seules ces photos existent aussi en 800 px, au format paysage
    petit = "-800" if hd else ""
    srcset = lambda g: f'srcset="{a}assets/montres/{k}-{g:03d}-800.webp 800w, {a}assets/montres/{k}-{g:03d}.webp 1400w" sizes="(max-width:900px) 100vw, 660px" ' if hd else ""
    photos = "".join(f'<img{" class=on" if i == 0 else ""} src="{a}assets/montres/{k}-{g:03d}.webp" {srcset(g)}alt="Montre arnoe {m["ref"]} : {t.lower()}" width="{l}" height="{h}" draggable="false"{"" if i == 0 else " loading=lazy"}>' for i, (g, t) in enumerate(VUES))
    pouces = "".join(f'<button type="button" aria-label="{t}" aria-pressed="{"true" if i == 0 else "false"}"><img src="{a}assets/montres/{k}-{g:03d}{petit}.webp" alt="" width="{l}" height="{h}" loading="lazy"></button>' for i, (g, t) in enumerate(VUES))
    note_image = f'<p class="aide">{m["note_image"]}</p>' if m["note_image"] else ""
    details = f"""<section class="bloc clair">
  <div class="wrap">
    <h2 class="reveal">De plus près</h2>
    <div class="details">
      <figure class="reveal"><img src="{a}assets/montres/{k}-cadran.webp" alt="Cadran de la montre {m['ref']}" width="800" height="800" loading="lazy"><figcaption>Le cadran, ses chiffres et ses aiguilles bleus</figcaption></figure>
      <figure class="reveal"><img src="{a}assets/montres/{k}-fermoir.webp" alt="Boucle déployante de la montre {m['ref']}" width="800" height="800" loading="lazy"><figcaption>La couronne et la boucle déployante</figcaption></figure>
    </div>
  </div>
</section>
""" if hd else ""
    specs = [(t, m[c]) for c, t in INDIC if m[c]] + COMMUN + [(t, m[c]) for c, t in TECH if m[c]]
    dl = "".join(f"<div><dt>{t}</dt><dd>{escape(v)}</dd></div>" for t, v in specs)
    if m["diametre"]:
        descriptif = f"<p>Son cadran, dessiné par arnoe, porte la croix de Savoie à la place du « o ». Le boîtier rond en acier inoxydable poli mesure {m['diametre']} de diamètre et {m['epaisseur']} d'épaisseur, sous un verre minéral trempé. Le bracelet en cuir véritable, façon crocodile, se ferme par une boucle déployante.</p>"
        manque = '<p class="note">Caractéristiques prévues, à confirmer sur le prototype. L’étanchéité et la garantie seront précisées ensuite.</p>'
    else:
        descriptif = "<p>Son cadran, dessiné par arnoe, porte la croix de Savoie à la place du « o ».</p>"
        manque = '<p class="note">Le boîtier de ce modèle est encore à l’étude : ses dimensions, ses matières et son étanchéité seront précisées ensuite.</p>'
    autres = "\n".join(carte(M[(M.index(m) + n) % len(M)], a) for n in (1, 2, 3))
    return page(f'{m["ref"]}, {m["nom"].lower()} : montre arnoe', f'Montre arnoe {m["ref"]}. {m["resume"]}', f"""<section class="fiche">
  <div class="wrap">
    <nav class="fil" aria-label="Fil d'Ariane"><a href="{a}index.html#gamme">La gamme</a><span aria-hidden="true">/</span><span aria-current="page">{m['ref']}</span></nav>
    <div class="cols">
      <div class="tour{"" if hd else " portrait"}" style="--l:{l};--h:{h}" data-tour>
        <div class="scene">{photos}
          <button type="button" class="fl g" aria-label="Vue précédente">‹</button><button type="button" class="fl d" aria-label="Vue suivante">›</button>
        </div>
        <div class="pouces">{pouces}</div>
        <p class="aide">Faites glisser la photo pour tourner autour de la montre.</p>{note_image}
      </div>
      <div class="infos">
        <h1>{m['nom']}</h1>
        <p class="ref">Référence {m['ref']}</p>
        <div class="texte"><p>{m['texte']}</p>{descriptif}</div>
        <p class="prix">{prix(m)}</p>
        <a class="btn btn-clair" href="mailto:{MAIL}?subject=Montre%20arnoe%20{m['ref']}">Demander des informations</a>
      </div>
    </div>
  </div>
</section>
<section class="bloc carac">
  <div class="wrap">
    <div class="vue" role="img" aria-label="Cadran illustré de la montre {m['ref']}, à l'heure de votre appareil"><div class="vivant" data-cadran="{m['ref']}" data-base="{a}"></div></div>
    <div class="infos">
      <h2>Caractéristiques</h2>
      <p class="legende">Cadran illustré, à l'heure de votre appareil.{" Le compteur GMT indique l'heure de New York." if m["ref"].startswith("QGMT") else ""}</p>
      <dl>{dl}</dl>
      {manque}
    </div>
  </div>
</section>
{details}<section class="bloc">
  <div class="wrap">
    <h2 class="reveal">Autres montres de la gamme</h2>
    <div class="cartes trois">
{autres}
    </div>
  </div>
</section>""", a, f'<script src="{a}assets/js/tour.js?v=10"></script>\n')


def variations():
    """Une ligne par dossier du Drive ; les montres sont dans l'ordre de la gamme, donc alignées d'une ligne à l'autre."""
    lignes = ""
    for n, v in enumerate(D["variations"]):
        photos = "".join(f'''<li><a href="assets/variations/{r.lower()}.webp" data-modele="{i}" data-serie="{v['titre']}"><img src="assets/variations/{r.lower()}-400.webp" alt="{m['nom']}, {v['titre'].lower()}" width="400" height="500"{" loading=lazy" if n else ""}><b>{m['nom']}</b><small>{r}</small></a></li>''' for i, (r, m) in enumerate(zip(v["refs"], M, strict=True)))
        lignes += f"""<section class="serie" aria-labelledby="serie-{n}">
  <div class="titre"><h2 id="serie-{n}">{v['titre']}</h2><p>{v['texte']}</p></div>
  <ul class="ligne" tabindex="0" aria-labelledby="serie-{n}">{photos}</ul>
</section>
"""
    return page("Les couleurs de cadran : montres arnoe", "Les variations de couleur du cadran arnoe, sur les huit montres de la gamme.", f"""<section class="entete"><h1>Les couleurs de cadran</h1><p>Une ligne par couleur, les huit montres dans le même ordre. Touchez une montre pour comparer ses couleurs en grand.</p></section>
{lignes}<dialog class="compare" aria-labelledby="compare-titre"><div class="haut"><h2 id="compare-titre"></h2><button type="button" class="btn btn-primary" data-fermer>Fermer</button></div><div class="grandes"></div></dialog>""", "", '<script src="assets/js/variations.js?v=10"></script>\n', annexe=True)


def ecrire(chemin, contenu):
    f = RACINE / chemin
    f.parent.mkdir(exist_ok=True)
    f.write_text(contenu, encoding="utf-8", newline="\n")
    print(chemin)


ecrire("index.html", accueil())
ecrire("variations.html", variations())
for m in M:
    ecrire(f"montres/{m['ref'].lower()}.html", fiche(m))
