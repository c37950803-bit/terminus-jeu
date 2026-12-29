Commandes.ajouter("pwd", {
    man: "pwd",
    texte: "Affiche le dossier où tu te trouves.",
    executer: function (args, ctx) {
        return { sortie: [ctx.fs.cwd.replace(/^\/~/, "~")] };
    },
});
