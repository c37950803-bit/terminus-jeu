Commandes.ajouter("grep", {
    man: "grep [-v] [-i] [-c] motif [fichier...]",
    texte: "Cherche un motif dans des lignes. -v garde les lignes sans le motif, -i ignore la casse, -c compte.",
    executer: function (args, ctx) {
        var inverser = false,
            casse = false,
            compter = false,
            reste = [];
        args.forEach(function (a) {
            if (a === "-v") inverser = true;
            else if (a === "-i") casse = true;
            else if (a === "-c") compter = true;
            else reste.push(a);
        });
        if (!reste.length) return { erreur: "grep : il manque un motif" };
        var motif = reste[0],
            fichiers = reste.slice(1),
            lignes = [];

        if (!fichiers.length) {
            if (ctx.entree === null) return { erreur: "grep : il manque un fichier" };
            lignes = ctx.entree.slice();
        } else {
            for (var i = 0; i < fichiers.length; i++) {
                var r = ctx.fs.marche(fichiers[i]);
                if (!r.noeud || r.noeud.dossier) {
                    lignes.push("grep : " + fichiers[i] + " : fichier introuvable");
                    continue;
                }
                if (!ctx.fs.peut(fichiers[i], "r")) {
                    lignes.push("grep : " + fichiers[i] + " : permission refusée");
                    continue;
                }
                lignes = lignes.concat(String(r.noeud.contenu).split("\n"));
            }
        }

        var aiguille = casse ? motif.toLowerCase() : motif;
        var trouvees = lignes.filter(function (l) {
            var foin = casse ? l.toLowerCase() : l;
            var dedans = foin.indexOf(aiguille) !== -1;
            return inverser ? !dedans : dedans;
        });
        if (compter) return { sortie: [String(trouvees.length)] };
        return { sortie: trouvees };
    },
});
