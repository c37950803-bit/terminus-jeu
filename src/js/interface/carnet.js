/*
 * Carnet : commandes apprises et progrès, sans jargon.
 * Il lit seulement l'état sauvegardé.
 */
var Carnet = (function () {
    var ETATS = { 1: "à revoir", 2: "en cours", 3: "bien", 4: "solide", 5: "acquis" };

    function texte() {
        var e = EtatSuite.etat(),
            appris = e.drapeaux.commandes || {},
            lignes = [];

        var noms = Object.keys(appris).sort();
        lignes.push("Carnet de la suite");
        lignes.push("Graine : " + Alea.courante() + " · étapes jouées : " + e.etapes_jouees);
        lignes.push("");
        lignes.push("Commandes apprises : " + (noms.length ? noms.join(", ") : "aucune pour l'instant"));
        lignes.push("");
        lignes.push("Savoir-faire :");
        var vus = Competences.cles().filter(function (c) {
            return e.vues[c] !== undefined && e.vues[c] > -999;
        });
        if (!vus.length) lignes.push("  rien de travaillé pour l'instant");
        vus.forEach(function (c) {
            lignes.push("  " + Competences.nom(c) + " : " + ETATS[EtatSuite.boite(c)]);
        });
        lignes.push("");
        lignes.push("Dernière mission ouverte : " + e.mission);
        return lignes;
    }

    return { texte: texte };
})();
