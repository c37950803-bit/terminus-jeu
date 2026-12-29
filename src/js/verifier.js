/*
 * Rejoue les missions de la suite avec plusieurs graines.
 * Usage : node outils/verifier.js [nb_graines]
 *
 * Charge les sources de src/ comme le navigateur (sans modules ES),
 * puis joue la suite, branche par branche, en tapant les solutions.
 */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var RACINE = path.dirname(path.dirname(__dirname));
var SRC = path.join(RACINE, "src");

var ORDRE = [
    "js/seedrandom.min.js",
    "js/alea.js",
    "js/commandes-registre.js",
    "js/fichiers.js",
    "js/analyseur.js",
    "js/executeur.js",
    "js/etat.js",
    "js/ls.js",
    "js/cat.js",
    "js/cd.js",
    "js/pwd.js",
    "js/mkdir.js",
    "js/touch.js",
    "js/rm.js",
    "js/cp.js",
    "js/mv.js",
    "js/chmod.js",
    "js/grep.js",
    "js/sort.js",
    "js/shuf.js",
    "js/man.js",
    "js/script.js",
    "js/exit.js",
    "js/competences.js",
    "js/exercices.js",
    "js/rappel.js",
    "js/entrainement.js",
    "js/retroaction.js",
    "js/missions-registre.js",
    "js/verifications.js",
    "js/m01-sas.js",
    "js/m02-controleur.js",
    "js/m03-machines.js",
    "js/m04-passagers.js",
    "js/m05-radio.js",
    "js/m06-soute.js",
    "js/m07-table.js",
    "js/m08-debris.js",
    "js/m09-passerelle.js",
    "js/m10-terminus.js",
    "js/vendeur.js",
    "js/carnet.js",
    "js/session.js",
];

function charger() {
    var memoire = (function () {
        var donnees = {};
        return {
            getItem: function (cle) {
                return Object.prototype.hasOwnProperty.call(donnees, cle) ? donnees[cle] : null;
            },
            setItem: function (cle, valeur) {
                donnees[cle] = String(valeur);
            },
            removeItem: function (cle) {
                delete donnees[cle];
            },
        };
    })();

    var contexte = {
        console: console,
        window: { localStorage: memoire },
        document: { addEventListener: function () {}, body: null },
        setTimeout: setTimeout,
    };
    contexte.globalThis = contexte;
    vm.createContext(contexte);

    ORDRE.forEach(function (nom) {
        var fichier = path.join(SRC, nom);
        if (!fs.existsSync(fichier)) return;
        var code = fs.readFileSync(fichier, "utf8");
        try {
            vm.runInContext(code, contexte, { filename: fichier });
        } catch (e) {
            throw new Error(nom + " : " + e.message);
        }
    });
    return contexte;
}

function signature(vue) {
    if (!vue.etape) return "fin";
    return [vue.mission, vue.index, vue.attente, vue.etape.solution || vue.etape.type].join(":");
}

function jouer(contexte, branche) {
    var sorties = [];
    var vues = {};
    contexte.Session.brancher(function (texte) {
        sorties.push(texte);
    });
    contexte.EtatSuite.recommencer();
    contexte.Session.demarrer(1);

    var etapes = 0,
        faux = 0;
    while (etapes < 400) {
        var vue = contexte.Session.interne();
        if (vue.termine || !vue.etape) break;
        if (vue.mission) vues[vue.mission] = true;

        /* Un mauvais essai sur la première étape de commande : rétroaction testée. */
        if (!vue.attente && faux < 1) {
            contexte.Session.saisir("blabla");
            faux++;
            continue;
        }

        var avant = contexte.Session.interne();
        var indice = signature(avant);
        if (avant.attente === "vendeur") contexte.Session.saisir("1");
        else if (avant.attente === "branche") contexte.Session.saisir(String(branche));
        else if (avant.etape.solution) contexte.Session.saisir(avant.etape.solution);
        else return { ok: false, pourquoi: "étape sans solution", sorties: sorties.slice(-4) };

        var apres = contexte.Session.interne();
        if (indice === signature(apres) && !apres.termine)
            return {
                ok: false,
                pourquoi: "étape bloquée : " + (avant.etape.solution || "menu"),
                mission: avant.mission,
                sorties: sorties.slice(-4),
            };
        etapes++;
    }
    return { ok: true, etapes: etapes, vues: vues };
}

function main() {
    var nombre = parseInt(process.argv[2], 10) || 10;
    var graines = [];
    for (var i = 0; i < nombre; i++) graines.push("TEST" + (i + 1));

    var echecs = 0,
        jouees = 0,
        attendues = 0;

    graines.forEach(function (graine) {
        [1, 2].forEach(function (branche) {
            var contexte = charger();
            if (vm.runInContext("typeof Math.seedrandom", contexte) !== "function") {
                console.error("seedrandom absent : Math.seedrandom introuvable");
                process.exit(2);
            }
            contexte.Alea.definir(graine, false);
            attendues = contexte.Missions.toutes().length;

            var r = jouer(contexte, branche);
            jouees++;
            if (r.ok) {
                var manquantes = [];
                for (var n = 1; n <= attendues; n++) if (!r.vues[n]) manquantes.push(n);
                if (manquantes.length) {
                    echecs++;
                    console.error("ÉCHEC graine " + graine + " branche " + branche + " : missions non atteintes " + manquantes.join(","));
                }
            } else {
                echecs++;
                console.error(
                    "ÉCHEC graine " + graine + " branche " + branche + " mission " + r.mission + " : " + r.pourquoi
                );
                (r.sorties || []).forEach(function (l) {
                    console.error("    " + l);
                });
            }
        });
    });

    console.log(
        jouees + " parties jouées sur " + graines.length + " graines, " + attendues + " missions, " + echecs + " échec(s)."
    );
    process.exit(echecs ? 1 : 0);
}

main();
