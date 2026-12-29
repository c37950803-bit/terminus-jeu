Commandes.ajouter("chmod", {
    man: "chmod [-R] mode cible...",
    texte:
        "Change les droits d'un fichier ou d'un dossier. En lettres : u (toi), g (groupe), o (autres), a (tous), avec + - =. En chiffres : 600, 755, 640.",
    executer: function (args, ctx) {
        var recursif = false,
            reste = [];
        args.forEach(function (a) {
            if (a === "-R") recursif = true;
            else reste.push(a);
        });
        if (reste.length < 2) return { erreur: "chmod : il manque un mode ou une cible" };

        var mode = reste[0],
            cibles = reste.slice(1),
            sortie = [],
            echanges = 0;

        function appliquer(n, droite) {
            var avant = n.droits;
            n.droits = droite;
            if (n.droits !== avant) echanges++;
            if (recursif && n.dossier)
                Object.keys(n.enfants).forEach(function (cle) {
                    appliquer(n.enfants[cle], droite);
                });
        }

        for (var i = 0; i < cibles.length; i++) {
            var r = ctx.fs.marche(cibles[i]);
            if (!r.noeud) {
                sortie.push("chmod : " + cibles[i] + " : fichier introuvable");
                continue;
            }
            if (/^[0-7]{3}$/.test(mode)) appliquer(r.noeud, FS.lettres(mode));
            else {
                var clauses = mode.split(","),
                    droits = r.noeud.droits.split("");
                for (var j = 0; j < clauses.length; j++) {
                    var m = /^([ugoa]*)([+-=])([rwx]*)$/.exec(clauses[j]);
                    if (!m) return { erreur: "chmod : mode invalide " + mode };
                    if (!m[1]) return { erreur: "chmod : précise à qui : u, g, o ou a (par exemple u+r)" };
                    var qui = m[1] || "a",
                        op = m[2],
                        quoi = m[3],
                        classes = [];
                    for (var k = 0; k < qui.length; k++) {
                        if (qui.charAt(k) === "u") classes.push(0);
                        if (qui.charAt(k) === "g") classes.push(1);
                        if (qui.charAt(k) === "o") classes.push(2);
                        if (qui.charAt(k) === "a") classes.push(0, 1, 2);
                    }
                    classes.forEach(function (cl) {
                        for (var b = 0; b < 3; b++) {
                            var lettre = "rwx".charAt(b);
                            var veut = quoi.indexOf(lettre) !== -1;
                            if (op === "+" && veut) droits[cl * 3 + b] = lettre;
                            if (op === "-" && veut) droits[cl * 3 + b] = "-";
                            if (op === "=") droits[cl * 3 + b] = veut ? lettre : "-";
                        }
                    });
                }
                appliquer(r.noeud, droits.join(""));
            }
        }
        if (!echanges && !sortie.length) sortie.push("chmod : rien n'a changé");
        return { sortie: sortie };
    },
});
