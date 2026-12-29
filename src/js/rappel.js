/*
 * Rappel espacé : choisit au plus deux savoir-faire et les habille en incident à bord.
 * Une mission peut imposer ses rappels (mission.rappels = [competences]) ;
 * sinon on prend les savoir-faire dont le délai est écoulé.
 */
var Rappel = (function () {
    var MAX = 2;

    function dues() {
        var liste = Competences.cles().filter(function (c) {
            return Exercices.disponible(c) && EtatSuite.due(c);
        });
        liste.sort(function (a, b) {
            var ba = EtatSuite.boite(a),
                bb = EtatSuite.boite(b);
            if (ba !== bb) return ba - bb;
            return EtatSuite.vue(a) - EtatSuite.vue(b);
        });
        return liste;
    }

    function compteur(competence) {
        var c = EtatSuite.drapeau("rappels") || {};
        return c[competence] || 0;
    }

    function noter(competence) {
        var c = EtatSuite.drapeau("rappels") || {};
        c[competence] = (c[competence] || 0) + 1;
        EtatSuite.drapeau("rappels", c);
        EtatSuite.marquerVue(competence);
    }

    function preparer(mission) {
        var impose = mission.rappels;
        if (impose === false) return [];
        var liste = Array.isArray(impose) ? impose.slice(0, MAX) : dues().slice(0, MAX);
        var etapes = [];
        liste.forEach(function (c) {
            if (!Exercices.disponible(c)) return;
            var e = Exercices.pour(c, compteur(c) + 1);
            if (e) {
                e.consigne = ["Rappel, incident à bord. " + e.consigne[0]].concat(e.consigne.slice(1));
                etapes.push(e);
            }
        });
        return etapes;
    }

    return { preparer: preparer, noter: noter, dues: dues };
})();
