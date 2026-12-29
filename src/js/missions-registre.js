/*
 * Registre des missions. Ajouter une mission = ajouter un fichier
 * qui appelle Missions.ajouter(...). Le moteur ne les connaît pas.
 */
var Missions = (function () {
    var liste = [];

    function ajouter(mission) {
        liste.push(mission);
        liste.sort(function (a, b) {
            return a.numero - b.numero;
        });
        return mission;
    }

    function obtenir(numero) {
        for (var i = 0; i < liste.length; i++)
            if (liste[i].numero === numero) return liste[i];
        return null;
    }

    function toutes() {
        return liste.slice();
    }

    function derniere() {
        return liste.length ? liste[liste.length - 1].numero : 0;
    }

    return { ajouter: ajouter, obtenir: obtenir, toutes: toutes, derniere: derniere };
})();
