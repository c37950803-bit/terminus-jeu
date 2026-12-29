Commandes.ajouter("shuf", {
    man: "shuf [-n nombre] [-e mot...] [-i min-max] [fichier]",
    texte: "Mélange des lignes. Le mélange suit la graine de la partie : il est reproductible.",
    executer: function (args, ctx) {
        var nombre = null,
            elements = null,
            plage = null,
            fichiers = [];
        for (var i = 0; i < args.length; i++) {
            var a = args[i];
            if (a === "-n" && args[i + 1]) nombre = parseInt(args[++i], 10);
            else if (/^-n\d+$/.test(a)) nombre = parseInt(a.slice(2), 10);
            else if (a === "-e") {
                elements = [];
                while (args[i + 1] && args[i + 1].charAt(0) !== "-") elements.push(args[++i]);
            } else if (a === "-i" && args[i + 1]) plage = args[++i];
            else fichiers.push(a);
        }
        var lignes;
        if (elements) lignes = elements.slice();
        else if (plage) {
            var m = /^(\d+)-(\d+)$/.exec(plage);
            if (!m) return { erreur: "shuf : plage invalide " + plage };
            lignes = [];
            for (var n = parseInt(m[1], 10); n <= parseInt(m[2], 10); n++) lignes.push(String(n));
        } else if (fichiers.length) {
            lignes = [];
            for (var j = 0; j < fichiers.length; j++) {
                var r = ctx.fs.marche(fichiers[j]);
                if (!r.noeud || r.noeud.dossier) return { erreur: "shuf : " + fichiers[j] + " : fichier introuvable" };
                if (!ctx.fs.peut(fichiers[j], "r")) return { erreur: "shuf : " + fichiers[j] + " : permission refusée" };
                lignes = lignes.concat(String(r.noeud.contenu).split("\n"));
            }
            lignes = lignes.filter(function (l) {
                return l !== "";
            });
        } else {
            if (ctx.entree === null) return { erreur: "shuf : il manque des lignes à mélanger" };
            lignes = ctx.entree.slice();
        }
        var hasard = Alea.flux("suite:shuf");
        for (var k = lignes.length - 1; k > 0; k--) {
            var t = Math.floor(hasard() * (k + 1)),
                tmp = lignes[k];
            lignes[k] = lignes[t];
            lignes[t] = tmp;
        }
        if (nombre !== null && nombre >= 0) lignes = lignes.slice(0, nombre);
        return { sortie: lignes };
    },
});
