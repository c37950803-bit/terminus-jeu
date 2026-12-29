Commandes.ajouter("touch", {
    man: "touch fichier...",
    texte: "Crée un fichier vide (ou ne change rien s'il existe).",
    executer: function (args, ctx) {
        if (!args.length) return { erreur: "touch : il manque un nom" };
        var sortie = [];
        for (var i = 0; i < args.length; i++) {
            var c = args[i],
                r = ctx.fs.marche(c);
            if (r.noeud) continue;
            if (!r.parent || !r.parent.dossier) {
                sortie.push("touch : " + c + " : dossier introuvable");
                continue;
            }
            var pd = r.parent.droits;
            if (pd.charAt(1) !== "w" || pd.charAt(2) !== "x") {
                sortie.push("touch : " + c + " : permission refusée");
                continue;
            }
            r.parent.enfants[r.nom] = { nom: r.nom, dossier: false, droits: "rw-r--r--", contenu: "", enfants: {} };
        }
        return { sortie: sortie };
    },
});
