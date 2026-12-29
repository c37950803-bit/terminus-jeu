Missions.ajouter({
    numero: 1,
    nom: "Le sas",
    competence: "chmod_lettres",
    rappels: false,
    intro: [
        "Tu as ouvert les portes du Paradis. Devant toi, un couloir de métal, une odeur de transpiration et la porte d'un sas.",
        "Bintou : « Tu as gagné ? Bravo. La porte, elle, s'en fiche. »",
        "Toi : « C'est le Paradis ? »",
        "Bintou : « Non. C'est la sortie. Le Paradis était derrière. Ici commence la Rame. »",
        "La Rame : un convoi de wagons perdus entre les étoiles. Pour monter, il faut des droits.",
    ],
    etapes: [
        {
            type: "vendeur",
            commande: "chmod",
            consigne: ["Vendeur : « chmod. Contre ton Certificat. Fini sudo. »"],
            options: ["Payer", "Marchander", "Mordre la marchandise"],
            refus: {
                2: "Vendeur : « Trente crédits. Je ne marchande pas avec un Certificat. »",
                3: "Vendeur : « Ma marchandise n'est pas comestible. »",
            },
            achete: "Vendeur : « chmod est à toi. man chmod pour la notice. »",
        },
        {
            competence: "chmod_lettres",
            consigne: ["Bintou : « Cette consigne, personne ne la lit. »", "Rends-la lisible à TOI seul."],
            fichiers: { consigne: { droits: "000", contenu: "Ne fais confiance à aucune voix polie." } },
            man: "chmod",
            solution: "chmod u+r consigne",
            trous: "chmod u+r ______",
            question: "Qui doit pouvoir lire ce fichier ?",
            explication: "u+r donne la lecture à toi seul.",
            verifier: function (ctx) {
                var d = ctx.fs.droits("consigne");
                return d.charAt(0) === "r" && d.charAt(3) !== "r" && d.charAt(6) !== "r";
            },
        },
        {
            competence: "chmod_lettres",
            preparer: function () {
                var n = Alea.entier("suite:hublot", 1, 3);
                var fichiers = {};
                for (var i = 1; i <= 3; i++) fichiers["hublot" + i] = { droits: i === n ? "644" : "640", contenu: "vide" };
                return {
                    consigne: ["Bintou : « Un intrus lit par un hublot : ferme-le-lui. »", "o = intrus."],
                    fichiers: fichiers,
                    solution: "chmod o-r hublot" + n,
                    trous: "chmod o-r hublot_",
                    question: "Qui d'autre peut lire ce hublot ?",
                    verifier: function (ctx) {
                        for (var j = 1; j <= 3; j++) if (ctx.fs.droits("hublot" + j).charAt(6) === "r") return false;
                        return true;
                    },
                };
            },
        },
        {
            competence: "ls_l",
            consigne: ["Bintou : « D'abord, regarde. Les droits, en détail. »"],
            fichiers: {
                consigne: { droits: "000", contenu: "x" },
                note: { droits: "644", contenu: "y" },
            },
            man: "ls",
            solution: "ls -l",
            trous: "ls __",
            question: "Quelle option de ls montre les droits ?",
            explication: "-l affiche les neuf lettres des droits.",
            detail: true,
            verifier: function (ctx) {
                return /(^|\s)ls\s+(-l|-la|-al)(\s|$)/.test(ctx.ligne);
            },
        },
        {
            competence: "ls_l",
            consigne: ["Vendeur : « Ouvre ma note. »"],
            fichiers: { note: { droits: "644", contenu: "Ne me rends jamais la monnaie." } },
            man: "cat",
            solution: "cat note",
            trous: "cat ____",
            question: "Quelle commande affiche le contenu d'un fichier ?",
            explication: "cat lit le fichier.",
            verifier: function (ctx) {
                return ctx.sortie.join("\n").indexOf("monnaie") !== -1;
            },
        },
        {
            competence: "chmod_lettres",
            consigne: ["Bintou : « Laisse-toi le droit d'écrire dessus. »"],
            fichiers: { note: { droits: "444", contenu: "y" } },
            man: "chmod",
            solution: "chmod u+w note",
            trous: "chmod u+w ____",
            question: "Quel droit donne l'écriture, et à qui ?",
            explication: "w = écriture, u = toi.",
            verifier: function (ctx) {
                return ctx.fs.droits("note").charAt(1) === "w";
            },
        },
        {
            type: "branche",
            consigne: ["Bintou : « Le journal de Bintou traîne. »"],
            options: [
                {
                    titre: "Le lire",
                    dit: "Bintou : « C'était à moi. »",
                    etape: {
                        competence: "chmod_lettres",
                        consigne: ["Lis le journal."],
                        fichiers: { journal: { droits: "600", contenu: "Jour 1 : j'ai eu peur." } },
                        solution: "cat journal",
                        trous: "cat ______",
                        question: "Quelle commande affiche le contenu ?",
                        verifier: function (ctx) {
                            return ctx.sortie.join("\n").indexOf("peur") !== -1;
                        },
                    },
                },
                {
                    titre: "Le protéger (lecture seule, toi seul)",
                    dit: "Bintou : « Un qui sait se tenir. »",
                    etape: {
                        competence: "chmod_chiffres",
                        consigne: ["Toi seul, en lecture."],
                        fichiers: { journal: { droits: "600", contenu: "Jour 1 : j'ai eu peur." } },
                        solution: "chmod 400 journal",
                        trous: "chmod ___ journal",
                        question: "r vaut 4. Combien chacun ?",
                        verifier: function (ctx) {
                            return FS.chiffres(ctx.fs.droits("journal")) === "400";
                        },
                    },
                },
            ],
        },
    ],
});
