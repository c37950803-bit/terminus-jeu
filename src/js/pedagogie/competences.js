/*
 * Les savoir-faire travaillés par la suite.
 * Chaque mission en introduit un ; les rappels les font revenir.
 */
var Competences = (function () {
    var liste = {
        ls_l: {
            nom: "lire les droits avec ls -l",
            commandes: ["ls"],
            exercice: true,
        },
        chmod_lettres: {
            nom: "changer les droits en lettres",
            commandes: ["chmod", "ls"],
            exercice: true,
        },
        dossier_droits: {
            nom: "régler les droits d'un dossier",
            commandes: ["chmod", "cd", "ls"],
            exercice: true,
        },
        script: {
            nom: "lancer un script avec ./",
            commandes: ["chmod", "./"],
            exercice: true,
        },
        chmod_chiffres: {
            nom: "régler les droits en chiffres",
            commandes: ["chmod"],
            exercice: true,
        },
        sort: {
            nom: "trier avec sort",
            commandes: ["sort", "cat"],
            exercice: true,
        },
        tube: {
            nom: "enchaîner deux commandes avec un tube",
            commandes: ["grep", "sort", "cat"],
            exercice: true,
        },
        shuf: {
            nom: "tirer au hasard avec shuf",
            commandes: ["shuf", "sort"],
            exercice: true,
        },
        chaine: {
            nom: "écrire une chaîne de trois maillons",
            commandes: ["grep", "sort", "cat"],
            exercice: true,
        },
    };

    function nom(cle) {
        return liste[cle] ? liste[cle].nom : cle;
    }

    function cles() {
        return Object.keys(liste);
    }

    return { liste: liste, nom: nom, cles: cles };
})();
