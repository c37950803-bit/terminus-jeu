/*
 * Console de la suite : affichage, saisie, historique, complétion Tab.
 * Le moteur et les missions ne dépendent pas de ce fichier.
 */
var SuiteConsole = (function () {
    var racine = null,
        zone = null,
        champ = null,
        etiquette = null,
        titre = null,
        bouton = null,
        historique = [],
        position = 0,
        demarre = false;

    var AIDE = ["aide", "carnet", "quitter"];

    function construire() {
        if (racine) return;
        racine = document.createElement("div");
        racine.id = "suite";
        racine.className = "suite-cache";
        racine.innerHTML =
            '<header class="suite-entete">' +
            '<span id="suite-titre">Terminus — la suite</span>' +
            '<span id="suite-graine"></span>' +
            '<button type="button" id="suite-fermer" title="Fermer">×</button>' +
            "</header>" +
            '<div id="suite-sortie" class="suite-sortie" role="log" aria-live="polite"></div>' +
            '<form id="suite-forme" class="suite-forme">' +
            '<label id="suite-invite" for="suite-ligne"></label>' +
            '<input id="suite-ligne" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" />' +
            '<button type="submit">Envoyer</button>' +
            "</form>";
        document.body.appendChild(racine);

        zone = racine.querySelector("#suite-sortie");
        champ = racine.querySelector("#suite-ligne");
        etiquette = racine.querySelector("#suite-invite");
        titre = racine.querySelector("#suite-titre");
        racine.querySelector("#suite-fermer").onclick = fermer;
        racine.querySelector("#suite-forme").onsubmit = function (ev) {
            ev.preventDefault();
            envoyer();
        };
        champ.onkeydown = clavier;
        /* Le terminal d'origine écoute les touches sur body et reprend le focus.
           On garde les touches de la suite dans son champ. */
        ["keydown", "keyup", "keypress"].forEach(function (nom) {
            champ.addEventListener(
                nom,
                function (ev) {
                    ev.stopPropagation();
                },
                true
            );
        });

        bouton = document.createElement("button");
        bouton.type = "button";
        bouton.id = "suite-bouton";
        bouton.className = "suite-cache";
        bouton.textContent = "Missions";
        bouton.title = "Rouvrir la suite du jeu";
        bouton.onclick = function () {
            ouvrir();
        };
        document.body.appendChild(bouton);
    }

    function ecrire(texte, classe) {
        var d = document.createElement("div");
        d.className = "suite-ligne suite-" + (classe || "normal");
        d.textContent = texte;
        zone.appendChild(d);
        zone.scrollTop = zone.scrollHeight;
    }

    function majEntete() {
        var c = Session.courant();
        titre.textContent = c.nom ? "Mission " + c.mission + " · " + c.nom + " · étape " + c.etape + "/" + c.total : "Terminus — la suite";
        etiquette.textContent = Session.invite();
    }

    function envoyer() {
        var v = champ.value;
        champ.value = "";
        if (!v.trim()) return;
        historique.push(v);
        position = historique.length;
        ecrire(Session.invite() + " " + v, "commande");
        Session.saisir(v);
        majEntete();
        champ.focus();
        zone.scrollTop = zone.scrollHeight;
    }

    function completer() {
        var v = champ.value;
        if (/\s/.test(v)) return;
        var noms = Object.keys(Commandes.table)
            .concat(AIDE)
            .filter(function (n) {
                return n.indexOf(v) === 0;
            })
            .sort();
        if (!noms.length) return;
        if (noms.length === 1) {
            champ.value = noms[0] + " ";
            return;
        }
        var commun = noms[0];
        noms.forEach(function (n) {
            while (n.indexOf(commun) !== 0) commun = commun.slice(0, -1);
        });
        if (commun.length > v.length) {
            champ.value = commun;
            return;
        }
        ecrire(noms.join("   "), "carnet");
    }

    function clavier(ev) {
        if (ev.key === "ArrowUp") {
            if (position > 0) champ.value = historique[--position];
            ev.preventDefault();
        } else if (ev.key === "ArrowDown") {
            if (position < historique.length - 1) champ.value = historique[++position];
            else {
                position = historique.length;
                champ.value = "";
            }
            ev.preventDefault();
        } else if (ev.key === "Tab") {
            completer();
            ev.preventDefault();
        }
    }

    function ouvrir(numero) {
        construire();
        racine.classList.remove("suite-cache");
        bouton.classList.add("suite-cache");
        Session.brancher(ecrire);
        racine.querySelector("#suite-graine").textContent = "graine " + Alea.courante();
        if (!demarre) {
            demarre = true;
            ecrire("Terminus — la suite. Les mystères du vaisseau, commande après commande.", "titre");
            ecrire("aide : ton objectif · man commande : la notice · carnet : ton progrès", "conseil");
            Session.demarrer(numero);
        }
        majEntete();
        champ.focus();
    }

    function fermer() {
        if (!racine) return;
        racine.classList.add("suite-cache");
        bouton.classList.remove("suite-cache");
    }

    function brancher() {
        construire();
        if (/[?&]suite=1/.test(window.location.search)) ouvrir();
    }

    if (document.body) brancher();
    else document.addEventListener("DOMContentLoaded", brancher);

    return { ouvrir: ouvrir, fermer: fermer };
})();
