Missions.ajouter({
    numero: 4,
    nom: "La liste des passagers",
    competence: "sort",
    rappels: ["chmod_chiffres", "ls_l"],
    intro: [
        "La Rame repart. Dans le wagon suivant, personne ne sait qui voyage à bord.",
        "Bintou : « Qui manque à bord ? Range-moi ça. »",
        "Toi : « Je ne les ai jamais vus. »",
        "Bintou : « Justement. Les noms sont là. Range-les. »",
        "Vendeur : « Une commande neuve pour une liste neuve. »",
    ],
    etapes: [
        {
            type: "vendeur",
            commande: "sort",
            consigne: ["Vendeur : « sort. Trente crédits, payables en rangeant ma caisse. »"],
            options: ["Payer", "Marchander", "Mordre la marchandise"],
            refus: {
                2: "Vendeur : « Trente crédits. Ma caisse ne se marchande pas. »",
                3: "Vendeur : « sort n'est pas comestible. »",
            },
            achete: "Vendeur : « sort est à toi. man sort pour la notice. »",
        },
        {
            competence: "sort",
            consigne: ["Vendeur : « Les couchettes. Et 10 ne vient pas avant 2, merci. »"],
            preparer: function () {
                return {
                    fichiers: {
                        couchettes: {
                            droits: "644",
                            contenu: V.melanger("suite:ordre:couchettes", ["1 Toi", "10 Vendeur", "7 Personne", "2 Bintou"]).join("\n"),
                        },
                    },
                };
            },
            man: "sort",
            solution: "sort -n couchettes",
            trous: "sort __ couchettes",
            question: "10 doit venir après 2 : comment trier par nombre ?",
            explication: "-n compare les nombres, pas le texte.",
            numerique: true,
            verifier: V.sortie(["1 Toi", "2 Bintou", "7 Personne", "10 Vendeur"]),
        },
        {
            competence: "sort",
            consigne: ["Bintou : « Chaque nom une seule fois. »"],
            preparer: function () {
                return {
                    fichiers: {
                        pointages: {
                            droits: "644",
                            contenu: V.melanger("suite:ordre:pointages", ["Toi", "Mandi", "Bintou", "Toi", "Bintou"]).join("\n"),
                        },
                    },
                };
            },
            man: "sort",
            solution: "sort -u pointages",
            trous: "sort __ pointages",
            question: "Quelle option enlève les doublons ?",
            explication: "-u garde une seule fois chaque ligne.",
            verifier: V.sortie(["Bintou", "Mandi", "Toi"]),
        },
        {
            competence: "sort",
            consigne: ["Bintou : « Trie par date, deuxième colonne. Tu es inscrit deux fois... »"],
            preparer: function () {
                return {
                    fichiers: {
                        releves: {
                            droits: "644",
                            contenu: V.melanger("suite:ordre:releves", ["Toi 4112", "Bintou 1", "Toi 1"]).join("\n"),
                        },
                    },
                };
            },
            man: "sort",
            solution: "sort -n -k2 releves",
            trous: "sort -n __ releves",
            question: "Quelle option choisit la deuxième colonne ?",
            explication: "-k2 trie sur la colonne 2. -n la lit comme un nombre.",
            numerique: true,
            verifier: function (ctx) {
                var l = ctx.sortie,
                    restants = { "Bintou 1": true, "Toi 1": true, "Toi 4112": true },
                    prec = -1;
                if (l.length !== 3) return false;
                for (var i = 0; i < l.length; i++) {
                    if (!restants[l[i]]) return false;
                    restants[l[i]] = false;
                    var n = parseInt(l[i].split(" ")[1], 10);
                    if (!(n >= prec)) return false;
                    prec = n;
                }
                return true;
            },
        },
        {
            competence: "sort",
            consigne: ["Bintou : « Les passagers, par ordre alphabétique. »"],
            preparer: function () {
                return {
                    fichiers: {
                        passagers: {
                            droits: "644",
                            contenu: V.melanger("suite:ordre:passagers", ["Zoé", "Bintou", "Toi", "Alain"]).join("\n"),
                        },
                    },
                };
            },
            man: "sort",
            solution: "sort passagers",
            trous: "sort ________",
            question: "Quelle commande trie les lignes ?",
            explication: "sort, sans option, range du A au Z.",
            verifier: V.sortie(["Alain", "Bintou", "Toi", "Zoé"]),
        },
        {
            competence: "sort",
            consigne: ["Bintou : « L'oxygène : le plus grand d'abord. »"],
            preparer: function () {
                return {
                    fichiers: {
                        oxygene: {
                            droits: "644",
                            contenu: V.melanger("suite:ordre:oxygene", ["8", "40", "3", "25"]).join("\n"),
                        },
                    },
                };
            },
            man: "sort",
            solution: "sort -nr oxygene",
            trous: "sort -n_ oxygene",
            question: "Quelle option inverse l'ordre ?",
            explication: "-r inverse ; avec -n, le plus grand passe devant.",
            numerique: true,
            inverse: true,
            verifier: V.sortie(["40", "25", "8", "3"]),
        },
        {
            competence: "sort",
            consigne: ["Vendeur : « Mes prix à l'envers, du Z au A. Ça fait riche. »"],
            preparer: function () {
                return {
                    fichiers: {
                        articles: {
                            droits: "644",
                            contenu: V.melanger("suite:ordre:articles", ["corde", "savon", "ail"]).join("\n"),
                        },
                    },
                };
            },
            man: "sort",
            solution: "sort -r articles",
            trous: "sort __ articles",
            question: "Quelle option renverse l'ordre alphabétique ?",
            explication: "-r range du Z au A.",
            inverse: true,
            verifier: V.sortie(["savon", "corde", "ail"]),
        },
        {
            type: "branche",
            consigne: ["Bintou : « Tu te souviens de moi ? »"],
            options: [
                {
                    titre: "« Non. »",
                    dit: "Bintou : « Alors range les noms, sans doublon. »",
                    etape: {
                        competence: "sort",
                        consigne: ["Range les noms, sans doublon."],
                        fichiers: { noms: { droits: "644", contenu: "Toi\nBintou\nToi" } },
                        solution: "sort -u noms",
                        trous: "sort __ noms",
                        question: "Quelle option enlève les doublons ?",
                        verifier: V.sortie(["Bintou", "Toi"]),
                    },
                },
                {
                    titre: "« Me voilà, avec l'aide. »",
                    dit: "Bintou : « Bien. Elle vérifie : en ordre inverse, sans doublon. »",
                    etape: {
                        competence: "sort",
                        consigne: ["Noms en ordre inverse, sans doublon."],
                        fichiers: { noms: { droits: "644", contenu: "Toi\nBintou\nToi" } },
                        solution: "sort -u -r noms",
                        trous: "sort __ __ noms",
                        question: "Quelles deux options : doublons et ordre ?",
                        verifier: V.sortie(["Toi", "Bintou"]),
                    },
                },
            ],
        },
    ],
});
