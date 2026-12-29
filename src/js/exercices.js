/*
 * Variantes d'exercices pour le rappel espacé.
 * Chaque tirage dépend de la graine : "rappel:<competence>:<numero>".
 * Une variante n'est jamais identique : autres noms, autres droits.
 */
var Exercices = (function () {
    var NOMS = ["caisse", "fiche", "note", "colis", "registre", "planche", "boite", "carnet"];
    var DROITS = ["644", "600", "640", "444", "755", "700", "666", "750"];

    function tirage(competence, n) {
        return Alea.flux("rappel:" + competence + ":" + n);
    }

    function prendre(h, liste) {
        return liste[Math.floor(h() * liste.length)];
    }

    function nom(h) {
        return prendre(h, NOMS);
    }

    var fabricants = {
        ls_l: function (h, n) {
            var f1 = nom(h),
                f2 = nom(h),
                d1 = prendre(h, DROITS);
            return {
                consigne: ["Incident : un passager veut connaître les droits de " + f1 + ".", "Montre-les en détail."],
                fichiers: (function () {
                    var c = {};
                    c[f1] = { droits: d1, contenu: "x" };
                    c[f2] = { droits: prendre(h, DROITS), contenu: "y" };
                    return c;
                })(),
                solution: "ls -l",
                trous: "ls __",
                question: "Quelle option de ls montre les droits ?",
                explication: "-l affiche les neuf lettres des droits.",
                detail: true,
                verifier: function (ctx) {
                    return /^ls\s+(-l|-la|-al)\b/.test(ctx.ligne) || /\sls\s+-l/.test(ctx.ligne);
                },
            };
        },
        chmod_lettres: function (h, n) {
            var f = nom(h),
                d = prendre(h, ["644", "666", "444", "640"]),
                besoin = prendre(h, [
                    { op: "u+r", dit: "Rends-le lisible à toi seul.", verif: function (x) { return x.charAt(0) === "r"; } },
                    { op: "u+w", dit: "Donne-toi le droit d'écrire.", verif: function (x) { return x.charAt(1) === "w"; } },
                    { op: "o-r", dit: "Retire la lecture aux intrus.", verif: function (x) { return x.charAt(6) !== "r"; } },
                ]);
            return {
                consigne: ["Incident : " + f + " est en droits " + d + ".", besoin.dit],
                fichiers: (function () {
                    var c = {};
                    c[f] = { droits: d, contenu: "x" };
                    return c;
                })(),
                solution: "chmod " + besoin.op + " " + f,
                trous: "chmod __ " + f,
                question: "À qui veux-tu donner ou retirer ce droit ?",
                explication: besoin.op + " change le droit de l'utilisateur ou des autres.",
                verifier: function (ctx) {
                    return besoin.verif(ctx.fs.droits(f));
                },
            };
        },
        dossier_droits: function (h, n) {
            var f = nom(h),
                cas = prendre(h, [
                    { dit: "Ferme le dossier aux intrus : ils ne doivent plus y entrer.", verif: function (d) { return d.charAt(8) !== "x"; }, solution: "chmod o-x", trous: "chmod o-x " },
                    { dit: "Toi seul : tout, les autres : rien.", verif: function (d) { return FS.chiffres(d) === "700"; }, solution: "chmod 700", trous: "chmod 700 " },
                ]);
            return {
                consigne: ["Incident : le dossier " + f + " est ouvert.", cas.dit],
                fichiers: (function () {
                    var c = {};
                    c[f] = { dossier: true, droits: prendre(h, ["755", "777"]) };
                    return c;
                })(),
                solution: cas.solution + " " + f,
                trous: cas.trous + f,
                question: "Sur un dossier, quel droit laisse entrer ?",
                explication: "x sur un dossier permet d'y entrer.",
                verifier: function (ctx) {
                    return cas.verif(ctx.fs.droits(f));
                },
            };
        },
        script: function (h, n) {
            var f = nom(h);
            return {
                consigne: ["Incident : un programme " + f + " attend.", "Lance-le."],
                fichiers: (function () {
                    var c = {};
                    c[f] = { droits: "755", contenu: "Ouverture du sas." };
                    return c;
                })(),
                solution: "./" + f,
                trous: "./__",
                question: "Comment désigne-t-on un fichier du dossier courant ?",
                explication: "./ dit que le programme est ici.",
                verifier: function (ctx) {
                    return new RegExp("^\\./" + f.replace(/\./g, "\\.") + "(\\s|$)").test(ctx.ligne);
                },
            };
        },
        sort: function (h, n) {
            var f = nom(h),
                valeurs = [12, 3, 25, 7, 1];
            for (var i = valeurs.length - 1; i > 0; i--) {
                var t = Math.floor(h() * (i + 1)),
                    tmp = valeurs[i];
                valeurs[i] = valeurs[t];
                valeurs[t] = tmp;
            }
            var attendu = valeurs
                .slice()
                .sort(function (a, b) {
                    return a - b;
                })
                .map(String);
            return {
                consigne: ["Incident : les mesures de " + f + " sont en désordre.", "Range-les du plus petit au plus grand."],
                fichiers: (function () {
                    var c = {};
                    c[f] = { droits: "644", contenu: valeurs.join("\n") };
                    return c;
                })(),
                solution: "sort -n " + f,
                trous: "sort __ " + f,
                question: "Quelle option compare les nombres ?",
                explication: "-n trie par nombre, pas comme du texte.",
                verifier: function (ctx) {
                    return ctx.sortie.join("|") === attendu.join("|");
                },
            };
        },
        tube: function (h, n) {
            var f = nom(h),
                attendu = ["2 ferme", "1 ouvert", "3 fin"];
            return {
                consigne: ["Incident : la radio de " + f + " crache du bruit.", "Garde les lignes sans BZZZ."],
                fichiers: (function () {
                    var c = {};
                    c[f] = { droits: "644", contenu: ["BZZZ", "2 ferme", "BZZZ", "1 ouvert", "3 fin"].join("\n") };
                    return c;
                })(),
                solution: "cat " + f + " | grep -v BZZZ",
                trous: "cat " + f + " | grep __ BZZZ",
                question: "Quelle option de grep enlève le motif ?",
                explication: "-v garde les lignes qui ne contiennent pas le motif.",
                verifier: function (ctx) {
                    return ctx.sortie.join("|") === attendu.join("|");
                },
            };
        },
        chaine: function (h, n) {
            var a = nom(h),
                b = nom(h);
            if (b === a) b = a + "2";
            var attendu = ["bleu", "rouge", "vert"];
            return {
                consigne: ["Incident : deux fiches se contredisent.", "Fusionne " + a + " et " + b + ", sans doublon."],
                fichiers: (function () {
                    var c = {};
                    c[a] = { droits: "644", contenu: "bleu\nrouge" };
                    c[b] = { droits: "644", contenu: "rouge\nvert" };
                    return c;
                })(),
                solution: "cat " + a + " " + b + " | sort -u",
                trous: "cat " + a + " " + b + " | sort __",
                question: "Quelle option enlève les doublons ?",
                explication: "-u garde une seule fois chaque ligne.",
                verifier: function (ctx) {
                    return ctx.sortie.join("|") === attendu.join("|");
                },
            };
        },
        shuf: function (h, n) {
            var f = nom(h);
            return {
                consigne: ["Incident : il faut tirer deux cartes de " + f + ".", "Mélange, puis garde-en deux."],
                fichiers: (function () {
                    var c = {};
                    c[f] = { droits: "644", contenu: "1\n2\n3\n4\n5\n6" };
                    return c;
                })(),
                solution: "shuf -n 2 " + f,
                trous: "shuf __ 2 " + f,
                question: "Quelle option garde un nombre de lignes ?",
                explication: "-n 2 garde deux lignes après le mélange.",
                verifier: function (ctx) {
                    if (ctx.sortie.length !== 2) return false;
                    var vus = {};
                    for (var i = 0; i < 2; i++) {
                        var v = ctx.sortie[i];
                        if (!/^[1-6]$/.test(v) || vus[v]) return false;
                        vus[v] = true;
                    }
                    return true;
                },
            };
        },
        chmod_chiffres: function (h, n) {
            var f = nom(h),
                cible = prendre(h, ["600", "640", "755", "700", "400", "444"]),
                phrase = {
                    600: "toi tout, les autres rien",
                    640: "toi tout, le groupe lit, les autres rien",
                    755: "toi tout, les autres lisent et entrent",
                    700: "toi tout, les autres rien",
                    400: "toi seul, en lecture",
                    444: "tout le monde lit, personne n'écrit",
                }[cible];
            return {
                consigne: ["Incident : " + f + " doit passer en « " + phrase + " ».", "Donne le mode en chiffres."],
                fichiers: (function () {
                    var c = {};
                    c[f] = { droits: prendre(h, ["666", "777", "644"]), contenu: "x" };
                    return c;
                })(),
                solution: "chmod " + cible + " " + f,
                trous: "chmod ___ " + f,
                question: "r vaut 4, w vaut 2, x vaut 1. Quelle somme pour chaque personne ?",
                explication: cible + " : trois chiffres, un par personne.",
                verifier: function (ctx) {
                    return FS.chiffres(ctx.fs.droits(f)) === cible;
                },
            };
        },
    };

    function pour(competence, n) {
        var fabrique = fabricants[competence];
        if (!fabrique) return null;
        var e = fabrique(tirage(competence, n), n);
        e.competence = competence;
        e.rappel = true;
        e.cwd = "~";
        e.man = "";
        return e;
    }

    return { pour: pour, disponible: function (c) { return !!fabricants[c]; } };
})();
