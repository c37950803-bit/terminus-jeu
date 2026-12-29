Commandes.ajouter("mkdir", {
    man: "mkdir dossier...",
    texte: "Crée un dossier.",
    executer: function (args, ctx) {
        if (!args.length) return { erreur: "mkdir : il manque un nom" };
        var sortie = [];
        for (var i = 0; i < args.length; i++) {
            var c = args[i],
                r = ctx.fs.marche(c);
            if (r.noeud) {
                sortie.push("mkdir : " + c + " : existe déjà");
                continue;
            }
            if (!r.parent || !r.parent.dossier) {
                sortie.push("mkdir : " + c + " : dossier parent introuvable");
                continue;
            }
            var pd = r.parent.droits;
            if (pd.charAt(1) !== "w" || pd.charAt(2) !== "x") {
                sortie.push("mkdir : " + c + " : permission refusée");
                continue;
            }
            r.parent.enfants[r.nom] = { nom: r.nom, dossier: true, droits: "rwxr-xr-x", contenu: "", enfants: {} };
        }
        return { sortie: sortie };
    },
});
