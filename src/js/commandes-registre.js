/*
 * Registre des commandes de la suite.
 * Une commande = { man: "usage", texte: "explication", executer: function (args, ctx) }.
 * ctx : { fs, entree: [lignes] | null } ; la commande renvoie
 * { sortie: [lignes] } ou { erreur: "message" }.
 */
var Commandes = (function () {
    var table = {};

    function ajouter(nom, def) {
        table[nom] = def;
        return def;
    }

    function obtenir(nom) {
        return table[nom] || null;
    }

    function noms() {
        return Object.keys(table).sort();
    }

    /* Distance simple pour proposer une commande proche. */
    function proche(nom) {
        var meilleur = null,
            score = 99;
        noms().forEach(function (n) {
            var d = distance(nom, n),
                l = Math.max(1, Math.min(nom.length, n.length));
            d = d / l;
            if (d < score) {
                score = d;
                meilleur = n;
            }
        });
        return score < 0.55 ? meilleur : null;
    }

    function distance(a, b) {
        var m = a.length,
            n = b.length,
            d = [];
        for (var i = 0; i <= m; i++) d[i] = [i];
        for (var j = 0; j <= n; j++) d[0][j] = j;
        for (var x = 1; x <= m; x++)
            for (var y = 1; y <= n; y++)
                d[x][y] = Math.min(
                    d[x - 1][y] + 1,
                    d[x][y - 1] + 1,
                    d[x - 1][y - 1] + (a.charAt(x - 1) === b.charAt(y - 1) ? 0 : 1)
                );
        return d[m][n];
    }

    return { ajouter: ajouter, obtenir: obtenir, noms: noms, proche: proche, table: table };
})();
