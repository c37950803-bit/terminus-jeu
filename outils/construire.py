"""Assemble les sources de src/ en index.html et docs/correction.html.

Usage : python outils/construire.py
Aucun module ES : les fichiers sont concatenes dans l'ordre du gabarit.
"""

import os
import sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RACINE, "src")
SORTIE = os.path.join(RACINE, "index.html")
GABARIT_CORRECTION = os.path.join(SRC, "gabarit-correction.html")
SORTIE_CORRECTION = os.path.join(RACINE, "docs", "correction.html")


def lire(chemin):
    with open(chemin, encoding="utf-8") as f:
        return f.read().rstrip("\n")


def assembler(chemin_gabarit):
    gabarit = lire(chemin_gabarit)
    lignes = []
    manquants = []
    for ligne in gabarit.split("\n"):
        nue = ligne.strip()
        if nue.startswith("<!-- @@CSS:") and nue.endswith("@@ -->"):
            nom = nue[len("<!-- @@CSS:") : -len("@@ -->")].strip()
            chemin = os.path.join(SRC, nom)
            if not os.path.exists(chemin):
                manquants.append(nom)
                continue
            lignes.append("<style>")
            lignes.append(lire(chemin))
            lignes.append("</style>")
        elif nue.startswith("<!-- @@JS:") and nue.endswith("@@ -->"):
            nom = nue[len("<!-- @@JS:") : -len("@@ -->")].strip()
            chemin = os.path.join(SRC, nom)
            if not os.path.exists(chemin):
                manquants.append(nom)
                continue
            lignes.append("<script>")
            lignes.append(lire(chemin))
            lignes.append("</script>")
        else:
            lignes.append(ligne)
    if manquants:
        raise SystemExit("Fichiers absents : " + ", ".join(manquants))
    return "\n".join(lignes) + "\n"


def ecrire(chemin, contenu):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    with open(chemin, "w", encoding="utf-8", newline="\n") as f:
        f.write(contenu)
    print("%s : %d lignes" % (os.path.relpath(chemin, RACINE), contenu.count("\n")))


def main():
    ecrire(SORTIE, assembler(os.path.join(SRC, "gabarit.html")))
    ecrire(SORTIE_CORRECTION, assembler(GABARIT_CORRECTION))
    return 0


if __name__ == "__main__":
    sys.exit(main())
