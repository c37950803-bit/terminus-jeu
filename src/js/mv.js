Commandes.ajouter("mv", {
    man: "mv source cible",
    texte: "Renomme ou déplace un fichier.",
    executer: function (args, ctx) {
        if (args.length < 2) return { erreur: "mv : il faut une source et une cible" };
        var source = args[0],
            cible = args[1],
            s = ctx.fs.marche(source),
            d = ctx.fs.marche(cible);
        if (!s.noeud) return { erreur: "mv : " + source + " : fichier introuvable" };
        if (!s.parent) return { erreur: "mv : " + source + " : on ne déplace pas ce dossier" };
        if (s.parent.droits.charAt(1) !== "w" || s.parent.droits.charAt(2) !== "x")
            return { erreur: "mv : " + source + " : permission refusée" };
        var parent, nom;
        if (d.noeud && d.noeud.dossier) {
            parent = d.noeud;
            nom = s.noeud.nom;
        } else if (d.absent) {
            parent = d.parent;
            nom = d.nom;
        } else {
            /* Cible existante : on la remplace. */
            parent = d.parent;
            nom = d.nom;
            if (parent.enfants[nom] && parent.enfants[nom].dossier)
                return { erreur: "mv : " + cible + " : c'est un dossier" };
        }
        if (!parent || !parent.dossier) return { erreur: "mv : " + cible + " : cible invalide" };
        if (parent.droits.charAt(1) !== "w" || parent.droits.charAt(2) !== "x")
            return { erreur: "mv : " + cible + " : permission refusée" };
        delete s.parent.enfants[s.nom];
        s.noeud.nom = nom;
        parent.enfants[nom] = s.noeud;
        return { sortie: [] };
    },
});
