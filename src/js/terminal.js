function VTerm(e, t) {
    var n = this;
    (n.context = t),
        (n.charduration = 10),
        (n.charfactor = {
            char: 1,
            " ": 8,
            " ": 2,
            "!": 10,
            "?": 10,
            ",": 5,
            ".": 8,
            "\t": 2,
            "\n": 10,
            tag: 10,
        }),
        (n.charhtml = { " ": "&nbsp;", "\n": "<br>", "\t": "&nbsp;&nbsp;" }),
        (n.complete_opts = { case: "i", fuzzy: no_accents, humanized: !0 }),
        (n.imgs = {}),
        (n.statkey = {}),
        (n.history = []),
        (n.disabled = {}),
        (n.waiting_fus = []),
        (n.histchecking = !1),
        (n.histindex = 0),
        (n.scrl_lock = !1),
        (n.cmdoutput = !0),
        (n.suggestion_selected = null),
        (n.container = dom.Id(e)),
        (n.monitor = addEl(n.container, "div", "monitor")),
        (n.ghost_monitor = prEl(document.body, "div", "ghost-monitor")),
        (n.notifications = addEl(document.body, "div", "notifications")),
        (n.last_notify = Date.now()),
        addAttrs(n.ghost_monitor, { role: "log", "aria-live": "polite" }),
        (n.inputdiv = addEl(addEl(n.container, "div", "input-container"), "div", "input-div")),
        (n.cmdline = addEl(n.inputdiv, "p", "input")),
        (n.input = addEl(n.cmdline, "input", { size: 80 }));
    var r = addEl(n.cmdline, "div", "belt");
    addAttrs(n.cmdline, { role: "log", "aria-live": "polite" });
    var o = addEl(r, "div", "keys");
    (n.suggestions = addEl(r, "div", "suggest")),
        addAttrs(n.suggestions, {
            role: "log",
            "aria-live": "polite",
            "aria-relevant": "additions removals",
        }),
        (n.btn_clear = addBtn(o, "key", "✗", "Ctrl-U", function (e) {
            n.set_line(""), n.show_suggestions(_getCommands(this.context).map(addspace));
        })),
        (n.btn_tab = addBtn(o, "key", "↹", "Tab", function (e) {
            n.make_suggestions();
        })),
        (n.btn_enter = addBtn(o, "key", "↵", "Enter", function (e) {
            n.enterKey();
        })),
        (n.msg_idx = 0),
        (n.soundbank = {}),
        (n.badge_pic = new Pic("badge.png")),
        (n.timeout = { badge: 3e3, scrl: 100, notification: 4e3 }),
        n.behave();
}
function _setUserName(e) {
    e.length && (user.name = e), state.set("usr", user.name);
}
function _setUserAddress(e) {
    e.length && (user.address = e), state.set("adr", user.address);
}
function _addGroup(e) {
    user.groups.push(e);
}
function _hasGroup(e) {
    return user.groups.indexOf(e) > -1;
}
function _expandArgs(e, t) {
    for (var n, r, o, i, s = [], a = 0; a < e.length; a++)
        if (regexp_str.test(e[a])) s.push(e[a].slice(1, e[a].length - 1));
        else if (regexp_star.test(e[a]))
            if (
                ((roomp = t.pathToRoom(e[a])),
                (n = roomp[0]),
                (r = roomp[1]),
                (i = new RegExp(r.replace(/\./g, "\\.").replace(/\*/g, ".*"))),
                n && r)
            ) {
                o = roomp[2];
                for (var u = [], l = 0; l < n.items.length; l++)
                    i.test(n.items[l].toString()) &&
                        u.push(o + (o.length ? "/" : "") + n.items[l].toString());
                s = s.concat(u.sort());
            } else s.push(e[a]);
        else s.push(e[a]);
    return s;
}
function _validArgs(e, t, n) {
    return "ls" == e || (1 == t.length && ["man", "cd", "mkdir", "less", "touch", "unzip"].indexOf(e) > -1);
}
function commonprefix(e) {
    for (
        var t = e.concat().sort(), n = t[0], r = t[t.length - 1], o = n.length, i = 0;
        i < o && n.charAt(i) === r.charAt(i);

    )
        i++;
    return n.substring(0, i);
}
function _completeArgs(e, t, n, r, o) {
    var i = "~" == n.substring(0, 1) ? $home : r;
    n = n.replace(/\*/g, ".*");
    var s,
        a = [],
        u = e[0],
        l = [ARGT.cmdname].concat(_getCommandSyntax(u));
    if (_argType(l, t, ARGT.cmdname)) {
        var d = _getUserCommands();
        idx = 0;
        for (var c = 0; c < d.length; c++) o(d[c]) && a.push(d[c] + (d[c] == n ? " " : ""));
        return a;
    }
    if (_argType(l, t, ARGT.msgid))
        return Object.keys(dialog)
            .filter(function (e) {
                return e.match("^" + n);
            })
            .slice(0, 20);
    var m = n.split("/");
    for (
        _argType(l, t, ARGT.dir) && 1 == m.length && 0 === m[0].length && a.push(".."), room_num = 0;
        room_num < m.length;
        room_num++
    )
        if ((s = i.can_cd(m[room_num]))) (i = s), room_num === m.length - 1 && (ret = [s.name + "/"]);
        else if (
            room_num == m.length - 1 &&
            (_argType(l, t, ARGT.strictfile) || _argType(l, t, ARGT.file) || _argType(l, t, ARGT.dir))
        ) {
            for (child_num = 0; child_num < i.children.length; child_num++)
                o(i.children[child_num].name, m[room_num]) && a.push(i.children[child_num].name + "/");
            if (_argType(l, t, ARGT.strictfile) || _argType(l, t, ARGT.file))
                for (item_num = 0; item_num < i.items.length; item_num++)
                    o(i.items[item_num].name, m[room_num]) && a.push(i.items[item_num].name);
        }
    return a;
}
function _getCommands(e) {
    var t,
        n = [];
    for (t = 0; t < e.items.length; t++) e.items[t].executable && n.push("./" + e.items[t].name);
    return n.concat(_getUserCommands());
}
function _parse_exec(e, t) {
    var n = e.getContext(),
        r = t[0],
        o = !1;
    "sudo" == t[0] && (t.shift(), (r = t[0]), (o = !0));
    var i = "",
        s = n;
    t.push(t.pop().replace(/\/$/, ""));
    var a = _expandArgs(t.slice(1), s),
        u = null;
    if (r.match(/^(\.\/|\/)/)) {
        var l = s.traversee(r),
            d = l.item,
            s = l.room;
        d &&
            d.executable &&
            (u = function (e, t) {
                return d.exec(e, s, t);
            });
    }
    if ((u || (!o && !_hasRightForCommand(r, s)) || (u = _getCommandFunction(r)), !u))
        return (
            r in s.cmd_text
                ? (s.fire_event(e, r + "_cmd_text", a, 0), (i = s.cmd_text[r]))
                : (s.fire_event(e, "cmd_not_found", a, 0),
                  s.fire_event(e, r + "_cmd_not_found", a, 0),
                  (i = cmd_done(e, [[s, 0]], _("cmd_not_found", [r, s.name]), "cmd_not_found", a))),
            i
        );
    for (var c, m, p = 0; p < a.length; p++)
        if (
            ((c = n.traversee(a[p])),
            (m = c.room),
            m && !c.item && !o && 0 === p && !_hasRightForCommand(r, m))
        )
            return (i = r in m.cmd_text ? m.cmd_text[r] : _("cmd_not_found", [r, m.name]));
    var f = function () {
        o && (n.sudo = !0);
        var t = u(a, e);
        return t ? (i = t) : r in s.cmd_text && (i = s.cmd_text[r]), (n.sudo = !1), i;
    };
    if (!o || n.supass) return (i = f());
    var h = function (e, t) {
        var r = "";
        return "IHTFP" == e ? ((n.supass = !0), (r = f())) : (r = _("room_wrong_password")), r;
    };
    e.ask(_("ask_password"), h, {
        cls: "choicebox passinput",
        disappear: function (e) {
            e();
        },
    });
}
function Command(e, t, n) {
    (this.fu = n), (this.syntax = t), (this.group = e);
}
function _hasRightForCommand(e, t) {
    return !!global_commands_fu[e] && user.groups.indexOf(global_commands_fu[e].group) > -1;
}
function _getUserCommands() {
    return Object.keys(global_commands_fu).filter(_hasRightForCommand);
}
function _argType(e, t, n) {
    return n[0] === e[t][0];
}
function _getCommandFunction(e) {
    return global_commands_fu[e].fu;
}
function _getCommandSyntax(e) {
    return global_commands_fu[e].syntax;
}
function _setupCommand(e, t, n, r) {
    global_commands_fu[e] = new Command(t || e, n, r);
}
function _lnCommand(e, t, n) {
    var r = global_commands_fu[t];
    _setupCommand(e, n || e, r.syntax, r.fu);
}
function global_fire(e) {
    if (global_fireables[e]) for (; (fun = global_fireables[e].shift()); ) fun();
}
function global_fire_done() {
    global_fire("done");
}
function cmd_done(e, t, n, r, o) {
    var i = function () {
        for (var n = 0; n < t.length; n++)
            t[n][0].fire_event(e, r + "_done", o, t[n][1]), global_fire_done();
    };
    return [n, i];
}
function imgRangee(s) { return (/^(loc_|titlescreen)/.test(s) ? "lieux/" : /^item_/.test(s) ? "objets/" : "interface/") + s; }
function Pic(e, t) {
    (this.src = e),
        (t = d(t, {})),
        (this.img_dir = d(t.img_dir, "./img/")),
        (this.cls = t.cls),
        (this.shown_in_ls = d(t.pic_shown_in_ls, !0)),
        (this.shown_as_item = d(t.pic_shown_as_item, !1)),
        (this.image_class = d(t.image_class, "")),
        (this.index = d(t.index, 0)),
        (this.children = t.children || {});
}
function PicLayers(e, t, n) {
    (this.pic = e),
        (this.cont = t),
        (this.onload = n),
        (this.reverseX = !1),
        (this.reverseY = !1),
        (this.image_class = d(e.image_class, "")),
        (this.othercls = ""),
        (this.offset = [0, 0]),
        (this.gravity_coef = 1),
        (this.offset_prop = {
            grid: null,
            val: [0, 0],
            unit: ["%", "%"],
            prop: ["left", "bottom"],
            range: [
                [0, 100],
                [0, 100],
            ],
        });
}
var dom = document;
(dom.Id = dom.getElementById), (dom.El = dom.createElement);
Seq.prototype = {
    then: function (e) {
        this.function_queue.push(e);
    },
    next: function () {
        var e = this;
        return (
            (fu = e.function_queue.shift()),
            !!fu &&
                (fu(function () {
                    e.next();
                }),
                !0)
        );
    },
};
var pogencnt = 0;
dialog || console.log("Before this script, you have to load the script defining the dialog table.");
var POPREFIX_CMD = "cmd_",
    POPREFIX_ROOM = "room_",
    POPREFIX_ITEM = "item_",
    POPREFIX_PEOPLE = "people_",
    POSUFFIX_DESC = "_text",
    PO_NONE = "none",
    PO_NONE_DESC = PO_NONE + POSUFFIX_DESC,
    PO_DEFAULT_ROOM = POPREFIX_ROOM + PO_NONE,
    PO_DEFAULT_ITEM = POPREFIX_ITEM + PO_NONE,
    PO_DEFAULT_ROOM_DESC = POPREFIX_ROOM + PO_NONE_DESC;
