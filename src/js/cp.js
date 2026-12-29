Commandes.ajouter("cp", {
    man: "cp source cible",
    texte: "Copie un fichier. La copie garde les droits de la source.",
    executer: function (args, ctx) {
        if (args.length < 2) return { erreur: "cp : il faut une source et une cible" };
        var source = args[0],
            cible = args[1],
            s = ctx.fs.marche(source),
            d = ctx.fs.marche(cible);
        if (!s.noeud) return { erreur: "cp : " + source + " : fichier introuvable" };
        if (s.noeud.dossier) return { erreur: "cp : " + source + " : les dossiers ne se copient pas ici" };
        if (!ctx.fs.peut(source, "r")) return { erreur: "cp : " + source + " : permission refusée" };
        var nom = d.noeud && d.noeud.dossier ? s.noeud.nom : d.absent ? d.nom : null,
            parent = d.noeud && d.noeud.dossier ? d.noeud : d.absent ? d.parent : null;
        if (!parent) return { erreur: "cp : " + cible + " : cible invalide" };
        if (parent.droits.charAt(1) !== "w" || parent.droits.charAt(2) !== "x")
            return { erreur: "cp : " + cible + " : permission refusée" };
        if (d.noeud && !d.noeud.dossier) {
            if (d.noeud.droits.charAt(1) !== "w") return { erreur: "cp : " + cible + " : permission refusée" };
            if (!ctx.fs.peut(source, "r")) return { erreur: "cp : " + source + " : permission refusée" };
            d.noeud.contenu = s.noeud.contenu;
            return { sortie: [] };
        }
        parent.enfants[nom] = JSON.parse(JSON.stringify(s.noeud));
        parent.enfants[nom].nom = nom;
        return { sortie: [] };
    },
});
