(function () {
    // Wait for the game to initialize
    function waitForVTerm() {
        if (typeof vt === "undefined" || !vt || !vt.input) {
            setTimeout(waitForVTerm, 200);
            return;
        }
        patchCopyPaste();
    }

    function patchCopyPaste() {
        var input = vt.input;

        // Remove old keydown handler
        input.onkeydown = null;

        // Add new keydown handler that allows Ctrl+C and Ctrl+V
        input.addEventListener(
            "keydown",
            function (e) {
                var n = e.key;

                // Tab and Enter: prevent default (game handles them)
                if (n === "Tab" || n === "Enter") {
                    e.preventDefault();
                    return;
                }

                // Arrow keys with shift: prevent default
                if (n === "ArrowUp" || n === "ArrowDown" || n === "ArrowRight" || n === "ArrowLeft") {
                    if (e.shiftKey) e.preventDefault();
                    return;
                }

                // PageUp/PageDown: blur
                if (n === "PageUp" || n === "PageDown") {
                    window.focus();
                    input.blur();
                    return;
                }

                // Ctrl+C: copy if text selected, otherwise interrupt
                if (e.ctrlKey && n === "c") {
                    var sel = window.getSelection();
                    if (sel && sel.toString()) {
                        // Text selected: let browser copy normally
                        return;
                    }
                    // No selection: terminal interrupt
                    e.preventDefault();
                    vt.show_previous_prompt(vt.get_line() + "^C");
                    vt.msg_idx++;
                    vt.set_line("");
                    return;
                }

                // Ctrl+V: allow native paste (handled by paste event)
                if (e.ctrlKey && n === "v") {
                    return; // Don't prevent default - let paste happen
                }

                // Ctrl+X: path manipulation (remove last segment)
                if (e.ctrlKey && n === "x") {
                    e.preventDefault();
                    var line = vt.get_line();
                    line = line.replace(/\/$/, "");
                    var parts = line.split(" ");
                    var last = parts.pop().split("/");
                    last.pop();
                    if (last.length > 1) last.push("");
                    parts.push(last.join("/"));
                    vt.set_line(parts.join(" "));
                    return;
                }

                // Ctrl+U: clear line
                if (e.ctrlKey && n === "u") {
                    e.preventDefault();
                    vt.set_line("");
                    return;
                }

                // Ctrl+Y, Ctrl+Z: prevent default (keep original behavior)
                if (e.ctrlKey && (n === "y" || n === "z")) {
                    e.preventDefault();
                    return;
                }
            },
            true
        );

        // Remove old keyup handler
        input.onkeyup = null;

        // Add new keyup handler
        var keyState = [null, 0];
        input.addEventListener(
            "keyup",
            function (r) {
                var o = r.key;
                vt.statkey[o] = (vt.statkey[o] || 0) + 1;
                if (keyState[0] === o) keyState[1]++;
                else keyState[1] = 0;
                keyState[0] = o;

                vt.hide_suggestions();

                if (o === "Enter") {
                    r.preventDefault();
                    if (vt.suggestion_selected) {
                        vt.input.value += vt.suggestion_selected;
                        vt.suggestion_selected = 0;
                        vt.make_suggestions();
                        keyState[0] = "Tab";
                    } else {
                        vt.enter();
                    }
                    vt.scrl();
                    return;
                }

                if (o === "Tab" && !r.ctrlKey && !r.altKey) {
                    r.preventDefault();
                    vt.make_suggestions(keyState[1] - 1) || (keyState[1] = 0);
                    vt.scrl();
                    return;
                }

                if (r.ctrlKey) {
                    if (o === "c") {
                        r.preventDefault();
                        var sel = window.getSelection();
                        if (sel && sel.toString()) return; // let browser copy
                        vt.show_previous_prompt(vt.get_line() + "^C");
                        vt.msg_idx++;
                        vt.set_line("");
                        return;
                    }
                    if (o === "u") {
                        r.preventDefault();
                        vt.set_line("");
                        return;
                    }
                    // Ctrl+V: no action needed (paste event handles it)
                    // Ctrl+X: already handled in keydown
                    return;
                }

                if (o === "PageUp" || o === "PageDown") {
                    window.focus();
                    input.blur();
                    return;
                }

                if (o === "ArrowDown") {
                    if (vt.histindex > 0) {
                        vt.histindex--;
                        vt.set_line(vt.history[vt.history.length - 1 - vt.histindex]);
                    }
                    return;
                }

                if (o === "ArrowUp" && vt.histindex < vt.history.length) {
                    var u = vt.history[vt.history.length - 1 - vt.histindex];
                    if (vt.histindex === 0) {
                        var l = vt.get_line();
                        if (l.length > 0 && l !== u) vt.history.push(l);
                    }
                    vt.set_line(u);
                    vt.histindex++;
                    return;
                }
            },
            true
        );

        // Add paste event listener for proper clipboard paste
        input.addEventListener("paste", function (e) {
            e.preventDefault();
            var text = (e.clipboardData || window.clipboardData).getData("text");
            if (text) {
                var currentLine = vt.get_line();
                vt.set_line(currentLine + text);
            }
        });

        console.log("Copy/Paste patch applied!");
    }

    waitForVTerm();
})();
(function () {
    // Patch 3 (v3) : collage au CLIC DROIT, comme dans un terminal Linux.
    // - Clic droit (sans sélection) : ouvre le menu contextuel NATIF avec
    //   « Coller », ciblé sur un champ invisible placé au curseur.
    //   L'API navigator.clipboard.readText() n'est PLUS JAMAIS appelée :
    //   plus aucune demande de permission Chrome (le presse-papiers ne
    //   peut pas être mémorisé en file://, d'où la demande à chaque clic).
    // - Clic du MILIEU : colle la dernière sélection faite dans la page
    //   (comportement « sélection primaire » X11).
    // - Texte sélectionné : le clic droit garde le menu « Copier » natif.
    // - Ctrl+V : collage natif via l'événement paste (aucune permission).
    var helper = null;
    var primaire = "";      // dernière sélection dans la page (sélection primaire)

    function dansLigne(text) {
        if (!text) return;
        if (typeof vt === "undefined" || !vt || !vt.set_line || !vt.get_line) return;
        vt.set_line(vt.get_line() + text);
        if (vt.scrl) vt.scrl();
        if (vt.input && vt.input.focus) {
            try { vt.input.focus(); } catch (e) {}
        }
    }

    function makeHelper() {
        helper = document.createElement("textarea");
        helper.setAttribute("aria-hidden", "true");
        helper.setAttribute("tabindex", "-1");
        helper.style.cssText =
            "position:fixed;width:2px;height:2px;opacity:0.01;border:none;" +
            "padding:0;margin:0;resize:none;overflow:hidden;z-index:9999;";
        document.body.appendChild(helper);
        helper.addEventListener("input", function () {
            var text = helper.value;
            helper.value = "";
            if (text) dansLigne(text);
        });
        helper.addEventListener("blur", function () {
            helper.style.left = "-9999px";
            helper.style.top = "-9999px";
        });
    }

    document.addEventListener("selectionchange", function () {
        var sel = window.getSelection();
        if (sel && sel.toString()) primaire = sel.toString();
    });

    document.addEventListener("mousedown", function (e) {
        if (e.button === 1) {
            // Clic du milieu : coller la sélection primaire (X11)
            e.preventDefault();
            if (primaire) dansLigne(primaire);
            return;
        }
        // Clic droit : rien à faire ici, le menu natif est géré
        // dans le gestionnaire « contextmenu » ci-dessous.
        // (Aucun accès au presse-papiers : zéro permission demandée.)
    });

    document.addEventListener("contextmenu", function (e) {
        var sel = window.getSelection();
        if (sel && sel.toString()) return; // menu natif « Copier »
        // Menu natif « Coller » ciblant le champ invisible : le menu
        // s'affiche (pas de preventDefault) et « Coller » fonctionne
        // sans aucune permission presse-papiers.
        if (!helper) makeHelper();
        helper.value = "";
        helper.style.left = e.clientX + "px";
        helper.style.top = e.clientY + "px";
        helper.focus();
    });

    console.log("Patch collage clic droit v3 (menu natif, zéro permission) appliqué !");
})();