String.prototype.printf = function (e) {
    var t = -1;
    return this.replace(/\%[sd]/g, function (n, r) {
        return t++, e[t];
    });
};
var type_decorations = {
        people: '<span class="color-people">%s</span>',
        item: '<span class="color-item">%s</span>',
        room: '<span class="color-room">%s</span>',
        cmd: '<span class="color-cmd">%s</span>',
    },
    poe = "function" == typeof pogen,
    var_regexp = /\{\{\w+(\.\w+|,\[([^,]*(,)?)\])?\}\}/g,
    var_vars_regexp = /\[([^,]*(,)?)\]/g,
    var_vars_regexpbis = /\.(\w+)/;
(Cookie.prototype = {
    parse: function (e) {
        for (var t = null, n = e.split(";"), r = 0; r < n.length; r++) {
            for (var o = n[r]; " " == o.charAt(0); ) o = o.substring(1, o.length);
            if (0 === o.indexOf(this.name)) {
                t = {};
                var i = o.split("=");
                i.shift();
                for (var s = 0; s < i.length; s++) {
                    var a = i[s].split(":");
                    2 == a.length && "undefined" !== a[1] && (t[a[0]] = a[1]);
                }
                break;
            }
        }
        return t;
    },
    check: function () {
        for (var e = dom.cookie.split(";"), t = 0; t < e.length; t++) {
            for (var n = e[t]; " " == n.charAt(0); ) n = n.substring(1, n.length);
            if (0 === n.indexOf(this.name)) return !0;
        }
        return !1;
    },
    stringify: function (e) {
        var t = "";
        for (var n in e) e.hasOwnProperty(n) && (t += n + ":" + e[n] + "=");
        return t;
    },
    read: function () {
        return this.parse(dom.cookie);
    },
    write: function (e) {
        var t = new Date();
        t.setTime(t.getTime() + 60 * this.minutes * 1e3),
            console.log("write cookie", e),
            (dom.cookie =
                this.name + "=" + this.stringify(e) + "; expires=" + t.toGMTString() + "; path=/");
    },
    destroy: function () {
        (this.minutes = -1), this.write("");
    },
}),
    (GameState.prototype = {
        getCurrentRoom: function () {
            return window[this.params[""]];
        },
        saveCookie: function () {
            this.cookie && this.cookie.write(this.params);
        },
        setCurrentRoom: function (e) {
            e.varname && ((this.params[""] = e.varname), this.saveCookie());
        },
        add: function (e, t) {
            this.actions[e] = t;
        },
        set: function (e, t) {
            this.params[e] = t;
        },
        get: function (e, t) {
            return this.params[e];
        },
        applied: function (e) {
            return this.actions[e];
        },
        apply: function (e, t) {
            console.log("apply " + e),
                (this.params[e] = 1),
                e in this.actions && this.actions[e]("undefined" != typeof t && t);
        },
        startCookie: function (e) {
            return (this.cookie = new Cookie(e)), this.cookie.check();
        },
        stopCookie: function (e) {
            this.cookie = null;
        },
        setCookieDuration: function (e) {
            this.cookie.minutes = e;
        },
        loadCookie: function () {
            var e = this.cookie.read();
            if (e) {
                for (var t in e)
                    e.hasOwnProperty(t) && (t in this.actions ? this.apply(t, e[t]) : this.set(t, e[t]));
                return this.saveCookie(), !0;
            }
            return !1;
        },
    }),
    (EventTarget.prototype = {
        addListener: function (e, t) {
            return hdef(this._listeners, e, t), this;
        },
        fire: function (e) {
            if (("string" == typeof e && (e = { type: e }), e.target || (e.target = this), !e.type))
                throw new Error("Event object missing 'type' property.");
            if (this._listeners[e.type] instanceof Array)
                for (var t = this._listeners[e.type], n = 0, r = t.length; n < r; n++) t[n].call(this, e);
            return this;
        },
        removeListener: function (e, t) {
            if (this._listeners[e] instanceof Array)
                for (var n = this._listeners[e], r = 0, o = n.length; r < o; r++)
                    if (n[r] === t) {
                        n.splice(r, 1);
                        break;
                    }
            return this;
        },
    });
