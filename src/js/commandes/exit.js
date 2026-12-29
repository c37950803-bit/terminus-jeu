Commandes.ajouter("exit", {
    man: "exit",
    texte: "Ferme la session du terminal.",
    executer: function (args, ctx) {
        /* Le terminal décide : seule la dernière mission ferme vraiment. */
        return { sortie: [], sortie_session: true };
    },
});
