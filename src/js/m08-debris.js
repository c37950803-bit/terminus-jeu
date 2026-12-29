/*
 * Les caps de la mission 8 : les mines changent avec la graine.
 * La correction lit les mêmes clés : suite:mines:8:1, :4 et :6.
 */
function capsAvecMines(cle, noms, nombreMines) {
    return V.melanger(cle, noms).map(function (nom, i) {
        return nom + (i < nombreMines ? " mine" : " libre");
    });
}

function capsCarburant(cle) {
    return V.melanger(cle, ["nord", "sud", "est", "ouest"]).map(function (nom, i) {
        var etat = i === 0 ? "mine" : "libre",
            carburant = i === 1 ? "vide" : "carburant";
        return nom + " " + etat + " " + carburant;
    });
}

Missions.ajouter({
    numero: 8,
    nom: "Le champ de débris",
    competence: "shuf",
    rappels: ["dossier_droits", "shuf"],
    intro: [
        "Un hublot s'ouvre sur un champ de débris. Des roches tournent autour de la Rame.",
        "Mandi : « Je sais ce que tu vas choisir. »",
        "Bintou : « Alors ne choisis pas. Filtre, puis laisse le hasard choisir. »",
        "Toi : « Et si le hasard choisit une mine ? »",
        "Bintou : « C'est pour ça qu'on filtre d'abord. »",
    ],
    etapes: [
        {
            competence: "tube",
            consigne: ["Bintou : « Filtre les mines PUIS tire un seul cap. »", "(cat caps pour voir)"],
            preparer: function () {
                return { fichiers: { caps: { droits: "644", contenu: capsAvecMines("suite:mines:8:1", ["sud", "zenith", "nadir", "ouest", "est", "nord"], 2).join("\n") } } };
            },
            man: "shuf",
            solution: "grep -v mine caps | shuf -n 1",
            trous: "grep __ mine caps | shuf -n _",
            question: "Quel maillon enlève les mines, quel maillon tire ?",
            explication: "grep -v mine retire les caps minés, shuf -n 1 en tire un.",
            tube: true,
            inverser: true,
            verifier: V.tire(1, / libre$/),
        },
        {
            competence: "shuf",
            consigne: ["Mandi : « Trois sauts ? Je les connais déjà. »", "Tire trois caps sûrs."],
            preparer: function () {
                return { fichiers: { caps: { droits: "644", contenu: capsAvecMines("suite:mines:8:1", ["sud", "zenith", "nadir", "ouest", "est", "nord"], 2).join("\n") } } };
            },
            man: "shuf",
            solution: "grep -v mine caps | shuf -n 3",
            trous: "grep __ mine caps | shuf -n _",
            question: "Combien de caps garder ?",
            explication: "shuf -n 3 garde trois caps libres, tous différents.",
            tube: true,
            verifier: V.tire(3, / libre$/),
        },
        {
            competence: "shuf",
            consigne: ["Bintou : « Un nombre de 1 à 9 pour la sonde. Sans fichier. »"],
            fichiers: {},
            man: "shuf",
            solution: "shuf -i 1-9 -n 1",
            trous: "shuf -i 1-9 -n _",
            question: "Quelle option fabrique les nombres ?",
            verifier: V.nombres(1, 1, 9),
        },
        {
            competence: "chaine",
            consigne: ["Bintou : « Sans mine ET avec carburant, puis un seul tirage. »"],
            preparer: function () {
                return { fichiers: { caps: { droits: "644", contenu: capsCarburant("suite:mines:8:4").join("\n") } } };
            },
            man: "grep",
            solution: "grep -v mine caps | grep carburant | shuf -n 1",
            trous: "grep __ mine caps | grep _________ | shuf -n _",
            question: "Combien de filtres avant le tirage ?",
            explication: "Trois maillons : deux filtres, puis un tirage.",
            tube: true,
            inverser: true,
            verifier: function (ctx) {
                return ctx.sortie.length === 1 && ctx.sortie[0].indexOf("carburant") !== -1 && ctx.sortie[0].indexOf("mine") === -1;
            },
        },
        {
            competence: "shuf",
            consigne: ["Mandi : « Quelle sonde ? »", "Toi : « Moi-même je l'ignore. »"],
            fichiers: {
                sonde_a: { droits: "644", contenu: "a" },
                sonde_b: { droits: "644", contenu: "b" },
                sonde_c: { droits: "644", contenu: "c" },
            },
            man: "ls",
            solution: "ls | shuf -n 1",
            trous: "ls | shuf -n _",
            question: "Quel maillon liste, quel maillon tire ?",
            verifier: V.lignesEgales(1, ["sonde_a", "sonde_b", "sonde_c"]),
        },
        {
            type: "branche",
            consigne: ["Deux routes dans les débris."],
            options: [
                {
                    titre: "Passage court",
                    dit: "Bintou : « Deux caps au hasard parmi les libres. »",
                    etape: {
                        competence: "tube",
                        consigne: ["Deux caps au hasard parmi les libres."],
                        preparer: function () {
                            return { fichiers: { caps: { droits: "644", contenu: capsAvecMines("suite:mines:8:6", ["nord", "sud", "est", "ouest"], 1).join("\n") } } };
                        },
                        solution: "grep -v mine caps | shuf -n 2",
                        trous: "grep __ mine caps | shuf -n _",
                        question: "Quel filtre, puis combien de caps ?",
                        verifier: V.tire(2, / libre$/),
                    },
                },
                {
                    titre: "Détour",
                    dit: "Mandi : « Un détour. Combien de jours ? »",
                    etape: {
                        competence: "shuf",
                        consigne: ["Tire un nombre de jours de 1 à 9."],
                        fichiers: {},
                        solution: "shuf -i 1-9 -n 1",
                        trous: "shuf -i 1-9 -n _",
                        question: "Quelle option fabrique la plage ?",
                        verifier: V.nombres(1, 1, 9),
                    },
                },
            ],
        },
    ],
});
