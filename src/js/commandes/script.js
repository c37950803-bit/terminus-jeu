/*
 * Exécution d'un programme du disque : ./nom ou ~/nom.
 * Un script a besoin de x pour être lancé et de r pour être lu.
 */
var Script = (function () {
    function lancer(nom, fs) {
        var r = fs.marche(nom);
        if (!r.noeud) return { erreur: nom + " : fichier introuvable" };
        if (r.noeud.dossier) return { erreur: nom + " : c'est un dossier" };
        if (!fs.peut(nom, "x")) return { erreur: nom + " : permission refusée (il faut le droit x)" };
        if (!fs.peut(nom, "r")) return { erreur: nom + " : permission refusée (il faut aussi le droit r)" };
        return { sortie: String(r.noeud.contenu).split("\n") };
    }

    return { lancer: lancer };
})();
