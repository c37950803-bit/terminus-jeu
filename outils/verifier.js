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

var RACINE = path.dirname(__dirname);
var SRC = path.join(RACINE, "src");

var ORDRE = [
    "js/vendor/seedrandom.min.js",
    "js/hasard/alea.js",
    "js/commandes/commandes-registre.js",
    "js/moteur/fichiers.js",
    "js/moteur/analyseur.js",
    "js/moteur/executeur.js",
    "js/moteur/etat.js",
    "js/commandes/ls.js",
    "js/commandes/cat.js",
    "js/commandes/cd.js",
    "js/commandes/pwd.js",
    "js/commandes/mkdir.js",
    "js/commandes/touch.js",
    "js/commandes/rm.js",
    "js/commandes/cp.js",
    "js/commandes/mv.js",
    "js/commandes/chmod.js",
    "js/commandes/grep.js",
    "js/commandes/sort.js",
    "js/commandes/shuf.js",
    "js/commandes/man.js",
    "js/commandes/script.js",
    "js/commandes/exit.js",
    "js/pedagogie/competences.js",
    "js/pedagogie/exercices.js",
    "js/pedagogie/rappel.js",
    "js/pedagogie/entrainement.js",
    "js/pedagogie/retroaction.js",
    "js/missions/missions-registre.js",
    "js/missions/verifications.js",
    "js/missions/m01-sas.js",
    "js/missions/m02-controleur.js",
    "js/missions/m03-machines.js",
    "js/missions/m04-passagers.js",
    "js/missions/m05-radio.js",
    "js/missions/m06-soute.js",
    "js/missions/m07-table.js",
    "js/missions/m08-debris.js",
    "js/missions/m09-passerelle.js",
    "js/missions/m10-terminus.js",
    "js/interface/vendeur.js",
    "js/interface/carnet.js",
    "js/moteur/session.js",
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
