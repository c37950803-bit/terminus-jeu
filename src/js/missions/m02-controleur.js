Missions.ajouter({
    numero: 2,
    nom: "Le Contrôleur",
    competence: "dossier_droits",
    rappels: ["ls_l", "chmod_lettres"],
    intro: [
        "Le sas s'ouvre sur un wagon de quartiers. Un Contrôleur y barre le passage.",
        "Contrôleur : « Titre de transport ? Non ? Alors tu n'existes pas. »",
        "Bintou : « Ici, exister se prouve avec des droits. Pas avec un mot. »",
        "Toi : « J'ai bien ouvert le Paradis. »",
        "Contrôleur : « Le Paradis n'est pas sur la ligne. »",
    ],
    etapes: [
        {
            competence: "dossier_droits",
            consigne: ["Toi : « J'existe assez pour ouvrir ça. »", "Entre dans quartiers : donne-toi x."],
            fichiers: { quartiers: { dossier: true, droits: "600", contenu: "" } },
            man: "chmod",
            solution: "chmod u+x quartiers",
            trous: "chmod u+x _________",
            question: "Quel droit laisse entrer dans un dossier ?",
            explication: "x sur un dossier permet d'y entrer.",
            verifier: function (ctx) {
                return ctx.fs.droits("quartiers").charAt(2) === "x";
            },
        },
        {
            competence: "script",
            consigne: ["Bintou : « Un script a besoin de r et x. Compose-toi toi-même. »"],
            fichiers: { composteur: { droits: "200", contenu: "TICKET VALIDE" } },
            man: "chmod",
            solution: "chmod u+rx composteur",
            trous: "chmod u+__ composteur",
            question: "Un script se lit pour s'exécuter : quels deux droits ?",
            explication: "r pour lire le script, x pour le lancer.",
            verifier: function (ctx) {
                var d = ctx.fs.droits("composteur");
                return d.charAt(0) === "r" && d.charAt(2) === "x";
            },
        },
        {
            competence: "script",
            consigne: ["Bintou : « Maintenant, lance-le. »"],
            fichiers: { composteur: { droits: "700", contenu: "TICKET VALIDE. Le Contrôleur, vexé, mange sa casquette." } },
            man: "",
            solution: "./composteur",
            trous: "__composteur",
            question: "Comment désigne-t-on un programme du dossier courant ?",
            explication: "./ dit que le programme est ici.",
            verifier: function (ctx) {
                return /^\.\/composteur(\s|$)/.test(ctx.ligne) && ctx.sortie.join("").indexOf("TICKET") !== -1;
            },
        },
        {
            competence: "dossier_droits",
            consigne: ["Contrôleur : « Ce casier est à MOI. »", "Bintou : « Retire aux intrus le droit d'y entrer. »"],
            fichiers: { casier: { dossier: true, droits: "755", contenu: "" } },
            man: "chmod",
            solution: "chmod o-x casier",
            trous: "chmod o-x ______",
            question: "Qui sont les intrus, dans les neuf lettres ?",
            explication: "les autres sont la troisième série de lettres (o).",
            verifier: function (ctx) {
                return ctx.fs.droits("casier").charAt(8) !== "x";
            },
        },
        {
            competence: "dossier_droits",
            consigne: ["Bintou : « Tu entres mais tu ne vois rien ? »", "Donne-toi la lecture du dossier."],
            fichiers: { archives: { dossier: true, droits: "100", contenu: "" } },
            man: "chmod",
            solution: "chmod u+r archives",
            trous: "chmod u+r ________",
            question: "Quel droit liste le contenu d'un dossier ?",
            explication: "r sur un dossier permet d'en voir le contenu.",
            verifier: function (ctx) {
                return ctx.fs.droits("archives").charAt(0) === "r";
            },
        },
        {
            competence: "chmod_lettres",
            consigne: ["Toi : « Et son tampon ? »", "Bintou : « Personne ne l'exécute. Personne. »"],
            fichiers: { tampon: { droits: "755", contenu: "tampon" } },
            man: "chmod",
            solution: "chmod a-x tampon",
            trous: "chmod a-x ______",
            question: "a veut dire qui ?",
            explication: "a = tous : toi, le groupe et les autres.",
            verifier: function (ctx) {
                var d = ctx.fs.droits("tampon");
                return d.charAt(2) !== "x" && d.charAt(5) !== "x" && d.charAt(8) !== "x";
            },
        },
        {
            type: "branche",
            consigne: ["Le Contrôleur hésite."],
            options: [
                {
                    titre: "Fermer son casier aux intrus",
                    dit: "Contrôleur, ému : « Personne ne range rien, ici. »",
                    etape: {
                        competence: "dossier_droits",
                        consigne: ["Le casier est à lui. Ferme-le aux intrus."],
                        fichiers: { casier: { dossier: true, droits: "755", contenu: "" } },
                        solution: "chmod o-x casier",
                        trous: "chmod o-x ______",
                        question: "Quel droit d'entrée retires-tu ?",
                        verifier: function (ctx) {
                            return ctx.fs.droits("casier").charAt(8) !== "x";
                        },
                    },
                },
                {
                    titre: "Confisquer son tampon",
                    dit: "Il boude et te suit.",
                    etape: {
                        competence: "chmod_lettres",
                        consigne: ["Retire tout droit d'exécution."],
                        fichiers: { tampon: { droits: "755", contenu: "tampon" } },
                        solution: "chmod a-x tampon",
                        trous: "chmod a-x ______",
                        question: "Qui doit perdre x ?",
                        verifier: function (ctx) {
                            var d = ctx.fs.droits("tampon");
                            return d.charAt(2) !== "x" && d.charAt(5) !== "x" && d.charAt(8) !== "x";
                        },
                    },
                },
            ],
        },
    ],
});
