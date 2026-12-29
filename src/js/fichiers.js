/*
 * Arbre de fichiers virtuel avec droits.
 * Un noeud : { nom, dossier, droits: "rw-r--r--", contenu, enfants }.
 * Les droits sont gardes en 9 lettres, comme ls -l les affiche.
 * Le dossier personnel s'appelle "~". Le terminal demarre dedans.
 */
var FS = (function () {
    function lettres(digits) {
        var d = String(digits),
            out = "";
        for (var i = 0; i < 3; i++) {
            var n = parseInt(d.charAt(i), 10);
            if (isNaN(n)) n = 0;
            out += (n & 4 ? "r" : "-") + (n & 2 ? "w" : "-") + (n & 1 ? "x" : "-");
        }
        return out;
    }

    function chiffres(droits) {
        var out = "";
        for (var i = 0; i < 3; i++) {
            var t = droits.substr(i * 3, 3);
            out += (t.charAt(0) === "r" ? 4 : 0) + (t.charAt(1) === "w" ? 2 : 0) + (t.charAt(2) === "x" ? 1 : 0);
        }
        return out;
    }

    function mode(texte) {
        if (/^[0-7]{3}$/.test(String(texte))) return lettres(texte);
        return /^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(String(texte)) ? String(texte) : null;
    }

    function noeud(nom, dossier, droits, contenu) {
        return {
            nom: nom,
            dossier: !!dossier,
            droits: mode(droits) || (dossier ? "rwxr-xr-x" : "rw-r--r--"),
            contenu: contenu === undefined ? "" : String(contenu),
            enfants: {},
        };
    }

    function normaliser(chemin) {
        var c = String(chemin || "");
        return /^~(\/|$)/.test(c) ? "/~" + c.slice(1) : c;
    }

    function morceaux(chemin) {
        return String(chemin || "")
            .split("/")
            .filter(function (p) {
                return p.length > 0 && p !== ".";
            });
    }

    function creer(carte) {
        var racine = noeud("/", true, "755");
        var fs = { cwd: "/~", arbre: racine };
        racine.enfants["~"] = noeud("~", true, "755");

        fs.marche = function (cheminBrut) {
            var chemin = normaliser(cheminBrut);
            var parts = /^\//.test(chemin)
                ? []
                : morceaux(fs.cwd);
            parts = parts.concat(morceaux(chemin));
            var pile = [];
            for (var i = 0; i < parts.length; i++) {
                if (parts[i] === "..") pile.pop();
                else pile.push(parts[i]);
            }
            var courant = racine,
                parent = null;
            for (var j = 0; j < pile.length; j++) {
                if (!courant.dossier) return { erreur: "ce n'est pas un dossier" };
                var suivant = courant.enfants[pile[j]];
                parent = courant;
                if (!suivant) return { absent: true, parent: parent, nom: pile[j], absolu: "/" + pile.join("/") };
                courant = suivant;
            }
            parent = pile.length > 1 ? (function () {
                var p = racine;
                for (var k = 0; k < pile.length - 1; k++) p = p.enfants[pile[k]];
                return p;
            })() : racine;
            return { noeud: courant, parent: parent, nom: pile.length ? pile[pile.length - 1] : "/", absolu: "/" + pile.join("/") };
        };

        fs.existe = function (chemin) {
            return !!fs.marche(chemin).noeud;
        };
        fs.droits = function (chemin) {
            var r = fs.marche(chemin);
            return r.noeud ? r.noeud.droits : null;
        };
        fs.chiffres = function (chemin) {
            var d = fs.droits(chemin);
            return d ? chiffres(d) : null;
        };
        fs.lire = function (chemin) {
            var r = fs.marche(chemin);
            return r.noeud && !r.noeud.dossier ? r.noeud.contenu : null;
        };
        fs.peut = function (chemin, quoi) {
            var r = fs.marche(chemin);
            if (!r.noeud) return false;
            var i = quoi === "r" ? 0 : quoi === "w" ? 1 : 2;
            return r.noeud.droits.charAt(i) === quoi;
        };
        fs.ecrire = function (chemin, contenu) {
            var r = fs.marche(chemin);
            if (r.noeud) {
                r.noeud.contenu = String(contenu);
                return true;
            }
            if (r.absent && r.parent && r.parent.dossier) {
                r.parent.enfants[r.nom] = noeud(r.nom, false, "644", contenu);
                return true;
            }
            return false;
        };
        fs.ajouter = function (chemin, dossier, droits, contenu) {
            chemin = normaliser(chemin);
            var partes = morceaux(chemin);
            var abs = /^\//.test(chemin);
            var courant = abs ? racine : racine.enfants["~"];
            for (var i = 0; i < partes.length - 1; i++) {
                if (!courant.enfants[partes[i]]) courant.enfants[partes[i]] = noeud(partes[i], true, "755");
                courant = courant.enfants[partes[i]];
            }
            var nom = partes[partes.length - 1];
            var n = noeud(nom, dossier, droits, contenu);
            if (courant.enfants[nom] && courant.enfants[nom].dossier) n.enfants = courant.enfants[nom].enfants;
            courant.enfants[nom] = n;
            return n;
        };
        fs.supprimer = function (chemin) {
            if (chemin === "/~" || chemin === "/" || chemin === "~") return false;
            var partes = morceaux(normaliser(chemin));
            var abs = /^\//.test(chemin);
            var courant = abs ? racine : racine.enfants["~"];
            for (var i = 0; i < partes.length - 1; i++) {
                courant = courant.enfants[partes[i]];
                if (!courant) return false;
            }
            var nom = partes[partes.length - 1];
            if (!courant.enfants[nom]) return false;
            delete courant.enfants[nom];
            return true;
        };
        fs.liste = function (chemin) {
            var r = fs.marche(chemin);
            if (!r.noeud || !r.noeud.dossier) return null;
            return Object.keys(r.noeud.enfants)
                .sort()
                .map(function (n) {
                    return r.noeud.enfants[n];
                });
        };
        fs.copier = function (source, cible) {
            var r = fs.marche(source);
            if (!r.noeud) return false;
            var copie = JSON.parse(JSON.stringify(r.noeud));
            var d = fs.marche(cible);
            if (d.noeud && d.noeud.dossier) {
                d.noeud.enfants[copie.nom] = copie;
                return true;
            }
            if (d.absent && d.parent) {
                copie.nom = d.nom;
                d.parent.enfants[d.nom] = copie;
                return true;
            }
            return false;
        };
        fs.afficher = function (chemin) {
            var parts = morceaux(chemin === undefined ? fs.cwd : chemin);
            return parts.length ? "/" + parts.join("/") : "/";
        };
        return fs;
    }

    return {
        normaliser: normaliser,
        creer: function (carte) {
            var fs = creer(null);
            Object.keys(carte || {}).forEach(function (chemin) {
                var def = carte[chemin] || {};
                fs.ajouter(chemin, !!def.dossier, def.droits, def.contenu);
            });
            return fs;
        },
        lettres: lettres,
        chiffres: chiffres,
        mode: mode,
        morceaux: morceaux,
    };
})();
