/*
 * Le Vendeur : il présente la marchandise (une commande) et ses trois réponses.
 * Les menus servent aux achats et aux embranchements, jamais aux commandes.
 */
var Vendeur = (function () {
    function lignes(etape) {
        var l = (etape.consigne || []).slice();
        for (var i = 0; i < (etape.options || []).length; i++) l.push("  " + (i + 1) + ") " + etape.options[i]);
        return l;
    }

    function refus(etape, reponse) {
        if (etape.refus && etape.refus[reponse]) return etape.refus[reponse];
        return "Vendeur : « Pas ça. »";
    }

    function achete(etape) {
        return etape.achete || "Vendeur : « C'est à toi. »";
    }

    function prix(etape) {
        return etape.prix || "un Certificat";
    }

    return { lignes: lignes, refus: refus, achete: achete, prix: prix };
})();
