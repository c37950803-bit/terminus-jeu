/*
 * Analyseur de ligne : découpe en maillons séparés par des tubes.
 * Gère les guillemets simples et doubles, et l'antislash.
 */
var Analyseur = (function () {
    function mots(ligne) {
        var liste = [],
            courant = "",
            quote = null,
            vide = true;
        var texte = String(ligne || "");
        for (var i = 0; i < texte.length; i++) {
            var c = texte.charAt(i);
            if (quote) {
                if (c === quote) quote = null;
                else courant += c;
                vide = false;
            } else if (c === "'" || c === '"') {
                quote = c;
                vide = false;
            } else if (c === "\\" && i + 1 < texte.length) {
                courant += texte.charAt(++i);
                vide = false;
            } else if (/\s/.test(c)) {
                if (!vide) {
                    liste.push(courant);
                    courant = "";
                    vide = true;
                }
            } else {
                courant += c;
                vide = false;
            }
        }
        if (quote) return { erreur: "guillemet non fermé" };
        if (!vide) liste.push(courant);
        return { mots: liste };
    }

    function maillons(ligne) {
        var texte = String(ligne || ""),
            paquets = [],
            courant = "",
            quote = null;
        for (var i = 0; i < texte.length; i++) {
            var c = texte.charAt(i);
            if (quote) {
                if (c === quote) quote = null;
                courant += c;
            } else if (c === "'" || c === '"') {
                quote = c;
                courant += c;
            } else if (c === "\\" && i + 1 < texte.length) {
                courant += c + texte.charAt(i + 1);
                i++;
            } else if (c === "|") {
                paquets.push(courant);
                courant = "";
            } else {
                courant += c;
            }
        }
        if (quote) return { erreur: "guillemet non fermé" };
        paquets.push(courant);
        var liste = [];
        for (var j = 0; j < paquets.length; j++) {
            if (!paquets[j].trim()) return { erreur: "tube vide" };
            var m = mots(paquets[j]);
            if (m.erreur) return m;
            liste.push(m.mots);
        }
        return { liste: liste };
    }

    return { mots: mots, maillons: maillons };
})();
