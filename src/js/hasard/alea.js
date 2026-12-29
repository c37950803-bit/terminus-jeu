/*
 * Alea : seul accès à seedrandom (src/js/vendor/seedrandom.min.js).
 *
 * Deux flux séparés, comme le veut le prompt :
 * - les énigmes : une clé donne un flux stable, seedrandom(graine + ":" + cle) ;
 * - les effets de texte brouillé : un flux à part, remis à zéro à chaque partie,
 *   pour qu'il ne puisse pas influencer une énigme.
 */
var Alea = (function () {
    var graine = "TERMINUS";
    var flux = {};
    var fx = null;

    /* seedrandom.min.js expose Math.seedrandom : {global:false} donne un
       generateur independant, sans toucher a Math.random. */
    function melangeur(cle) {
        if ("function" != typeof Math.seedrandom) {
            console.warn("Alea : seedrandom absent, hasard non reproductible.");
            return Math.random;
        }
        return Math.seedrandom(cle, { global: false });
    }

    function identifiant() {
        return Math.floor(new Math.seedrandom()() * 4294967296)
            .toString(36)
            .toUpperCase();
    }

    function nettoyer(g) {
        return String(g === undefined || g === null ? "" : g)
            .trim()
            .toUpperCase();
    }

    function amorcerFx() {
        fx = melangeur("fx:" + graine);
    }

    /* Fixe la graine. Par défaut, elle est aussi écrite dans localStorage. */
    function definir(g, persister) {
        graine = nettoyer(g) || identifiant();
        flux = {};
        amorcerFx();
        if (persister !== false) {
            try {
                window.localStorage.setItem("terminus_graine", graine);
            } catch (e) {}
        }
        return graine;
    }

    function courante() {
        return graine;
    }

    function nouvelle() {
        return definir(identifiant());
    }

    /* Générateur persistant d'une clé : il avance à chaque appel. */
    function fluxDe(cle) {
        if (!flux[cle]) flux[cle] = melangeur(graine + ":" + cle);
        return flux[cle];
    }

    function valeur(cle) {
        return fluxDe(cle)();
    }

    /* Générateur neuf pour une clé : même suite à chaque appel, même graine. */
    function stable(cle) {
        return melangeur(graine + ":" + cle);
    }

    function entier(cle, min, max) {
        return min + Math.floor(valeur(cle) * (max - min + 1));
    }

    /* Même contrat que Math.random, mais reproductible. */
    function fxValeur() {
        return fx();
    }

    amorcerFx();

    return {
        definir: definir,
        courante: courante,
        nouvelle: nouvelle,
        flux: fluxDe,
        valeur: valeur,
        stable: stable,
        entier: entier,
        fx: fxValeur,
    };
})();
