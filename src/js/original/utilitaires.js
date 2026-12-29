function addBtn(e, t, n, r, o) {
    var i = dom.El("button");
    return (
        def(t) && (i.className = t),
        def(r) && (i.title = r),
        def(n) && (i.innerHTML = "<span>" + n + "</span>"),
        def(o) && (i.onclick = o),
        e.appendChild(i),
        i
    );
}
function prEl(e, t, n) {
    var r = dom.El(t);
    e.prepend(r);
    var o = typeof n;
    return "string" == o ? (r.className = n) : "object" == o && addAttrs(r, n), r;
}
function addEl(e, t, n) {
    var r = dom.El(t);
    e.appendChild(r);
    var o = typeof n;
    return "string" == o ? (r.className = n) : "object" == o && addAttrs(r, n), r;
}
function span(e, t) {
    return "<span class='" + e + "'>" + t + "</span>";
}
function union(e, t) {
    var n = {};
    for (var r in e) n[r] = e[r];
    for (var r in t) n[r] = t[r];
    return n;
}
function addAttrs(e, t) {
    for (var n in t) t.hasOwnProperty(n) && e.setAttribute(n, t[n]);
    return e;
}
function objToStr(e) {
    return e.toString();
}
function clone(e) {
    if (null == e || "object" != typeof e) return e;
    var t = e.constructor();
    for (var n in e) e.hasOwnProperty(n) && (t[n] = clone(e[n]));
    return t;
}
function d(e, t) {
    return "undefined" == typeof e ? t : e;
}
function rmIdxOf(e, t) {
    return (index = e.indexOf(t)), index === -1 ? null : e.splice(index, 1);
}
function isStr(e) {
    return "string" == typeof e;
}
function isObj(e) {
    return "object" == typeof e;
}
function def(e) {
    return "undefined" != typeof e;
}
function ndef(e) {
    return "undefined" == typeof e;
}
function pushDef(e, t) {
    return "undefined" != typeof e && (t.push(e), !0);
}
function cntUp(e, t) {
    ndef(e[t]) ? (e[t] = 1) : e[t]++;
}
function hdef(e, t, n) {
    ndef(e[t]) && (e[t] = []), e[t].push(n);
}
function randomSort() {
    return 0.5 - Alea.fx();
}
function shuffleStr(e, t) {
    for (
        var n = "!@#$)~_(%^&.abcdefghijklmnopqrstuvwxyz -0123456789"
                .repeat(e.length / 10 + 1)
                .split("")
                .sort(randomSort),
            r = "",
            o = 0;
        o < e.length;
        o++
    )
        r += Alea.fx() > t ? e[o] : n.shift();
    return r;
}
function randomStr(e) {
    var t = ". abcdefghijklmnopqrstuvwxyz -0123456789".repeat(e).split("").sort(randomSort),
        n = t.slice(0, e).join("");
    return n;
}
function Seq() {
    this.function_queue = [];
}
function guess_gettext_mod(e) {
    return (typ = e.split("_")[0]), { decorate: type_decorations[typ] };
}
function var_resolve(e) {
    return (
        (e = e.substring(2, e.length - 2)),
        var_vars_regexp.test(e)
            ? ((vars = JSON.parse(e.match(var_vars_regexp))), (e = e.split(",")[0]))
            : var_vars_regexpbis.test(e)
              ? ((b = e.split(".")), (e = b[0]), (vars = [b[1]]))
              : (vars = []),
        _(e, vars, guess_gettext_mod(e))
    );
}
function _(e, t, n) {
    if (!def(e)) return "";
    ("object" == typeof t && 0 !== t.length) || (t = ["", "", "", ""]), (n = d(n, {}));
    var r;
    if (e in dialog) r = dialog[e];
    else {
        if ((poe && pogen(e), !(n.or && n.or in dialog)))
            return (r = e), t.length > 0 && (r += " " + t.join(" ")), r;
        (e = r), (r = dialog[n.or]);
    }
    for (; var_regexp.test(r); ) r = r.replace(var_regexp, var_resolve);
    return (r = r.printf(t)), n.decorate && (r = n.decorate.printf([r])), r;
}
function Cookie(e, t) {
    (this.name = e), (this.minutes = t);
}
function GameState() {
    (this.params = {}),
        (this.actions = {}),
        (this.cookie = null),
        (this.Event = function (e) {
            state.apply(e.type);
        });
}
function EventTarget() {
    this._listeners = {};
}
function ReturnSequence(e) {
    (this.seq = e), (this.isReturnSequence = !0), (this.idx = 0);
}
function addspace(e) {
    return e + " ";
}
function overide(e) {
    e.preventDefault(), e.stopPropagation();
}
function no_accents(e) {
    return e.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
