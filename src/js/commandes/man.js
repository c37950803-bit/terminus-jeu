Commandes.ajouter("man", {
    man: "man commande",
    texte: "Affiche la page d'aide d'une commande.",
    executer: function (args, ctx) {
        if (!args.length) return { erreur: "man : il manque un nom de commande" };
        var nom = args[0],
            def = Commandes.obtenir(nom);
        if (!def) {
            var proche = Commandes.proche(nom);
            return { erreur: "man : pas de page pour " + nom + (proche ? " (essaie " + proche + ")" : "") };
        }
        return { sortie: [def.man, def.texte] };
    },
});
