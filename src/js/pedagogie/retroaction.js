/*
 * Rétroaction graduée et diagnostic des erreurs précises.
 * 1er échec : effet obtenu. 2e : question. 3e : forme à trous. 4e : solution.
 */
var Retroaction = (function () {
    function diagnostiquer(ligne, etape) {
        var l = String(ligne || "").trim();
        if (etape.tube && l.indexOf("|") === -1) return "Rien n'arrive au second maillon : il manque le tube |.";
        if (etape.numerique && /^sort\b/.test(l) && !/\s-n/.test(l) && !/-nr|-rn/.test(l))
            return "sort sans -n range comme du texte : 10 passe avant 2.";
        if (etape.inverser && /^grep\b/.test(l) && !/\s-v/.test(l))
            return "Sans -v, grep garde les lignes qui contiennent le motif, pas celles qui l'évitent.";
        if (etape.detail && /^ls\b/.test(l) && !/\s-l/.test(l) && !/^-l/.test(l.split(" ")[1] || ""))
            return "ls seul donne des noms. Pour voir les droits, il faut l'option -l.";
        if (/^chmod\s+[+-]/.test(l)) return "chmod sans u, g, o ni a ne sait pas à qui donner le droit.";
        if (/^chmod\s+\d{1,2}\s/.test(l)) return "Un mode en chiffres a trois chiffres : 600, 640, 755...";
        if (/^chmod\s+\d{4}\s/.test(l)) return "Trois chiffres suffisent ici : le quatrième concerne les droits spéciaux.";
        if (etape.pieges) {
            for (var i = 0; i < etape.pieges.length; i++) {
                if (new RegExp(etape.pieges[i].motif).test(l)) return etape.pieges[i].dit;
            }
        }
        return null;
    }

    function phrase(etape, essai, ligne, sortie) {
        if (etape.sansAide && essai < 4) return "Ce n'est pas encore ça. Ici, aucune aide : relis l'objectif.";
        if (essai === 1) {
            var d = diagnostiquer(ligne, etape);
            if (d) return d;
            if (sortie && sortie.length) return "Voilà ce que ça donne : « " + sortie[0] + " ». Ce n'est pas encore l'objectif.";
            return "Ça ne change pas l'objectif. Regarde les droits et ce que tu veux obtenir.";
        }
        if (essai === 2) return etape.question || "Quelle commande agit sur les droits, et sur quoi agit-elle ?";
        if (essai === 3) return "La forme, à trous : " + (etape.trous || etape.solution.replace(/\S+$/, "...")); 
        return "La solution : " + etape.solution + " — " + (etape.explication || "retape-la pour passer.");
    }

    function reussite(etape) {
        return etape.apres || "C'est ça. " + (etape.explication || "Tu as produit la bonne commande.");
    }

    return { diagnostiquer: diagnostiquer, phrase: phrase, reussite: reussite };
})();
