Missions.ajouter({
    numero: 3,
    nom: "La salle des machines",
    competence: "chmod_chiffres",
    rappels: ["dossier_droits", "chmod_lettres"],
    intro: [
        "Le Contrôleur vexé te laisse passer. Au bout du wagon, la salle des machines vibre.",
        "Mandi : « Je ne casserai rien. J'écrirai seulement. »",
        "Bintou : « C'est lui qui a effacé ton journal. Il jure que non. »",
        "Toi : « Des droits, encore. »",
        "Bintou : « En chiffres, cette fois. »",
    ],
    etapes: [
        {
            competence: "chmod_chiffres",
            consigne: ["Bintou : « r=4, w=2, x=1. »", "Trajectoire : toi en lecture et écriture, les autres rien."],
            fichiers: { trajectoire: { droits: "666", contenu: "cap" } },
            man: "chmod",
            solution: "chmod 600 trajectoire",
            trous: "chmod ___ trajectoire",
            question: "r+w pour toi : 4+2. Et pour les autres ?",
            explication: "600 : rw- pour toi, rien pour les autres.",
            verifier: function (ctx) {
                return FS.chiffres(ctx.fs.droits("trajectoire")) === "600";
            },
        },
        {
            competence: "chmod_chiffres",
            consigne: ["Bintou : « Moteur : toi tout, équipage lire et lancer, intrus rien. »"],
            fichiers: { moteur: { droits: "777", contenu: "vroum" } },
            man: "chmod",
            solution: "chmod 750 moteur",
            trous: "chmod ___ moteur",
            question: "7 pour toi, 5 pour l'équipage... et pour les intrus ?",
            explication: "750 : rwxr-x---.",
            verifier: function (ctx) {
                return FS.chiffres(ctx.fs.droits("moteur")) === "750";
            },
        },
        {
            competence: "chmod_chiffres",
            consigne: ["Mandi : « J'ai effacé ton journal. »", "Bintou : « Effacer dépend du DOSSIER. »", "Coffre : lire et entrer, pour tous, sans écrire."],
            fichiers: { coffre: { dossier: true, droits: "777", contenu: "" } },
            man: "chmod",
            solution: "chmod 555 coffre",
            trous: "chmod ___ coffre",
            question: "r + x pour tous, sans w : quel chiffre ?",
            explication: "555 : r-xr-xr-x.",
            verifier: function (ctx) {
                return FS.chiffres(ctx.fs.droits("coffre")) === "555";
            },
        },
        {
            competence: "chmod_chiffres",
            consigne: ["Bintou : « Ton journal intime : toi seul, en lecture. »"],
            fichiers: { journal: { droits: "644", contenu: "cher journal" } },
            man: "chmod",
            solution: "chmod 400 journal",
            trous: "chmod ___ journal",
            question: "Toi en lecture seule : quel chiffre pour toi ?",
            explication: "400 : r--------.",
            verifier: function (ctx) {
                return FS.chiffres(ctx.fs.droits("journal")) === "400";
            },
        },
        {
            competence: "chmod_chiffres",
            consigne: ["Vendeur : « Ma boutique : moi tout, les autres regardent et entrent. »"],
            fichiers: { boutique: { dossier: true, droits: "700", contenu: "" } },
            man: "chmod",
            solution: "chmod 755 boutique",
            trous: "chmod ___ boutique",
            question: "Les autres lisent et entrent : quel chiffre pour eux ?",
            explication: "755 : rwxr-xr-x.",
            verifier: function (ctx) {
                return FS.chiffres(ctx.fs.droits("boutique")) === "755";
            },
        },
        {
            competence: "chmod_chiffres",
            consigne: ["Mandi : « Partageons la cabine. »", "Bintou : « Non. Toi tout, eux rien. »"],
            fichiers: { cabine: { dossier: true, droits: "777", contenu: "" } },
            man: "chmod",
            solution: "chmod 700 cabine",
            trous: "chmod ___ cabine",
            question: "Les autres n'ont plus rien : quel chiffre pour eux ?",
            explication: "700 : rwx------.",
            verifier: function (ctx) {
                return FS.chiffres(ctx.fs.droits("cabine")) === "700";
            },
        },
        {
            type: "branche",
            consigne: ["Le haut-parleur de Mandi grésille."],
            options: [
                {
                    titre: "Le couper",
                    dit: "Silence.",
                    etape: {
                        competence: "chmod_chiffres",
                        consigne: ["Plus aucun droit, pour personne."],
                        fichiers: { micro: { droits: "666", contenu: "micro" } },
                        solution: "chmod 000 micro",
                        trous: "chmod ___ micro",
                        question: "Aucun droit : quel chiffre ?",
                        verifier: function (ctx) {
                            return FS.chiffres(ctx.fs.droits("micro")) === "000";
                        },
                    },
                },
                {
                    titre: "Le laisser parler sans qu'on écrive à sa place",
                    dit: "Il parle. Personne n'écrit.",
                    etape: {
                        competence: "chmod_chiffres",
                        consigne: ["Lecture pour tous, écriture pour personne."],
                        fichiers: { micro: { droits: "666", contenu: "micro" } },
                        solution: "chmod 444 micro",
                        trous: "chmod ___ micro",
                        question: "Tout le monde lit, personne n'écrit : quel chiffre ?",
                        verifier: function (ctx) {
                            return FS.chiffres(ctx.fs.droits("micro")) === "444";
                        },
                    },
                },
            ],
        },
    ],
});
