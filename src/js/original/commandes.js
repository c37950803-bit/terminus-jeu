var user = { groups: [], name: "", address: "" },
    TESTING = !1,
    ARGT = {
        dir: [0],
        file: [1],
        opt: [2],
        instr: [3],
        var: [4],
        strictfile: [5],
        cmdname: [6],
        filename: [7],
        filenew: [8],
        dirnew: [9],
        pattern: [10],
        msgid: [12],
    },
    global_commands_fu = {},
    global_fireables = { done: [] };
_setupCommand("less", null, [ARGT.strictfile], function (e, t) {
    var n = t.getContext(),
        r = [];
    if (e.length < 1) return n.fire_event(t, "less_no_arg", e, 0), _("cmd_less_no_arg");
    for (var o = 0; o < e.length; o++) {
        var i = n.traversee(e[o]),
            s = i.room;
        if (s) {
            var a = i.item;
            a
                ? a.readable || n.sudo
                    ? (t.push_img(a.picture, { index: r.length }),
                      s.fire_event(t, "less", e, o),
                      a.fire_event(t, "less", e, o),
                      r.push(
                          cmd_done(
                              t,
                              [
                                  [s, 0],
                                  [a, o + 0],
                              ],
                              a.cmd_text.less,
                              "less",
                              e
                          )
                      ))
                    : a.fire_event(t, "unreadable", e, o)
                : (s.fire_event(t, "destination_unreachable", e, o), r.push(_("item_not_exists", e)));
        } else s.fire_event(t, "destination_unreachable", e, o), r.push(_("room_unreachable"));
    }
    return new ReturnSequence(r);
}),
    _lnCommand("cat", "less"),
    _lnCommand("more", "less"),
    _setupCommand("ls", "dir", [ARGT.dir], function (e, t) {
        function n(e, t) {
            var n,
                r = "",
                o = {};
            if (
                ((t = t || { item: "item", people: "people", subroom: "inside-room" }),
                e.children.length > 0 || !e.isRoot)
            ) {
                for (tmpret = "", n = 0; n < e.children.length; n++)
                    (tmpret += span("color-room", e.children[n].toString() + "/") + "\n\t"),
                        e.children[n].picture &&
                            e.children[n].picture.shown_as_item &&
                            (e.children[n].picture.setOneShotRenderClass(t.subroom),
                            (o["room-" + n] = e.children[n].picture));
                r +=
                    _("directions", [
                        "\t" +
                            (e.isRoot ? "" : span("color-room", "..") + " (revenir sur tes pas)\n\t") +
                            tmpret,
                    ]) + "\t\n";
            }
            var i = e.items.filter(function (e) {
                    return !e.people;
                }),
                s = e.items.filter(function (e) {
                    return e.people;
                });
            for (n = 0; n < s.length; n++)
                s[n].picture &&
                    s[n].picture.shown_in_ls &&
                    (s[n].picture.setOneShotRenderClass(t.people), (o["peoples-" + n] = s[n].picture));
            for (
                s.length > 0 &&
                    (r +=
                        _("peoples", [
                            "\t" +
                                s
                                    .map(function (e) {
                                        return span("color-people", e.toString());
                                    })
                                    .join("\n\t"),
                        ]) + "\t\n"),
                    n = 0;
                n < i.length;
                n++
            )
                i[n].picture &&
                    i[n].picture.shown_in_ls &&
                    (i[n].picture.setOneShotRenderClass(t.item), (o["item-" + n] = i[n].picture));
            return (
                i.length > 0 &&
                    (r +=
                        _("items", [
                            "\t" +
                                i
                                    .map(function (e) {
                                        return span(
                                            "color-item" + (e.executable ? " color-executable" : ""),
                                            e.toString()
                                        );
                                    })
                                    .join("\n\t"),
                        ]) + "\t\n"),
                { txt: r, pics: o }
            );
        }
        var r,
            o = t.getContext();
        if (e.length > 0) {
            var i = o.traversee(e[0]).room;
            return i
                ? i.readable || o.sudo
                    ? (0 === i.children.length && 0 === i.items.length
                          ? (prtls = { pics: {}, txt: _("room_empty") })
                          : (prtls = n(i)),
                      (r = i.picture.copy()),
                      r.addChildren(prtls.pics),
                      r.setOneShotRenderClass("room"),
                      t.push_img(r),
                      cmd_done(t, [[i, 0]], prtls.txt, "ls", e))
                    : _("permission_denied") + " " + _("room_unreadable")
                : _("room_unreachable");
        }
        return (
            (prtls = n(o)),
            (r = o.picture.copy()),
            r.addChildren(prtls.pics),
            r.setOneShotRenderClass("room"),
            t.push_img(r),
            cmd_done(t, [[o, 0]], prtls.txt, "ls", e)
        );
    }),
    _setupCommand("cd", "dir", [ARGT.dir], function (e, t) {
        var n = t.getContext();
        if (e.length > 1) return _("cmd_cd_flood");
        if ("-" !== e[0]) {
            if (0 === e.length)
                return (
                    _("cmd_cd_no_args") + (_hasRightForCommand("pwd") ? "\n" + _("cmd_cd_no_args_pwd") : "")
                );
            if ("~" === e[0]) return ($home.previous = n), enterRoom($home, t), _("cmd_cd_home");
            if (".." === e[0])
                return (
                    n.fire_event(t, "cd", e, 0),
                    n.parents.length >= 1
                        ? ((n.parents[0].previous = n), _("cmd_cd_parent", enterRoom(n.parents[0], t)))
                        : _("cmd_cd_no_parent")
                );
            if ("." === e[0]) return t.push_img(img.room_none), _("cmd_cd", enterRoom(n, t));
            var r = n.traversee(e[0]),
                o = r.room;
            return o && !r.item_name
                ? o.executable
                    ? ((o.previous = n), _("cmd_cd", enterRoom(o, t)))
                    : (n.fire_event(t, "cd", e, 0, { unreachable_room: o }), o.cmd_text.cd)
                : (n.fire_event(t, "cd", e, 0, { unreachable_room: o }), _("cmd_cd_failed", e));
        }
        (n.previous.previous = n), enterRoom(n.previous, t);
    }),
    _setupCommand("man", "help", [ARGT.cmdname], function (e, t) {
        return _(
            e.length < 1
                ? "cmd_man_no_query"
                : "man_" + e[0] in dialog
                  ? "man_" + e[0]
                  : "cmd_man_not_found"
        );
    }),
    _setupCommand("help", null, [ARGT.cmdname], function (e, t) {
        ret = _("cmd_help_begin") + "\n";
        for (var n = _getUserCommands(), r = 0; r < n.length; r++)
            ret += "<pre>" + n[r] + "\t</pre>: " + _("help_" + n[r]) + "\n";
        return ret;
    }),
    _setupCommand("exit", null, [], function (e, t) {
        return (
            setTimeout(function () {
                dom.body.innerHTML = _("cmd_exit_html");
            }, 2e3),
            _("cmd_exit")
        );
    }),
    _setupCommand("pwd", null, [], function (e, t) {
        var n = t.getContext();
        return (
            t.push_img(n.picture),
            _(POPREFIX_CMD + "pwd", [n.name])
                .concat("\n")
                .concat(n.intro_text)
        );
    }),
    _setupCommand("cp", null, [ARGT.file, ARGT.filenew], function (e, t) {
        var n = t.getContext();
        if (2 != e.length) return _("incorrect_syntax");
        var r = n.traversee(e[0]),
            o = n.traversee(e[1]);
        if (r.item) {
            if (o.item) return _("tgt_already_exists", [o.item_name]);
            if (o.room)
                return (
                    (nut = r.item.copy(o.item_name)),
                    o.room.addItem(nut),
                    nut.fire_event(t, "cp", e, 1),
                    r.item.fire_event(t, "cp", e, 0),
                    o.room.fire_event(t, "cp", e, 1),
                    cmd_done(
                        t,
                        [
                            [r.item, 0],
                            [nut, 1],
                        ],
                        _("cmd_cp_copied", e),
                        "cp",
                        e
                    )
                );
        }
        return _("cmd_cp_unknown");
    }),
    _setupCommand("mv", null, [ARGT.strictfile, ARGT.file], function (e, t) {
        var n,
            r = t.getContext(),
            o = [],
            i = r.traversee(e[e.length - 1]);
        if (!(i.item_name && e.length > 2)) {
            for (var s, a, u = [], l = 0; l < e.length - 1; l++)
                (n = r.traversee(e[l])),
                    n.room
                        ? n.item && i.room
                            ? ((s = i.item_name && n.item_name !== i.item_name),
                              (a = i.item),
                              i.room.writable
                                  ? n.item_idx > -1 &&
                                    (n.room.writable
                                        ? (a && i.room.removeItemByIdx(i.item_idx),
                                          s && (n.item.name = i.item_name),
                                          n.room.fire_event(t, "mv", [e[l], e[e.length - 1]], 0),
                                          n.room.uid !== i.room.uid
                                              ? (i.room.addItem(n.item),
                                                n.room.removeItemByIdx(n.item_idx),
                                                n.item.fire_event(
                                                    t,
                                                    "mv_outside",
                                                    [e[l], e[e.length - 1]],
                                                    0
                                                ),
                                                "mv" in n.item.cmd_text
                                                    ? o.push(n.item.cmd_text.mv)
                                                    : o.push(_("cmd_mv_done", [e[l], e[e.length - 1]])))
                                              : n.item.fire_event(
                                                    t,
                                                    "mv_local",
                                                    [e[l], e[e.length - 1]],
                                                    0
                                                ),
                                          n.item.fire_event(t, "mv", [e[l], e[e.length - 1]], 0),
                                          s &&
                                              (n.item.fire_event(t, "mv_name", e, 0),
                                              "mv_name" in n.item.cmd_text
                                                  ? o.push(n.item.cmd_text.mv_name)
                                                  : a ||
                                                    o.push(_("cmd_mv_name_done", [e[l], e[e.length - 1]]))),
                                          a && o.push(_("cmd_mv_overwrite_done", [e[l], e[e.length - 1]])),
                                          u.push([n.item, 0]))
                                        : "mv" in n.item.cmd_text
                                          ? o.push(n.item.cmd_text.mv)
                                          : o.push(_("permission_denied") + " " + _("cmd_mv_fixed")))
                                  : o.push(_("permission_denied") + " " + _("cmd_mv_dest_fixed")))
                            : !n[2]
                        : o.push(_("cmd_mv_no_file", [e[l]]));
            return cmd_done(t, u, o.join("\n"), "mv", e);
        }
        return o.push(_("cmd_mv_flood")), o.join("\n");
    }),
    _setupCommand("rm", null, [ARGT.file], function (e, t) {
        var n = t.getContext();
        if (e.length < 1) return _("cmd_rm_miss");
        for (var r, o, i = "", s = 0; s < e.length; s++) {
            var a = n.traversee(e[s]);
            if (((r = a.room), (o = a.item_idx), o > -1)) {
                if (!r.writable) return a.item.cmd_text.rm || _("cmd_rm_invalid");
                var u = r.removeItemByIdx(o);
                u
                    ? (r.fire_event(t, "rm", e, s),
                      (i += "rm" in u.cmd_text ? u.cmd_text.rm + "\n" : _("cmd_rm_done", [e[s]])),
                      u.fire_event(t, "rm", e, s))
                    : (i += _("cmd_rm_failed"));
            }
            return i;
        }
    }),
    _setupCommand("grep", null, [ARGT.pattern, ARGT.strictfile], function (e, t) {
        for (var n = t.getContext(), r = e[0], o = e.slice(1), i = [], s = 0; s < o.length; s++) {
            var a = o[s],
                u = n.traversee(a);
            if (u.item) {
                var l = u.item.cmd_text.less,
                    d = [],
                    c = !1;
                if (u.item.readable || n.sudo) {
                    if (u.item.cmd_text.grep) {
                        var m = "";
                        if (
                            (r.length > 2 &&
                                (r.split(" ").filter(function (e) {
                                    m.length < e.length && (m = e);
                                }),
                                (d = u.item.cmd_text.grep.split(/( |\n)/).filter(function (e) {
                                    return e.length > 1 && e.indexOf(m) >= 0 && m.length > e.length / 2;
                                })),
                                d.length > 0 && ((l = u.item.cmd_text.grep), (c = !0))),
                            u.item.cmd_text.grep_overflow && !c && m.length < 6)
                        ) {
                            i.push(u.item.cmd_text.grep_overflow);
                            continue;
                        }
                    }
                } else u.item.fire_event(t, "unreadable");
                d = l.split("\n");
                var p = d.filter(function (e) {
                    return e.indexOf(r) >= 0;
                });
                p.length > 0 && i.push(p.join("\n"));
            } else i.push(_("item_not_exists", [u.toString()]));
        }
        return i.join("\n");
    }),
    _setupCommand("touch", null, [ARGT.filenew], function (e, t) {
        var n = t.getContext();
        if (e.length < 1) return _("cmd_touch_nothing");
        for (var r = "", o = e.length - 1; o >= 0; o--) {
            if (n.getItemFromName(e[o])) return _("tgt_already_exists", [e[o]]);
            e[o].length > 0 &&
                (n.addItem(new Item(e[o], _("item_intro", [e[o]]))),
                (r += e[o]),
                n.fire_event(t, "touch", e, o));
        }
        return "" === r ? _("cmd_touch_none") : _("cmd_touch_created", [r]);
    }),
    _setupCommand("mkdir", null, [ARGT.dirnew], function (e, t) {
        var n = t.getContext();
        if (1 === e.length) {
            var r = n.traversee(e[0]);
            return r.room.writable
                ? r.item
                    ? _("tgt_already_exists", [e[0]])
                    : (r.room.addPath(new Room(r.item_name, void 0, void 0, { writable: !0 })),
                      n.fire_event(t, "mkdir", e, 0),
                      _("room_new_created", e))
                : _("permission_denied") + " " + _("room_not_writable");
        }
        return _("incorrect_syntax");
    }),
    _setupCommand("unzip", null, [ARGT.file.concat(["*.zip"])], function (e, t) {
        var n = t.getContext();
        if (1 === e.length) {
            var r = n.traversee(e[0]);
            return r.item && r.room.writable
                ? (r.item.fire_event(t, "unzip", e, 0), "")
                : _("item_cmd_unknown", "unzip");
        }
        return _("incorrect_syntax");
    }),
    (PlatformGrid.prototype.check = function (e, t, n, r) {
        var o = this,
            i = !1;
        if (e >= o.range[0][0] && t >= o.range[1][0] && e + n <= o.range[0][1] && t + r <= o.range[1][1]) {
            var s = Math.floor(t / o.y),
                a = Math.floor(e / o.x),
                u = Math.floor((t + r) / o.y),
                l = Math.floor((e + n) / o.x);
            if (s >= 0 && a >= 0 && s < o.matrix.length) {
                i = !0;
                for (var d = s; d <= u; d++) for (var c = a; c <= l; c++) i = i && 0 == o.matrix[d][c];
            }
        }
        return i;
    }),
    (PicLayers.prototype = {
        _setOffset: function (e, t) {
            var n = this,
                r = n.offset_prop,
                o =
                    !r.grid ||
                    r.grid.check(e, t, (100 * n.cont.offsetWidth) / n.cont.parentNode.offsetWidth, 0);
            return (
                !!o &&
                ((n.offset = [e, t]),
                n.cont.setAttribute(
                    "style",
                    r.prop[0] +
                        ":" +
                        n.offset[0] +
                        r.unit[0] +
                        ";" +
                        r.prop[1] +
                        ":" +
                        n.offset[1] +
                        r.unit[1] +
                        ";"
                ),
                (n.cont.className =
                    "layers " +
                    n.image_class +
                    n.othercls +
                    (n.reverseX ? " reverseX" : "") +
                    (n.reverseY ? " reverseY" : "")),
                n.gravity && !n.falling && n.gravity(),
                !0)
            );
        },
        collide: function (e) {
            var t = this,
                n = t.cont.parentNode.offsetWidth,
                r = t.cont.parentNode.offsetHeight,
                o = t.offset[0],
                i = t.offset[1],
                s = (100 * t.cont.offsetHeight) / r,
                a = (100 * t.cont.offsetWidth) / n,
                u = e.offset[0],
                l = e.offset[1],
                d = (100 * e.cont.offsetHeight) / r,
                c = (100 * e.cont.offsetWidth) / n;
            return o < u + c && o + a > u && i < l + d && s + i > l;
        },
        setPlatformGrid: function (e, t) {
            this.offset_prop.grid = new PlatformGrid(e, t || this.offset_prop.range);
        },
        getPlatformGrid: function (e) {
            return this.offset_prop.grid;
        },
        fallTo: function (e, t, n, r) {
            var o,
                i,
                s,
                a,
                u = this,
                l = (u.offset_prop, t[1] < 0);
            if (!u.falling || 0 == t[1]) {
                u.falling = !0;
                var d = function () {
                    (t[0] || t[1]) &&
                        ((o = u.offset[0] + t[0]),
                        (i = u.offset[1] + t[1]),
                        (nowall = u._setOffset(o, i)),
                        (s = 0 != t[0] && Math.sign(t[0]) * o < e[0]),
                        (a = 0 != t[1] && Math.sign(t[1]) * i < e[1]),
                        nowall ||
                            ((nowall = u._setOffset(u.offset[0], i)), nowall && ((t[0] = 0), (s = !1))),
                        nowall ||
                            ((nowall = u._setOffset(o, u.offset[1])), nowall && ((t[1] = 0), (a = !1))),
                        nowall && (a || s)
                            ? setTimeout(d, n)
                            : ((u.falling = !1), r && r(u, o, i), u.gravity && !l && u.gravity()));
                };
                d();
            }
        },
        fallToY: function (e, t, n, r) {
            this.fallTo([this.offset[0], e], [0, t], n, r);
        },
        fallToX: function (e, t, n, r) {
            this.fallTo([e, this.offset[1]], [t, 0], n, r);
        },
        setOffsetProp: function (e) {
            this.offset_prop = union(this.offset_prop, e);
        },
        setOffset: function (e) {
            return this._setOffset(e[0], e[1]);
        },
        setOffsetDelta: function (e, t) {
            var n = this;
            return (t *= n.gravity_coef), n._setOffset(n.offset[0] + e, n.offset[1] + t);
        },
        setOffsetDeltaX: function (e) {
            var t = this;
            return t._setOffset(t.offset[0] + e, t.offset[1]);
        },
        setOffsetDeltaY: function (e) {
            var t = this;
            return (e *= t.gravity_coef), t._setOffset(t.offset[0], t.offset[1] + e);
        },
        setOffsetDeltaXStepped: function (e, t, n, r) {
            var o = this;
            o.fallTo([o.offset[0] + e, o.offset[1]], [t, 0], n, r);
        },
        setOffsetDeltaYStepped: function (e, t, n, r) {
            var o = this;
            (e *= o.gravity_coef), o.fallTo([o.offset[0], o.offset[1] + e], [0, t], n, r);
        },
        getOffset: function () {
            return this.offset;
        },
        getOffsetProp: function () {
            return this.offset_prop;
        },
        update: function () {
            var e = this,
                t = e.cont,
                n = e.onload;
            (t.innerHTML = ""),
                (t.className =
                    "layers " +
                    e.pic.image_class +
                    " " +
                    e.othercls +
                    (e.reverseX ? " reverseX" : "") +
                    (e.reverseY ? " reverseY" : ""));
            var r = addEl(t, "div", { class: "foreground", "aria-hidden": "true" }),
                o = addEl(t, "div", { class: "background", "aria-hidden": "true" });
            e.pic.src &&
                ((addEl(t, "img", {
                    class: "main " + (e.pic.cls || "") + " " + (e.pic.tmpcls || ""),
                    src: e.pic.img_dir + imgRangee(e.pic.src),
                    "aria-hidden": "true",
                }).onload = n),
                delete e.pic.tmpcls);
            var i = 0;
            for (var s in e.pic.children)
                if (e.pic.children.hasOwnProperty(s)) {
                    var a = e.pic.children[s];
                    a.render_as_child(a.index < 0 ? o : r, i + 1) && i++;
                }
        },
    }),
    (Pic.prototype = {
        set: function (e) {
            this.src = e;
        },
        setOneShotRenderClass: function (e) {
            this.tmpcls = e;
        },
        setImgClass: function (e) {
            this.image_class = e;
        },
        copy: function (e) {
            return new Pic(this.src, {
                img_dir: this.img_dir,
                cls: this.cls,
                shown_in_ls: this.shown_in_ls,
                image_class: this.image_class,
                children: clone(this.children),
            });
        },
        addChildren: function (e) {
            for (var t in e) e.hasOwnProperty(t) && (this.children[t] = e[t]);
        },
        setChild: function (e, t, n) {
            var r = !this.children.hasOwnProperty(e);
            return (this.children[e] = isStr(t) ? new Pic(t, union(n, { cls: "livelayer" })) : t), r;
        },
        unsetChild: function (e) {
            delete this.children[e];
        },
        exists: function () {
            return this.src || this.children.length;
        },
        render_as_child: function (e, t) {
            if (this.src) {
                addEl(e, "img", {
                    class: "layer layer-" + t + " " + (this.cls || "") + " " + (this.tmpcls || ""),
                    src: this.img_dir + imgRangee(this.src),
                    "aria-hidden": "true",
                });
                for (var n in this.children)
                    if (this.children.hasOwnProperty(n)) {
                        var r = this.children[n];
                        r.render_as_child(e, t);
                    }
                return delete this.tmpcls, !0;
            }
            return !1;
        },
        render: function (e, t) {
            var n = this;
            if (n.exists()) {
                var r = addEl(e, "div", "layers");
                r.onload = t;
                var o = new PicLayers(n, r, t);
                return o.update(), o;
            }
            return null;
        },
    });
