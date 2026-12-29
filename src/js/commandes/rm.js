Commandes.ajouter("rm", {
    man: "rm [-r] cible...",
    texte: "Supprime un fichier, ou un dossier avec -r.",
    executer: function (args, ctx) {
        var recursif = false,
            cibles = [];
        args.forEach(function (a) {
            if (a === "-r" || a === "-R") recursif = true;
            else cibles.push(a);
        });
        if (!cibles.length) return { erreur: "rm : il manque une cible" };
        var sortie = [];
        for (var i = 0; i < cibles.length; i++) {
            var c = cibles[i],
                r = ctx.fs.marche(c);
            if (!r.noeud) {
                sortie.push("rm : " + c + " : fichier introuvable");
                continue;
            }
            if (c === "~" || r.absolu === "/~" || r.absolu === "/") {
                sortie.push("rm : " + c + " : on ne supprime pas ce dossier");
                continue;
            }
            if (r.noeud.dossier && !recursif) {
                sortie.push("rm : " + c + " : c'est un dossier (utilise -r)");
                continue;
            }
            var pd = r.parent ? r.parent.droits : "rwx";
            if (pd.charAt(1) !== "w" || pd.charAt(2) !== "x") {
                sortie.push("rm : " + c + " : permission refusée");
                continue;
            }
            delete r.parent.enfants[r.nom];
        }
        return { sortie: sortie };
    },
});
