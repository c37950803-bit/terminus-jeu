/*
 * Correction : calcule ce que la graine impose.
 * Jeu d'origine : le fichier qui porte le mot de passe sudo.
 * Suite : le hublot de la mission 1 et les mines de la mission 8.
 * Les clés sont celles des missions et de la pédagogie.
 */
var Correction = (function () {
    var LETTRES_BIGFILES = ["L", "M", "Q", "R", "S", "T", "U", "V", "W"];

    function echapper(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    /* Même mélange que V.melanger dans les missions, clé fixe. */
    function melanger(cle, liste) {
        var h = Alea.stable(cle),
            l = liste.slice();
        for (var i = l.length - 1; i > 0; i--) {
            var t = Math.floor(h() * (i + 1)),
                tmp = l[i];
            l[i] = l[t];
            l[t] = tmp;
        }
        return l;
    }

    /* Fichier du mot de passe sudo, pour une graine donnée. */
    function motDePasse(graine) {
        Alea.definir(graine, false);
        var i = Math.floor(LETTRES_BIGFILES.length * Alea.valeur("original:motdepasse"));
        return {
            lettre: LETTRES_BIGFILES[i],
            fichier: LETTRES_BIGFILES[i] + ".txt",
            commandes: ["cat " + LETTRES_BIGFILES[i] + ".txt", "grep password *"],
        };
    }

    /* Mission 1 : numéro du hublot lisible par les intrus. */
    function hublot(graine) {
        Alea.definir(graine, false);
        var n = Alea.entier("suite:hublot", 1, 3);
        return { numero: n, fichier: "hublot" + n, commande: "chmod o-r hublot" + n };
    }

    /* Mission 8 : caps minés, selon les clés des étapes. */
    function mines(graine) {
        Alea.definir(graine, false);
        function partage(cle, noms, nombre) {
            var ordre = melanger(cle, noms);
            return { mines: ordre.slice(0, nombre), surs: ordre.slice(nombre) };
        }
        return [
            { etape: "Mission 8, étapes 1 et 2", partage: partage("suite:mines:8:1", ["sud", "zenith", "nadir", "ouest", "est", "nord"], 2) },
            { etape: "Mission 8, étape 4", partage: partage("suite:mines:8:4", ["nord", "sud", "est", "ouest"], 1) },
            { etape: "Mission 8, étape 6, passage court", partage: partage("suite:mines:8:6", ["nord", "sud", "est", "ouest"], 1) },
        ];
    }

    function copie(a, b) {
        var o = {},
            k;
        for (k in a) o[k] = a[k];
        for (k in b || {}) o[k] = b[k];
        return o;
    }

    function fichiersTexte(e) {
        var l = Object.keys(e.fichiers || {}).map(function (nom) {
            var d = e.fichiers[nom] || {};
            return nom + (d.dossier ? "/" : "") + " " + (d.droits || "?");
        });
        return l.length ? " (fichiers : " + l.join(", ") + ")" : "";
    }

    /* Solution d'une étape, avec les valeurs tirées à la graine. */
    function etapeHtml(e, graine, prefixe) {
        Alea.definir(graine, false);
        var pas = copie(e, e.preparer ? e.preparer() : null);
        return (
            "<li>" +
            echapper(prefixe || "") +
            echapper((pas.consigne || []).join(" ")) +
            echapper(fichiersTexte(pas)) +
            "<br><strong>Solution : <code>" +
            echapper(pas.solution || "") +
            "</code></strong></li>"
        );
    }

    function rendreMissions(graine) {
        if (typeof Missions === "undefined") return "";
        var html = "<h2>Missions 1 à 10</h2>";
        Missions.toutes().forEach(function (m) {
            html += "<h3>Mission " + m.numero + ". " + echapper(m.nom) + "</h3>";
            if (m.intro) html += "<p>" + echapper(m.intro.join(" ")) + "</p>";
            html += "<ol>";
            (m.etapes || []).forEach(function (pas) {
                if (pas.type === "vendeur") {
                    html +=
                        "<li>" +
                        echapper((pas.consigne || []).join(" ")) +
                        "<br><strong>Réponse : <code>1</code></strong></li>";
                    return;
                }
                if (pas.type === "branche") {
                    html += "<li>" + echapper((pas.consigne || []).join(" ")) + "<ul>";
                    (pas.options || []).forEach(function (o) {
                        html += etapeHtml(o.etape, graine, o.titre + " : ");
                    });
                    html += "</ul></li>";
                    return;
                }
                html += etapeHtml(pas, graine, "");
            });
            html += "</ol>";
        });
        return html;
    }

    function rendre(graine) {
        var r = motDePasse(graine),
            h = hublot(graine),
            m = mines(graine),
            html =
                "<h2>Jeu d'origine</h2>" +
                "<p>Graine <code>" +
                echapper(Alea.courante()) +
                "</code></p>" +
                "<table><tr><th>Énigme</th><th>Réponse</th></tr>" +
                "<tr><td>Mot de passe <code>sudo</code></td><td>fichier <code>" +
                echapper(r.fichier) +
                "</code> : <code>" +
                echapper(r.commandes[0]) +
                "</code> ou <code>" +
                echapper(r.commandes[1]) +
                "</code></td></tr></table>" +
                "<p>Les commandes <code>grep password *</code> et <code>cat</code> restent valables pour toute graine.</p>" +
                "<h2>Suite</h2>" +
                "<table><tr><th>Étape</th><th>Ce que la graine impose</th></tr>" +
                "<tr><td>Mission 1, étape 3 (hublot)</td><td><code>" +
                echapper(h.commande) +
                "</code> (le fichier lisible par les intrus est <code>" +
                echapper(h.fichier) +
                "</code>)</td></tr>";
        m.forEach(function (x) {
            html +=
                "<tr><td>" +
                echapper(x.etape) +
                "</td><td>minés : <code>" +
                echapper(x.partage.mines.join(", ")) +
                "</code> ; libres : <code>" +
                echapper(x.partage.surs.join(", ")) +
                "</code></td></tr>";
        });
        html +=
            "</table>" +
            "<p><code>shuf</code> change à chaque essai (compteur sauvegardé), pour une même graine.</p>" +
            rendreMissions(graine);
        return html;
    }

    function calculer(valeur) {
        var zone = document.getElementById("resultat");
        var g = String(valeur === undefined ? "" : valeur).trim();
        if (!g) {
            zone.innerHTML = '<p class="erreur">Écris une graine.</p>';
            return;
        }
        zone.innerHTML = rendre(g);
    }

    function brancher() {
        var form = document.getElementById("formulaire");
        var champ = document.getElementById("graine");
        if (!form || !champ) return;
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            calculer(champ.value);
        });
        var m = /[?&]graine=([^&]*)/.exec(window.location.search);
        if (m) {
            champ.value = decodeURIComponent(m[1]).replace(/\+/g, " ");
            calculer(champ.value);
        }
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", brancher);
    else brancher();

    return { motDePasse: motDePasse, hublot: hublot, mines: mines, rendre: rendre, calculer: calculer };
})();
