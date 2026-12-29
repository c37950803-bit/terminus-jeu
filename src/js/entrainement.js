/*
 * Entraînement ciblé : la mission 10 attend une boîte d'au moins 3
 * pour chaque savoir-faire. Sinon, on rejoue trois variantes par savoir-faire faible.
 */
var Entrainement = (function () {
    var PAR_SAVOIR = 3;

    function manques() {
        return Competences.cles().filter(function (c) {
            return Exercices.disponible(c) && EtatSuite.boite(c) < 3;
        });
    }

    function compteur(c) {
        var d = EtatSuite.drapeau("entrainements") || {};
        return d[c] || 0;
    }

    function preparer() {
        var faibles = manques().sort(function (a, b) {
            return EtatSuite.boite(a) - EtatSuite.boite(b);
        });
        var etapes = [];
        faibles.forEach(function (c) {
            var base = compteur(c);
            for (var i = 1; i <= PAR_SAVOIR; i++) {
                var e = Exercices.pour(c, base + i);
                if (!e) continue;
                e.entrainement = true;
                e.rappel = false;
                etapes.push(e);
            }
            var d = EtatSuite.drapeau("entrainements") || {};
            d[c] = base + PAR_SAVOIR;
            EtatSuite.drapeau("entrainements", d);
        });
        return {
            numero: 10,
            nom: "Entraînement ciblé",
            entrainement: true,
            rappels: false,
            intro: ["Bintou : « Avant la passerelle, trois exercices par geste fragile. »"],
            etapes: etapes,
        };
    }

    return { manques: manques, preparer: preparer };
})();
