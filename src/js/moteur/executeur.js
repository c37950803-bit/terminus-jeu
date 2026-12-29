/*
 * Exécuteur : joue une ligne (commandes et tubes) sur un système de fichiers.
 * Il ne touche pas au récit : il renvoie des lignes ou une erreur.
 */
var Executeur = (function () {
    function maillon(mots, fs, entree) {
        var nom = mots[0],
            args = mots.slice(1);
        if (/\.\//.test(nom) || /^~\//.test(nom)) return Script.lancer(nom, fs);
        var def = Commandes.obtenir(nom);
        if (!def) {
            var proche = Commandes.proche(nom);
            return {
                erreur:
                    nom +
                    " : commande inconnue" +
                    (proche ? " (voulais-tu écrire " + proche + " ?)" : " (essaie man ou aide)"),
            };
        }
        return def.executer(args, { fs: fs, entree: entree }) || { sortie: [] };
    }

    function lancer(ligne, fs) {
        var analyse = Analyseur.maillons(ligne);
        if (analyse.erreur) return { erreur: "analyse : " + analyse.erreur };

        var entree = null,
            session = false;
        for (var i = 0; i < analyse.liste.length; i++) {
            var r = maillon(analyse.liste[i], fs, entree);
            if (r.erreur) return r;
            if (r.sortie_session) {
                session = true;
                if (i < analyse.liste.length - 1) return { erreur: "exit ne se met pas dans un tube" };
            }
            entree = (r.sortie || []).slice();
        }
        return { sortie: entree || [], session: session };
    }

    return { lancer: lancer };
})();
