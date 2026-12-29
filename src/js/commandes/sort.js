Commandes.ajouter("sort", {
    man: "sort [-n] [-r] [-u] [-k colonne] [fichier...]",
    texte: "Trie des lignes. -n trie par nombre, -r inverse, -u enlève les doublons, -k choisit la colonne.",
    executer: function (args, ctx) {
        var numerique = false,
            inverse = false,
            unique = false,
            colonne = 0,
            fichiers = [];
        for (var i = 0; i < args.length; i++) {
            var a = args[i];
            if (a === "-k" && args[i + 1]) colonne = parseInt(args[++i], 10) || 1;
            else if (/^-k\d+$/.test(a)) colonne = parseInt(a.slice(2), 10);
            else if (/^-[nru]+$/.test(a)) {
                /* Options groupées : -nr, -un, -nru... */
                for (var c = 1; c < a.length; c++) {
                    if (a.charAt(c) === "n") numerique = true;
                    if (a.charAt(c) === "r") inverse = true;
                    if (a.charAt(c) === "u") unique = true;
                }
            } else fichiers.push(a);
        }
        var lignes = [];
        if (!fichiers.length) {
            if (ctx.entree === null) return { erreur: "sort : il manque un fichier" };
            lignes = ctx.entree.slice();
        } else {
            for (var j = 0; j < fichiers.length; j++) {
                var r = ctx.fs.marche(fichiers[j]);
                if (!r.noeud || r.noeud.dossier) return { erreur: "sort : " + fichiers[j] + " : fichier introuvable" };
                if (!ctx.fs.peut(fichiers[j], "r")) return { erreur: "sort : " + fichiers[j] + " : permission refusée" };
                lignes = lignes.concat(String(r.noeud.contenu).split("\n"));
            }
        }
        lignes = lignes.filter(function (l) {
            return l !== "";
        });
        function cle(l) {
            if (!colonne) return l;
            return l.split(/\s+/)[colonne - 1] || "";
        }
        lignes.sort(function (a, b) {
            var x = cle(a),
                y = cle(b),
                c;
            if (numerique) c = (parseFloat(x) || 0) - (parseFloat(y) || 0);
            else c = x < y ? -1 : x > y ? 1 : 0;
            return inverse ? -c : c;
        });
        if (unique) {
            var vus = {};
            lignes = lignes.filter(function (l) {
                if (vus[l]) return false;
                vus[l] = true;
                return true;
            });
        }
        return { sortie: lignes };
    },
});
