/*
 * Session de la suite : enchaîne les étapes d'une mission.
 * Elle ne connaît ni le récit ni le rendu : elle écrit par `ecrire`.
 */
var Session = (function () {
    var ecrire = function () {};
    var fs = null,
        mission = null,
        etapes = [],
        index = 0,
        etape = null,
        essais = 0,
        attente = null,
        branche = null,
        brancheParent = null,
        termine = false;

    function copie(a, b) {
        var o = {},
            k;
        for (k in a) o[k] = a[k];
        for (k in b || {}) o[k] = b[k];
        return o;
    }

    function dire(texte, classe) {
        ecrire(texte, classe || "normal");
    }

    function direLignes(lignes, classe) {
        (lignes || []).forEach(function (l) {
            dire(l, classe);
        });
    }

    function apprendre(nom) {
        var appris = EtatSuite.drapeau("commandes") || {};
        appris[nom] = true;
        EtatSuite.drapeau("commandes", appris);
    }

    function objectif() {
        if (!etape) return [];
        if (etape.type === "vendeur") return ["Objectif : réponds au Vendeur : tape 1, 2 ou 3."];
        if (etape.type === "branche") return ["Objectif : choisis une branche : tape 1 ou 2."];
        var l = ["Objectif : " + (etape.objectif || etape.consigne.join(" "))];
        if (etape.man) l.push("Commande utile : man " + etape.man);
        return l;
    }

    function totalEtapes() {
        return etapes.length;
    }

    function droitsAvant() {
        var map = {};
        var carte = etape.fichiers || {};
        Object.keys(carte).forEach(function (cle) {
            map[cle] = fs.droits(cle);
        });
        return map;
    }

    function afficherChangements(avant) {
        Object.keys(avant).forEach(function (cle) {
            var apres = fs.droits(cle);
            if (apres && avant[cle] && apres !== avant[cle]) dire(cle + " : " + avant[cle] + " → " + apres, "changement");
        });
    }

    function poser(i) {
        index = i;
        if (i >= etapes.length) return finMission();
        termine = false;
        var brute = etapes[i];
        etape = brute.preparer ? copie(brute, brute.preparer()) : copie(brute);
        fs = FS.creer(etape.fichiers || {});
        fs.cwd = etape.cwd || "/~";
        essais = 0;
        branche = null;
        attente = etape.type === "vendeur" ? "vendeur" : etape.type === "branche" ? "branche" : null;
        dire("");
        direLignes(etape.consigne, etape.type ? "personnage" : "normal");
        if (attente === "vendeur") {
            direLignes(Vendeur.lignes({ options: etape.options }), "menu");
        }
        if (attente === "branche") {
            for (var b = 0; b < etape.options.length; b++) dire("  " + (b + 1) + ") " + etape.options[b].titre, "menu");
        }
    }

    function finDePartie() {
        var b4 = EtatSuite.drapeau("mission_4_branche"),
            b9 = EtatSuite.drapeau("mission_9_branche");
        dire("");
        dire("La Rame se pose : une plaine, deux soleils, aucun panneau.", "titre");
        if (b4 === 1) dire("Bintou : « Tu ne te souvenais plus de moi. Maintenant, tu connais mon nom. »", "personnage");
        else if (b4 === 2) dire("Bintou : « Tu m'as demandé de l'aide. Je m'en souviendrai. »", "personnage");
        if (b9 === 1) dire("Mandi, les yeux fermés : « Tu as lu mon journal. Tu sais pourquoi je m'éteins. »", "personnage");
        else if (b9 === 2) dire("Mandi : « Tu n'as pas ouvert mon journal. Merci. »", "personnage");
        dire("Le Vendeur essaie déjà de vendre tes chaussures à Mandi.", "normal");
        dire("Fin de la suite. Graine : " + Alea.courante() + ".", "titre");
        dire("Tape carnet pour revoir ce que tu sais faire.", "conseil");
    }

    function finMission() {
        termine = true;
        dire("");
        if (mission.entrainement) {
            dire("Entraînement terminé. Retour à la mission 10.", "titre");
            EtatSuite.etat().mission = 10;
            EtatSuite.sauver();
            demarrerMission(Missions.obtenir(10));
            return;
        }
        dire("Mission " + mission.numero + " terminée : " + mission.nom + ".", "titre");
        EtatSuite.drapeau("mission_" + mission.numero, true);
        var suivante = Missions.obtenir(mission.numero + 1);
        if (suivante) {
            EtatSuite.etat().mission = suivante.numero;
            EtatSuite.sauver();
            demarrerMission(suivante);
        } else {
            EtatSuite.etat().mission = mission.numero;
            EtatSuite.sauver();
            if (mission.numero === 10) finDePartie();
            else dire("Tape carnet pour voir ce que tu sais faire, ou quitter pour sortir.", "conseil");
        }
    }

    function demarrerMission(m) {
        if (m.numero === 10 && !m.entrainement && Entrainement.manques().length) {
            dire("");
            dire("Mission 10 : chaque savoir-faire doit d'abord être solide.", "conseil");
            dire("Entraînement ciblé avant d'ouvrir la passerelle.", "personnage");
            m = Entrainement.preparer();
        }
        mission = m;
        EtatSuite.etat().mission = m.numero;
        EtatSuite.sauver();
        var rappels = Rappel.preparer(m);
        etapes = rappels.concat(m.etapes);
        dire("");
        dire("— Mission " + m.numero + ". " + m.nom + " —", "titre");
        direLignes(m.intro, "personnage");
        poser(0);
    }

    function demarrer(numero) {
        EtatSuite.charger();
        var m = Missions.obtenir(numero || EtatSuite.etat().mission || 1) || Missions.obtenir(1);
        demarrerMission(m);
    }

    function reussir() {
        dire(Retroaction.reussite(etape), "reussi");
        if (etape.competence) {
            if (etape.rappel) Rappel.noter(etape.competence);
            if (essais === 0) EtatSuite.ameliorer(etape.competence);
            else if (essais >= 2 && !etape.entrainement) EtatSuite.rabaisser(etape.competence);
            if (!etape.rappel) EtatSuite.marquerVue(etape.competence);
        }
        EtatSuite.noterEtape();
        if (etape.retour && brancheParent !== null) poser(brancheParent);
        else poser(index + 1);
    }

    function echouer(ligne, res) {
        essais++;
        dire(Retroaction.phrase(etape, essais, ligne, res.sortie), essais >= 3 ? "solution" : "conseil");
        if (essais >= 4) dire("Retape la solution pour passer.", "conseil");
    }

    function vendeur(ligne) {
        if (ligne === "1") {
            dire(Vendeur.achete(etape), "personnage");
            if (etape.commande) apprendre(etape.commande);
            poser(index + 1);
            return;
        }
        if (ligne === "2" || ligne === "3") {
            dire(Vendeur.refus(etape, ligne), "personnage");
            return;
        }
        dire("Réponds 1, 2 ou 3.", "conseil");
    }

    function choisirBranche(ligne) {
        var n = parseInt(ligne, 10);
        if (!(n >= 1 && n <= etape.options.length)) {
            dire("Réponds 1 ou 2.", "conseil");
            return;
        }
        var choix = etape.options[n - 1];
        EtatSuite.drapeau("mission_" + mission.numero + "_branche", n);
        dire(choix.dit, "personnage");
        branche = choix.etape;
        brancheParent = index;
        attente = null;
        etape = copie(branche);
        if (branche.preparer) etape = copie(etape, branche.preparer());
        etape.retour = !!choix.retour;
        fs = FS.creer(etape.fichiers || {});
        fs.cwd = etape.cwd || "/~";
        essais = 0;
        direLignes(etape.consigne, "normal");
    }

    function saisir(ligne) {
        var l = String(ligne || "").trim();
        if (!l) return;
        if (l === "aide" || l === "help") {
            direLignes(objectif(), "conseil");
            return;
        }
        if (l === "carnet") {
            direLignes(Carnet.texte(), "carnet");
            return;
        }
        if (termine && l !== "carnet" && l !== "aide" && l !== "quitter") {
            dire("Cette mission est finie. Tape carnet, ou ouvre la suite par le bouton.", "conseil");
            return;
        }
        if (l === "quitter") {
            dire("La session reste ouverte. Tape carnet ou reprends la mission.", "conseil");
            return;
        }
        if (attente === "vendeur") return vendeur(l);
        if (attente === "branche") return choisirBranche(l);

        apprendre(l.split(/\s+/)[0]);
        var avant = droitsAvant();
        var res = Executeur.lancer(l, fs);
        if (res.erreur) {
            dire(res.erreur, "erreur");
        } else {
            direLignes(res.sortie, "sortie");
        }
        if (!res.erreur && etape.verifier({ fs: fs, ligne: l, sortie: res.sortie || [] })) {
            afficherChangements(avant);
            reussir();
        } else {
            echouer(l, res);
        }
    }

    function invite() {
        if (!mission) return "suite>";
        var cwd = fs ? fs.cwd.replace(/^\/~/, "~") : "~";
        return "M" + mission.numero + " " + (index + 1) + "/" + totalEtapes() + " " + cwd + " $";
    }

    function courant() {
        return {
            mission: mission ? mission.numero : null,
            nom: mission ? mission.nom : "",
            etape: index + 1,
            total: totalEtapes(),
        };
    }

    /* Vue interne pour les outils (vérification, correction). */
    function interne() {
        return { etape: etape, attente: attente, index: index, mission: mission && mission.numero, fs: fs, termine: termine };
    }

    return {
        brancher: function (fn) {
            ecrire = fn;
        },
        demarrer: demarrer,
        saisir: saisir,
        invite: invite,
        courant: courant,
        interne: interne,
        objectif: objectif,
    };
})();
