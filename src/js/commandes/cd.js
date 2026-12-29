Commandes.ajouter("cd", {
    man: "cd [dossier]",
    texte: "Change de dossier. Sans argument, retourne dans ton dossier personnel.",
    executer: function (args, ctx) {
        var c = args.length ? args[0] : "~";
        var r = ctx.fs.marche(c);
        if (!r.noeud) return { erreur: "cd : " + c + " : dossier introuvable" };
        if (!r.noeud.dossier) return { erreur: "cd : " + c + " : ce n'est pas un dossier" };
        if (!ctx.fs.peut(c, "x")) return { erreur: "cd : " + c + " : permission refusée" };
        ctx.fs.cwd = r.absolu;
        return { sortie: [] };
    },
});