var SAFE_BROKEN_TEXT = !0;
VTerm.prototype = {
    setContext: function (e) {
        this.context = e;
    },
    getContext: function () {
        return this.context;
    },
    flash: function (e, t) {
        setTimeout(function () {
            (document.body.className += " flash"),
                setTimeout(function () {
                    document.body.className = document.body.className.replace(/[ ]*flash/, "");
                }, t);
        }, e);
    },
    wait_free: function (e) {
        this.waiting_fus.push(e);
    },
    run_waiting: function () {
        var e = this.waiting_fus.shift();
        e && e(this);
    },
    loop_waiting: function () {
        var e = 0,
            t = this;
        t.waiting_interval ||
            (t.waiting_interval = setInterval(function () {
                t.busy
                    ? (e = 0)
                    : e > 0 && t.waiting_fus.length > 0
                      ? t.run_waiting()
                      : (e++, e > 10 && clearInterval(t.waiting_interval));
            }, 500));
    },
    push_img: function (e, t) {
        if (((t = t || {}), e)) {
            var n = d(t.index, -1);
            this.imgs[n] || (this.imgs[n] = []), this.imgs[d(t.index, -1)].push(e);
        }
        return this;
    },
    unset_img: function () {
        var e = this;
        e.imgs.length > 0 && e.imgs.pop();
    },
    show_img: function (e) {
        e = e || {};
        var t,
            n = this,
            r = d(e.index, -1),
            o = n.imgs[r];
        if (o && o.length > 0)
            for (
                var i = function () {
                        n.scrl(1e3);
                    },
                    s = addEl(n.monitor, "div", "img-container");
                (t = o.shift());

            )
                t.render(s, i);
    },
    epic_img_enter: function (e, t, n, r) {
        var o = this;
        o.scrl_lock = !0;
        var i = addEl(o.monitor, "div", "img-container " + t);
        (pic = new Pic(e)),
            pic.render(i, function () {
                (i.className += " loaded"),
                    setTimeout(function () {
                        (o.scrl_lock = !1), o.scrl(), def(r) && r(vt);
                    }, n);
            });
    },
    clear: function () {
        this.monitor.innerHTML = "";
    },
    muteSound: function () {
        this.mute = !0;
    },
    unmuteSound: function () {
        this.mute = !1;
    },
    muteCommandResult: function () {
        this.cmdoutput = !1;
    },
    unmuteCommandResult: function () {
        this.cmdoutput = !0;
    },
    playSound: function (e) {
        this.mute || this.soundbank.play(e);
    },
    get_line: function () {
        return this.input.value.replace(/\s+/, " ");
    },
    set_line: function (e) {
        this.input.value = e;
    },
    get_cursor_pos: function () {
        return this.input.selectionStart;
    },
    set_cursor_pos: function (e) {
        this.input.selectionStart = e;
    },
    scrl: function (e, t) {
        var n = this,
            r = n.monitor;
        t = d(t, 2);
        var o =
            r.parentNode.offsetTop +
            r.offsetTop +
            r.offsetHeight +
            n.inputdiv.offsetHeight -
            window.pageYOffset -
            window.innerHeight;
        if (o > 0) {
            if (!n.scrl_lock && !def(e)) return window.scrollBy(0, o), !0;
            (e = d(e, 100)),
                t--,
                t > 0 &&
                    setTimeout(function () {
                        n.scrl(0, t);
                    }, e);
        }
    },
    disable_input: function () {
        var e = this;
        return (
            !e.disabled.input &&
            ((e.disabled.input = !0),
            e.btn_clear.setAttribute("disabled", ""),
            e.btn_tab.setAttribute("disabled", ""),
            e.inputdiv.removeChild(e.cmdline),
            !0)
        );
    },
    enable_input: function () {
        var e = this;
        return (
            !!e.disabled.input &&
            ((e.disabled.input = !1),
            e.inputdiv.prepend(e.cmdline),
            e.btn_clear.removeAttribute("disabled"),
            e.btn_tab.removeAttribute("disabled"),
            (e.enterKey = e.enter),
            e.input.focus(),
            !0)
        );
    },
    show_previous_prompt: function (e) {
        addEl(this.monitor, "p", "input").innerText = e;
    },
    _show_chars: function (e, t, n, r, o, i, s, a, u, d) {
        l = n.shift();
        var c = this;
        if (((c.busy = !0), def(l))) {
            var m;
            if ("<" == l) {
                for (var _ = "<"; def(l) && ">" != l; ) (l = n.shift()), (_ += l);
                var p = _.replace(/<([^ ]*).*>/, "$1");
                if ("img" == p) (t.innerHTML += _), c.playSound("tag"), (m = c.charfactor[l]);
                else if ("voice" == p) a = _.replace(/<([^ ]*)[ ]*([^ ]*)\/>/, "$2");
                else {
                    var f = "";
                    for (l = n.shift(); def(l) && ">" != l; ) (f += l), (l = n.shift());
                    t.innerHTML += _ + f;
                }
                c.scrl();
            } else
                c.charfactor.hasOwnProperty(l)
                    ? ((t.innerHTML += c.charhtml[l] ? c.charhtml[l] : l),
                      c.playSound(l),
                      (m = c.charfactor[l]),
                      c.scrl())
                    : ((t.innerHTML += l),
                      c.charfactor["char"] > 0 && u % 3 == 1 && c.playSound(a),
                      (m = c.charfactor["char"]));
            r && c.msg_idx != e
                ? ((SAFE_BROKEN_TEXT || o) && ((t.innerHTML = s), c.scrl()),
                  c.playSound("brokentext"),
                  i && i(),
                  d.cb && d.cb(),
                  (c.busy = !1))
                : setTimeout(function () {
                      c._show_chars(e, t, n, r, o, i, s, a, ++u, d);
                  }, m * c.charduration);
        } else c.playSound("endoftext"), i && i(), d.cb && d.cb(), (c.busy = !1);
    },
    rmCurrentImg: function (e) {
        var t = this;
        setTimeout(function () {
            var e,
                n = t.current_msg.getElementsByClassName("img-container");
            for (e = 0; e < n.length; e++) msg.removeChild(n[e]);
        }, e);
    },
    show_loading_element_in_msg: function (e, t) {
        var n = this;
        t = t || {};
        var r,
            o = d(t.container, n.monitor);
        r = t.el ? t.el : addEl(o, "div", "inmsg");
        var i = d(t.period, 100),
            s = t.duration,
            a = t.finalvalue,
            u = t.callback,
            l = 0,
            c = n.msg_idx,
            m = setInterval(function () {
                n.msg_idx != c
                    ? (clearInterval(m),
                      a && ((r.innerHTML = a), (n.ghostel.innerHTML += " " + a + " ")),
                      u && u())
                    : ((r.innerHTML = e[l % e.length]), l++);
            }, i);
        return (
            s &&
                setTimeout(function () {
                    c == n.msg_idx && n.msg_idx++;
                }, s),
            this
        );
    },
    show_msg: function (e, t) {
        if (def(e)) {
            t = t || {};
            var n,
                r = this;
            (r.busy = !0), r.loop_waiting(), "string" != typeof e && ((n = e[1]), (e = e[0]));
            var o = d(t.el, r.monitor),
                i = d(t.dependant, !0),
                s = d(t.safe, !1),
                a = d(t.direct, !1);
            (r.ghostel = addEl(r.ghost_monitor, "p")),
                (r.current_msg = addEl(o, "p", "msg")),
                1 == e.nodeType
                    ? (r.current_msg.appendChild(e),
                      (r.ghostel.innerHTML = e.outerHTML.replace(/<div class='inmsg'.*><\/div>/, "")),
                      n && n(),
                      t.cb && t.cb(),
                      (r.busy = !1))
                    : ((txt = e.toString()),
                      (txt = txt.replace(/(#[^#]+#)/g, '<i class="hashtag"> $1 </i>')),
                      (txttab = txt.split("")),
                      r.msg_idx++,
                      (txt = txt
                          .replace(/\t/g, "&nbsp;&nbsp;")
                          .replace(/\n/g, "<br>")
                          .replace(/ /g, "&nbsp;")),
                      (r.ghostel.innerHTML = txt
                          .replace(/<div class='inmsg'.*><\/div>/, "")
                          .replace(/(<br>)/g, "<&nbsp;><br>")
                          .replace(/[«»]/g, '"')
                          .replace(/(\.\.\.)/g, "<br>")),
                      a
                          ? ((r.current_msg.innerHTML = txt),
                            n && n(),
                            t.cb && t.cb(),
                            (r.busy = !1),
                            r.scrl())
                          : r._show_chars(r.msg_idx, r.current_msg, txttab, i, s, n, txt, "char", 1, t));
        }
        return this;
    },
    make_suggestions: function (e, t) {
        function n(e, t) {
            var n = new RegExp("^" + o.complete_opts.fuzzy(t), o.complete_opts["case"]);
            return o.complete_opts.fuzzy(e).match(n);
        }
        var r = !0,
            o = this;
        (e = d(e, -1)), (t = d(t, !0)), (o.suggestions.innerHTML = "");
        var i = o.get_line(),
            s = o.input.selectionStart,
            a = [];
        if (((args = i.split(" ")), (o.suggestion_selected = null), args.length > 0)) {
            var u,
                l = 0;
            for (u = 0; u < args.length && ((l += args[u].length + 1), !(l > s)); u++);
            var c = args[u],
                m = [];
            if (c && u > 0) m = _completeArgs(args, u, c, o.context, n);
            else if (args[0].length > 0)
                if (_hasRightForCommand(args[0], user.groups)) m = _completeArgs(args, u, c, o.context, n);
                else {
                    var _ = _getCommands(o.context);
                    u = 0;
                    for (var p = 0; p < _.length; p++) {
                        var f = new RegExp("^" + o.complete_opts.fuzzy(c), o.complete_opts["case"]);
                        _[p].match(f) && m.push(_[p]);
                    }
                }
            else (c = ""), (m = _getCommands(o.context).map(addspace));
            if (0 === m.length)
                o.set_line(i + "?"),
                    setTimeout(function () {
                        o.set_line(i + "??");
                    }, 100),
                    setTimeout(function () {
                        o.set_line(i);
                    }, 200);
            else if (1 == m.length)
                if (t) {
                    var h = c.split("/");
                    (h[h.length - 1] = m[0]),
                        args.splice(u, 1, h.join("/")),
                        o.set_line(args.join(" ").replace("././", "./"));
                } else m[0] == c && o.set_line(i + " "), o.show_suggestions(m);
            else {
                var v = commonprefix(m);
                if (
                    (m.indexOf(v) > -1
                        ? o.set_line(i + " ")
                        : e > -1 &&
                          (e < m.length ? ((a[e] = "select"), (o.suggestion_selected = m[e])) : (r = !1)),
                    v.length > 0 && t)
                ) {
                    var h = c.split("/");
                    (h[h.length - 1] = v), args.splice(u, 1, h.join("/")), o.set_line(args.join(" "));
                }
                o.show_suggestions(m, a);
            }
        }
        return r;
    },
    show_suggestions: function (e, t) {
        (t = t || []),
            (this.suggestions.innerHTML = '<div class="visually-hidden">' + _("Suggestions") + "</div>");
        for (var n = 0; n < e.length; n++) this.show_suggestion(e[n], t[n]);
    },
    show_suggestion: function (e, t) {
        var n = this;
        (n.histindex = 0),
            addBtn(
                n.suggestions,
                t,
                e.replace(/(#[^#]+#)/g, '<i class="hashtag"> $1 </i>'),
                e,
                function (t) {
                    (n.input.value += e),
                        n.argsValid(n.input.value.replace(/\s+$/, "").split(" "))
                            ? n.enter()
                            : n.make_suggestions(-1, !1);
                }
            ),
            n.scrl();
    },
    hide_suggestions: function () {
        this.suggestions.innerHTML = "";
    },
    argsValid: function (e) {
        return _validArgs(e.shift(), e, this.context);
    },
    echo: function (e) {
        var t = this;
        if (def(e))
            if (e.isReturnSequence) {
                if (!e.length()) return;
                for (var n = [], r = 0; r < e.length(); r++)
                    n.push(function () {
                        t.show_img({ index: e.getIdx() }), t.show_msg(e.next(), { cb: n.shift() });
                    });
                n.shift()();
            } else t.show_img(), t.cmdoutput && t.show_msg(e);
    },
    enter: function () {
        var e = this;
        e.playSound("enter");
        var t = e.get_line().replace(/\s+$/, "");
        if (t.length > 0) {
            var n = e.input,
                r = e.monitor;
            (e.monitor = addEl(r, "div", "screen")),
                (e.histindex = 0),
                e.show_previous_prompt(n.value),
                e.history.push(n.value);
            var o = t.split(" ");
            e.echo(_parse_exec(e, o)), e.set_line(""), e.hide_suggestions(), (e.monitor = r);
        }
    },
    enterKey: this.enter,
    behave: function () {
        this.global_behavior(), this.input_behavior();
    },
    global_behavior: function () {
        window.onbeforeunload = function (e) {
            return "Quit the game ?";
        };
    },
    _cmdline_key: function () {},
    input_behavior: function () {
        var e = this,
            t = e.input;
        (dom.body.onkeydown = function (n) {
            if (((n = n || window.event), def(e.battle_scene))) e.battle_scene.onkeydown(n);
            else if (def(e.choose_input)) n.preventDefault();
            else {
                var r = n.key;
                if ("ArrowRight" === r || "ArrowLeft" === r || "ArrowUp" === r || "ArrowDown" === r)
                    n.shiftKey && n.preventDefault();
                else {
                    var o = dom.activeElement;
                    (o && o == t) || (t.focus(), e.scrl()), t.onkeydown(n);
                }
            }
        }),
            (dom.body.onkeyup = function (n) {
                if (((n = n || window.event), def(e.battle_scene))) e.battle_scene.onkeyup(n);
                else if (def(e.choose_input)) e._choose_key(n.key, n);
                else {
                    var r = n.key;
                    if ("ArrowRight" === r || "ArrowLeft" === r || "ArrowUp" === r || "ArrowDown" === r)
                        n.shiftKey && n.preventDefault();
                    else {
                        var o = dom.activeElement;
                        (o && o == t) || (t.focus(), e.scrl()), t.onkeyup(n);
                    }
                }
            });
        var n = [null, 0];
        (t.onkeydown = function (e) {
            var n = e.key;
            return (
                "Tab" === n || "Enter" == n
                    ? overide(e)
                    : e.ctrlKey
                      ? ("c" !== n && "v" !== n && "x" !== n && "y" !== n && "z" !== n) || overide(e)
                      : ("PageUp" !== n && "PageDown" !== n) || (window.focus(), t.blur()),
                ("ArrowUp" !== n && "ArrowDown" !== n) || overide(e),
                !e.defaultPrevented
            );
        }),
            (t.onkeyup = function (r) {
                var o = r.key;
                if (
                    ((vt.statkey[o] = (vt.statkey[o] || 0) + 1),
                    n[0] == o ? n[1]++ : (n[1] = 0),
                    (n[0] = o),
                    e.hide_suggestions(),
                    "Enter" === o)
                )
                    overide(r),
                        e.suggestion_selected
                            ? ((e.input.value += e.suggestion_selected),
                              (e.suggestion_selected = 0),
                              e.make_suggestions(),
                              (n[0] = "Tab"))
                            : e.enter(),
                        e.scrl();
                else if ("Tab" !== o || r.ctrlKey || r.altKey) {
                    if (r.ctrlKey) {
                        if ("c" === o)
                            overide(r),
                                e.show_previous_prompt(e.get_line() + "^C"),
                                e.msg_idx++,
                                e.set_line("");
                        else if ("u" === o) overide(r), e.set_line("");
                        else if ("v" === o || "x" === o) {
                            overide(r);
                            var i = e.get_line();
                            i = i.replace(/\/$/, "");
                            var s = i.split(" "),
                                a = s.pop().split("/");
                            a.pop(),
                                a.length > 1 && a.push(""),
                                s.push(a.join("/")),
                                e.set_line(s.join(" "));
                        }
                    } else if ("PageUp" === o || "PageDown" === o) window.focus(), t.blur();
                    else if ("ArrowDown" === o)
                        e.histindex > 0 &&
                            (e.histindex--, e.set_line(e.history[e.history.length - 1 - e.histindex]));
                    else if ("ArrowUp" === o && e.histindex < e.history.length) {
                        var u = e.history[e.history.length - 1 - e.histindex];
                        if (0 === e.histindex) {
                            var l = e.get_line();
                            l.length > 0 && l !== u && e.history.push(l);
                        }
                        e.set_line(u), e.histindex++;
                    }
                } else overide(r), e.make_suggestions(n[1] - 1) || (n[1] = 0), e.scrl();
                return !r.defaultPrevented;
            });
    },
    badge: function (e, t) {
        var n = this,
            r = addEl(n.notifications, "div", "badge"),
            o = Date.now(),
            i = n.last_notify - o,
            s = 0;
        i > 0 && (s = i);
        var a = s + n.timeout.badge / 2,
            u = s + n.timeout.badge;
        setTimeout(function () {
            n.notifications.removeChild(r);
        }, u),
            setTimeout(function () {
                r.className += " disappear";
            }, a),
            setTimeout(function () {
                n.badge_pic.render(r),
                    (addEl(r, "span", "badge-title").innerHTML = e),
                    (addEl(r, "p", "badge-desc").innerText = t);
            }, s),
            (n.last_notify = o + u);
    },
    notification: function (e) {
        var t = this,
            n = addEl(t.notifications, "div", "notification"),
            r = Date.now(),
            o = t.last_notify - r,
            i = 0;
        o > 0 && (i = o);
        var s = i + t.timeout.notification / 2,
            a = i + t.timeout.notification;
        setTimeout(function () {
            t.notifications.removeChild(n);
        }, a),
            setTimeout(function () {
                n.className += " disappear";
            }, s),
            setTimeout(function () {
                addEl(n, "p").innerHTML = e;
            }, i),
            (t.last_notify = r + a);
    },
    ask_choose: function (e, t, n, r) {
        var o = this,
            i = [],
            s = 0;
        for (
            r = d(r, {}), disabled_choices = d(r.disabled_choices, []), direct = d(r.direct, !1);
            disabled_choices.indexOf(s) > -1;

        )
            s++;
        var a = addEl(o.monitor, "div", "choicebox");
        o.show_msg(e, { direct: direct, el: a, dependant: !1 }),
            o.set_line(""),
            (o.choose_input = addEl(a, "fieldset", "choices"));
        var u = o.disable_input(),
            l = function (e) {
                var t = e.target.getAttribute("idx");
                return (
                    addAttrs(i[s], { checked: "" }),
                    addAttrs(i[t], { checked: "checked" }),
                    (s = t),
                    o.enterKey()
                );
            },
            c = function (e) {
                o._choose_key(e.key, e);
            };
        (o.enterKey = function (e) {
            o.playSound("choiceselect"),
                (o.choose_input.value = t[s]),
                o.show_msg(t[s], { el: a, dependant: !1 }),
                a.removeChild(o.choose_input),
                (o.choose_input = void 0),
                u && o.enable_input(),
                o.show_msg(n(o, s));
        }),
            (o._choose_key = function (e, n) {
                if ("ArrowDown" == e || "ArrowUp" == e || "Tab" == e) {
                    if (
                        (o.playSound("choicemove"),
                        i[s].removeAttribute("checked"),
                        "ArrowDown" == e || (!n.shiftKey && "Tab" == e))
                    )
                        for (s = ++s % i.length; disabled_choices.indexOf(s) > -1; ) s = ++s % i.length;
                    else if ("ArrowUp" == e || (n.shiftKey && "Tab" == e))
                        for (s = --s >= 0 ? s : i.length - 1; disabled_choices.indexOf(s) > -1; )
                            s = --s >= 0 ? s : i.length - 1;
                    addAttrs(i[s], { checked: "checked" }), i[s].focus(), (o.ghostel.innerHTML = t[s]);
                } else "Enter" == e && o.enterKey();
                n.preventDefault();
            });
        for (var m = 0; m < t.length; m++)
            disabled_choices.indexOf(m) == -1
                ? ((cho = addEl(o.choose_input, "div", "choice")),
                  (t[m] = t[m]),
                  i.push(addEl(cho, "input", { type: "radio", name: "choose", idx: m, id: "radio" + m })),
                  addAttrs(i[m], { role: "log", "aria-live": "polite", "aria-relevant": "all" }),
                  (i[m].onclick = l),
                  (i[m].onkeydown = c),
                  addEl(cho, "span", "selectpointer"),
                  (addEl(cho, "label", { for: "radio" + m }).innerHTML = t[m].replace(
                      /(#[^#]+#)/g,
                      '<i class="hashtag"> $1 </i>'
                  )))
                : i.push(null);
        (o.choose_input.onkeydown = c),
            addAttrs(o.choose_input, { value: t[s] }),
            addAttrs(i[s], { checked: "checked" }),
            o.scrl();
    },
    battlescene: function (e, t) {
        var n = this;
        n.set_line("");
        var r = n.monitor,
            o = addEl(r, "div", "battlescene-container");
        (n.battle_scene = addEl(o, "div", "battlescene")), n.disable_input();
        var i = function () {
            n.battle_scene.setAttribute("disabled", !0),
                r.removeChild(o),
                (n.battle_scene = void 0),
                t && t();
        };
        return (
            (n.enterKey = function () {
                console.log("Enter Pressed but Battle Mode");
            }),
            e(vt, n.battle_scene, i)
        );
    },
    ask: function (e, t, n) {
        var r = this;
        r.set_line("");
        var o = n.wait || 0,
            i = n.timeout || null,
            s = addEl(r.monitor, "div", n.cls || "choicebox");
        r.show_msg(
            [
                e,
                function () {
                    setTimeout(function () {
                        var e = addEl(s, "div", "input-wrapper");
                        n.multiline
                            ? (r.answer_input = addEl(e, "textarea", { cols: 78 }))
                            : (r.answer_input = addEl(e, "input", { size: 78 }));
                        var t = addEl(s, "div", "keys");
                        addBtn(t, "key", "↵", "Enter", function (e) {
                            r.enterKey();
                        }),
                            n.value && (r.answer_input.value = n.value),
                            n.placeholder && (r.answer_input.placeholder = n.placeholder),
                            r.answer_input.focus(),
                            (r.answer_input.onkeyup = function (e) {
                                if ("Enter" === e.key)
                                    if (e.ctrlKey || !n.multiline)
                                        r.enterKey(), e.preventDefault(), r.scrl();
                                    else {
                                        var t = r.answer_input.selectionStart,
                                            o = r.answer_input.value.substr(0, t),
                                            i = r.answer_input.value.substr(t);
                                        (r.answer_input.value = o + "\n" + i),
                                            (r.answer_input.selectionStart = t + 1),
                                            (r.answer_input.selectionEnd = t + 1);
                                    }
                            });
                    }, o),
                        i &&
                            setTimeout(function () {
                                r.playSound("choiceselect");
                                var e = r.answer_input.value;
                                (e = t ? t(e) : e), l(), r.echo(e);
                            }, o + i);
                },
            ],
            { el: s, dependant: !1 }
        );
        var a = !r.disabled.input,
            u = null;
        n.disappear &&
            (u = function () {
                s.outerHTML = "";
            }),
            r.disable_input();
        var l = function () {
            r.answer_input.setAttribute("disabled", !0),
                (r.answer_input = void 0),
                n.disappear && n.disappear(u),
                a && r.enable_input();
        };
        r.enterKey = function () {
            r.playSound("choiceselect");
            var e = r.answer_input.value;
            (e = t ? t(e) : e), l(), r.echo(e);
        };
    },
    auto_shuffle_input_msg: function (e, t, n, r, o, i, s) {
        var a = this,
            u = a.msg_idx;
        a.input_operation_interval && clearInterval(a.input_operation_interval);
        var l = 0,
            d = t,
            c = n > t ? 1 : -1,
            m = n * c,
            _ = (n - t) / r;
        (a.input_operation_interval = setInterval(function () {
            a.msg_idx != u
                ? (clearInterval(a.input_operation_interval), a.set_line(""))
                : (d * c < m && l % s == 0 && (d += _), a.shuffle_input_msg(e, d), l++);
        }, o)),
            i &&
                setTimeout(function () {
                    u == a.msg_idx && a.msg_idx++;
                }, i);
    },
    auto_shuffle_input: function (e, t, n, r, o) {
        var i = this,
            s = i.msg_idx;
        i.input_operation_interval && clearInterval(i.input_operation_interval);
        var a = 0,
            u = e;
        (i.input_operation_interval = setInterval(function () {
            i.msg_idx != s
                ? (clearInterval(i.input_operation_interval), i.set_line(""))
                : o
                  ? (a % o == 0 && u++, i.shuffle_input(u, null), a++)
                  : i.shuffle_input(e, t);
        }, n)),
            r &&
                setTimeout(function () {
                    s == i.msg_idx && i.msg_idx++;
                }, r);
    },
    shuffle_input: function (e, t) {
        var n = e + (t ? Math.round(Alea.fx() * (t - e)) : 0);
        this.set_line(randomStr(n));
    },
    shuffle_input_msg: function (e, t) {
        this.set_line(shuffleStr(e, t));
    },
};
