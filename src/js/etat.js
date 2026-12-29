/*
 * État de la suite : progression, drapeaux, boîtes des savoir-faire.
 * Sauvegarde dans localStorage, séparée de la sauvegarde du jeu original.
 */
var EtatSuite = (function () {
    var CLE = "terminus_suite";
    var DELAIS = { 1: 2, 2: 5, 3: 10, 4: 20 };

    var etat = {
        version: 1,
        mission: 1,
        etapes_jouees: 0,
        boites: {},
        vues: {},
        drapeaux: {},
    };

    function charger() {
        try {
            var texte = window.localStorage.getItem(CLE);
            if (texte) {
                var lu = JSON.parse(texte);
                if (lu && lu.version === 1) etat = lu;
            }
        } catch (e) {}
        return etat;
    }

    function sauver() {
        try {
            window.localStorage.setItem(CLE, JSON.stringify(etat));
        } catch (e) {}
    }

    function recommencer() {
        etat = { version: 1, mission: 1, etapes_jouees: 0, boites: {}, vues: {}, drapeaux: {} };
        sauver();
        return etat;
    }

    function boite(competence) {
        return etat.boites[competence] || 1;
    }

    function poserBoite(competence, niveau) {
        etat.boites[competence] = Math.max(1, Math.min(5, niveau));
        sauver();
    }

    function ameliorer(competence) {
        poserBoite(competence, boite(competence) + 1);
    }

    function rabaisser(competence) {
        poserBoite(competence, 1);
    }

    /* Étape jouée : compte pour les délais de rappel. */
    function noterEtape() {
        etat.etapes_jouees++;
        sauver();
        return etat.etapes_jouees;
    }

    function vue(competence) {
        return etat.vues[competence] === undefined ? -999 : etat.vues[competence];
    }

    function marquerVue(competence) {
        etat.vues[competence] = etat.etapes_jouees;
        sauver();
    }

    /* Une compétence est due si son délai est écoulé depuis sa dernière vue. */
    function due(competence) {
        var b = boite(competence);
        if (b >= 5) return false;
        return etat.etapes_jouees - vue(competence) >= DELAIS[b];
    }

    function drapeau(cle, valeur) {
        if (valeur === undefined) return etat.drapeaux[cle];
        etat.drapeaux[cle] = valeur;
        sauver();
        return valeur;
    }

    return {
        charger: charger,
        sauver: sauver,
        recommencer: recommencer,
        boite: boite,
        ameliorer: ameliorer,
        rabaisser: rabaisser,
        noterEtape: noterEtape,
        vue: vue,
        marquerVue: marquerVue,
        due: due,
        drapeau: drapeau,
        etat: function () {
            return etat;
        },
    };
})();
