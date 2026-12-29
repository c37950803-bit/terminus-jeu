/*
 * Aides de vérification des missions.
 * Elles ne lisent que le résultat : toute écriture correcte passe.
 */
var V = (function () {
    function sortie(attendu) {
        return function (ctx) {
            return ctx.sortie.join("\n") === attendu.join("\n");
        };
    }

    function lignesEgales(nombre, valides) {
        return function (ctx) {
            if (ctx.sortie.length !== nombre) return false;
            var vus = {};
            for (var i = 0; i < ctx.sortie.length; i++) {
                var l = ctx.sortie[i];
                if (valides && valides.indexOf(l) === -1) return false;
                if (vus[l]) return false;
                vus[l] = true;
            }
            return true;
        };
    }

    function tire(nombre, motif) {
        return function (ctx) {
            if (ctx.sortie.length !== nombre) return false;
            var vus = {};
            for (var i = 0; i < ctx.sortie.length; i++) {
                var l = ctx.sortie[i];
                if (motif && !motif.test(l)) return false;
                if (vus[l]) return false;
                vus[l] = true;
            }
            return true;
        };
    }

    function nombres(nombre, min, max) {
        return function (ctx) {
            if (ctx.sortie.length !== nombre) return false;
            var vus = {};
            for (var i = 0; i < ctx.sortie.length; i++) {
                var v = ctx.sortie[i],
                    n = parseInt(v, 10);
                if (!/^\d+$/.test(v) || n < min || n > max || vus[v]) return false;
                vus[v] = true;
            }
            return true;
        };
    }

    function contient(mot) {
        return function (ctx) {
            return ctx.sortie.join("\n").indexOf(mot) !== -1;
        };
    }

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

    function chiffres(chemin, attendu) {
        return function (ctx) {
            return FS.chiffres(ctx.fs.droits(chemin)) === attendu;
        };
    }

    function aucuneExecution(chemin) {
        return function (ctx) {
            var d = ctx.fs.droits(chemin);
            return d.charAt(2) !== "x" && d.charAt(5) !== "x" && d.charAt(8) !== "x";
        };
    }

    return {
        sortie: sortie,
        lignesEgales: lignesEgales,
        tire: tire,
        nombres: nombres,
        contient: contient,
        melanger: melanger,
        chiffres: chiffres,
        aucuneExecution: aucuneExecution,
    };
})();
