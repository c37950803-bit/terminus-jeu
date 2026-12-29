// ============================================================
// Patch sauvegarde : en file:// (double-clic sur le fichier),
// Chrome refuse silencieusement document.cookie, donc la
// sauvegarde du jeu ne s'écrit jamais. Ce shim redirige les
// cookies vers localStorage quand les cookies natifs sont
// bloqués. Si les cookies fonctionnent (http), il ne fait rien.
// ============================================================
(function () {
    // Teste si les vrais cookies fonctionnent
    var cookiesWork = false;
    try {
        document.cookie = "__terminus_probe=1; path=/";
        cookiesWork = document.cookie.indexOf("__terminus_probe=") !== -1;
        document.cookie = "__terminus_probe=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    } catch (e) {
        cookiesWork = false;
    }
    if (cookiesWork) return; // Cookies natifs OK : on ne touche à rien

    // --- Cookies bloqués (file://) : shim vers localStorage ---
    var MEMORY_FALLBACK = null; // si localStorage est indisponible
    function readJar() {
        try {
            return window.localStorage.getItem("__terminus_cookies") || "";
        } catch (e) {
            return MEMORY_FALLBACK || "";
        }
    }
    function writeJar(jar) {
        try {
            window.localStorage.setItem("__terminus_cookies", jar);
        } catch (e) {
            MEMORY_FALLBACK = jar;
        }
    }

    // Récupère d'éventuels anciens cookies natifs (sauvegarde antérieure)
    var legacy = "";
    try { legacy = document.cookie; } catch (e) {}
    if (legacy) {
        var jar = readJar();
        var names = {};
        var items = jar ? jar.split(";") : [];
        for (var i = 0; i < items.length; i++) {
            var eq = items[i].indexOf("=");
            if (eq > 0) names[items[i].slice(0, eq).trim()] = true;
        }
        var add = [];
        var legacyItems = legacy.split(";");
        for (var j = 0; j < legacyItems.length; j++) {
            var it = legacyItems[j].trim();
            var ieq = it.indexOf("=");
            if (ieq > 0 && !names[it.slice(0, ieq).trim()]) add.push(it);
        }
        if (add.length) writeJar(jar ? jar + "; " + add.join("; ") : add.join("; "));
    }

    function setCookie(str) {
        var parts = String(str).split(";");
        var pair = parts.shift() || "";
        var eq = pair.indexOf("=");
        if (eq < 1) return; // pas de nom valide
        var name = pair.slice(0, eq).trim();
        var value = pair.slice(eq + 1);

        // Attributs : seule l'expiration nous intéresse
        var expires = null;
        for (var i = 0; i < parts.length; i++) {
            var attr = parts[i].trim();
            if (/^expires=/i.test(attr)) {
                expires = new Date(attr.slice(8)).getTime() || null;
            } else if (/^max-age=/i.test(attr)) {
                expires = Date.now() + (parseInt(attr.slice(8), 10) || 0) * 1000;
            }
        }

        var jar = readJar();
        var out = [];
        var found = false;
        if (jar) {
            var items = jar.split(";");
            for (var j = 0; j < items.length; j++) {
                var item = items[j].trim();
                var ieq = item.indexOf("=");
                if (ieq < 1) continue;
                var iname = item.slice(0, ieq).trim();
                if (iname === name) {
                    found = true;
                    // Expiration passée => suppression (comme un vrai cookie)
                    if (expires !== null && expires <= Date.now()) continue;
                    out.push(name + "=" + value);
                } else {
                    out.push(item);
                }
            }
        }
        if (!found && (expires === null || expires > Date.now())) {
            out.push(name + "=" + value);
        }
        writeJar(out.join("; "));
    }

    // Remplace document.cookie (le jeu lit dom.cookie avec dom = document)
    try {
        Object.defineProperty(document, "cookie", {
            configurable: true,
            get: function () {
                return readJar();
            },
            set: function (v) {
                setCookie(v);
            }
        });
        console.log("Patch sauvegarde : cookies redirigés vers localStorage (file://).");
    } catch (e) {
        console.warn("Patch sauvegarde : impossible de remplacer document.cookie", e);
    }
})();
