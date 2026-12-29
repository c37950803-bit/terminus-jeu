Commandes.ajouter("ls", {
    man: "ls [-l] [dossier...]",
    texte: "Liste un dossier. -l affiche les droits de chaque élément.",
    executer: function (args, ctx) {
        var long = false,
            chemins = [],
            erreur = null;
        args.forEach(function (a) {
            if (a === "-l" || a === "-la" || a === "-al") long = true;
            else if (a.charAt(0) === "-" && a.length > 1) erreur = "ls : option inconnue " + a;
            else chemins.push(a);
        });
        if (erreur) return { erreur: erreur };
        if (!chemins.length) chemins = ["."];
        var sortie = [];
        for (var i = 0; i < chemins.length; i++) {
            var c = chemins[i],
                r = ctx.fs.marche(c);
            if (!r.noeud) {
                sortie.push("ls : " + c + " : fichier introuvable");
                continue;
            }
            if (!r.noeud.dossier) {
                sortie.push(long ? r.noeud.droits + "  " + r.noeud.nom : r.noeud.nom);
                continue;
            }
            if (!ctx.fs.peut(c, "r")) {
                sortie.push("ls : " + c + " : permission refusée");
                continue;
            }
            var entrees = ctx.fs.liste(c);
            if (chemins.length > 1) sortie.push(c + " :");
            for (var j = 0; j < entrees.length; j++) {
                var n = entrees[j];
                sortie.push(long ? n.droits + "  " + n.nom + (n.dossier ? "/" : "") : n.nom + (n.dossier ? "/" : ""));
            }
        }
        return { sortie: sortie };
    },
});
