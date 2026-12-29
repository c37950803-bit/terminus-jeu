Commandes.ajouter("cat", {
    man: "cat [fichier...]",
    texte: "Affiche le contenu d'un fichier. Sans fichier, recopie ce qui arrive par un tube.",
    executer: function (args, ctx) {
        if (!args.length) {
            if (ctx.entree === null) return { erreur: "cat : il manque un fichier" };
            return { sortie: ctx.entree.slice() };
        }
        var sortie = [];
        for (var i = 0; i < args.length; i++) {
            var r = ctx.fs.marche(args[i]);
            if (!r.noeud) {
                sortie.push("cat : " + args[i] + " : fichier introuvable");
                continue;
            }
            if (r.noeud.dossier) {
                sortie.push("cat : " + args[i] + " : c'est un dossier");
                continue;
            }
            if (!ctx.fs.peut(args[i], "r")) {
                sortie.push("cat : " + args[i] + " : permission refusée");
                continue;
            }
            String(r.noeud.contenu)
                .split("\n")
                .forEach(function (l) {
                    sortie.push(l);
                });
        }
        return { sortie: sortie };
    },
});
