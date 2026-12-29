function PlatformGrid(e, t) {
    var n = (t[0][1] - t[0][0]) / e[0].length,
        r = (t[1][1] - t[1][0]) / e.length;
    (this.matrix = e), (this.x = n), (this.y = r), (this.range = t);
}
function getObjUID(e) {
    return cntUp(global_uid, e, 0), e.substr(0, 4) + global_uid[e];
}
function File(e, t, n) {
    (n = n || {}),
        (this.executable = d(n.executable, !1)),
        (this.readable = d(n.readable, !0)),
        (this.writable = d(n.writable, !1)),
        (this.picture = new Pic(t, n)),
        (this.cmd_event = {}),
        (this.cmd_text = {}),
        (this.name = e),
        (this.uid = n.uid || getObjUID(n.poid || e)),
        (this.poprefix = n.poprefix),
        EventTarget.call(this);
}
function Item(e, t, n, r) {
    (r = r || {}),
        (r.poprefix = d(r.poprefix, POPREFIX_ITEM)),
        File.call(this, e, n, r),
        (this.cmd_text = { less: t ? t : _(PO_DEFAULT_ITEM) }),
        (this.room = null),
        r.poid && this.setPo(r.poid, r.povars);
}
function People(e, t, n, r) {
    (r = r || {}),
        (r.poprefix = d(r.poprefix, POPREFIX_PEOPLE)),
        Item.call(this, e, t, n, r),
        (this.people = !0);
}
function Room(e, t, n, r) {
    (r = r || {}),
        (r.executable = d(r.executable, !0)),
        File.call(this, d(e, _(PO_DEFAULT_ROOM, [])), n, r),
        (this.parents = []),
        (this.previous = this),
        (this.children = []),
        (this.items = []),
        (this.isRoot = !0),
        (this.intro_text = d(t, _(PO_DEFAULT_ROOM_DESC))),
        (this.starter_msg = null),
        (this.enter_callback = null),
        (this.leave_callback = null),
        (this.suggestions = []);
}
function newRoom(e, t, n) {
    var r = POPREFIX_ROOM + e,
        o = new Room(
            _(r, [], { or: PO_DEFAULT_ROOM }),
            _(r + POSUFFIX_DESC, [], { or: PO_DEFAULT_ROOM_DESC }),
            t,
            n
        );
    return (
        (o.varname = "$" + e),
        (o.poid = r),
        o.picture.setImgClass(o.varname.replace("$", "room-")),
        (window[o.varname] = o),
        o
    );
}
function enterRoom(e, t) {
    var n = t.getContext();
    return (
        (!n && e.hasParent(n)) || n.doLeaveCallbackTo(e),
        t.setContext(e),
        state.setCurrentRoom(e),
        "function" == typeof e.enter_callback && e.enter_callback(e, t),
        [e.toString(), e.intro_text]
    );
}
var global_uid = {};
(File.prototype = union(EventTarget.prototype, {
    toString: function () {
        return this.name;
    },
    chmod: function (e) {
        return (
            (this.readable = d(e.read, this.readable)),
            (this.executable = d(e.exec, this.readable)),
            (this.writable = d(e.write, this.readable)),
            this
        );
    },
    setReadable: function (e) {
        return (this.readable = d(e.read, this.readable)), this;
    },
    setWritable: function (e) {
        return (this.writable = d(e.write, this.readable)), this;
    },
    setExecutable: function (e) {
        return (this.executable = d(e.exec, this.readable)), this;
    },
    getName: function () {
        return this.name;
    },
    setName: function (e) {
        return (this.name = e), this;
    },
    getPic: function () {
        return this.picture;
    },
    setPic: function (e) {
        this.picture.set(e);
    },
    unsetCmdEvent: function (e) {
        return delete this.cmd_event[e], this;
    },
    setCmdEvent: function (e, t) {
        return (this.cmd_event[e] = t || e), this;
    },
    setCmdEvents: function (e) {
        for (var t in e) e.hasOwnProperty(t) && this.setCmdEvent(t, e[t]);
        return this;
    },
    setCmdText: function (e, t) {
        return (this.cmd_text[e] = t), this;
    },
    unsetCmdText: function (e) {
        return delete this.cmd_text[e], this;
    },
    addState: function (e, t) {
        return (e = this.uid + e), this.addListener(e, state.Event), state.add(e, t), this;
    },
    addStates: function (e) {
        if (isObj(e))
            for (var t in e)
                e.hasOwnProperty(t) &&
                    ((name = this.uid + t), this.addListener(name, state.Event), state.add(name, e[t]));
        else
            console.error(
                "addStates shall receive a dictionnary {} as argument, if you want to declare only on state us addState"
            );
        return this;
    },
    apply: function (e) {
        return this.fire(this.uid + e), this;
    },
})),
    (Item.prototype = union(File.prototype, {
        addPicMod: function (e, t, n) {
            var r = new Pic(t, n);
            return this.picture.setChild(e, r), this;
        },
        rmPicMod: function (e, t) {
            return this.picture.unsetChild(e, newpic), this;
        },
        copy: function (e) {
            var t = new Item(e);
            return (
                (t.picture = this.picture.copy()),
                (t.cmd_text = clone(this.cmd_text)),
                (t.valid_cmds = clone(this.valid_cmds)),
                (t.cmd_event = clone(this.cmd_event)),
                (t._listeners = clone(this._listeners)),
                (t.room = this.room),
                (t.people = this.people),
                (t.poprefix = this.poprefix),
                t
            );
        },
        setExecFunction: function (e) {
            this.exec_function = e;
        },
        unsetExecFunction: function () {
            this.exec_function = void 0;
        },
        exec: function (e, t, n) {
            var r = this;
            return (
                this.fire_event(n, "exec", e),
                this.exec_function
                    ? this.exec_function(this, e, t, n)
                    : cmd_done(n, [[r, 0]], "", "exec", e)
            );
        },
        setPo: function (e, t) {
            return (
                (this.poid = this.poprefix + e),
                (this.povars = t),
                (this.name = _(this.poid, t)),
                (this.cmd_text.less = _(this.poid + POSUFFIX_DESC, t)),
                this
            );
        },
        checkTextIdx: function (e) {
            return dialog.hasOwnProperty(this.poid + POSUFFIX_DESC + e);
        },
        setTextIdx: function (e, t) {
            return (
                (this.cmd_text.less = _(this.poid + POSUFFIX_DESC + e, t, {
                    or: this.poid + POSUFFIX_DESC,
                })),
                this
            );
        },
        setPoDelta: function (e) {
            return (
                "string" == typeof e ? (this.poid += e) : (this.povars = e),
                (this.name = _(this.poid, this.povars)),
                (this.cmd_text.less = _(this.poid + POSUFFIX_DESC, this.povars)),
                this
            );
        },
        fire_event: function (e, t, n, r) {
            var o = null,
                i = { term: e, room: this.room, item: this, arg: def(r) ? n[r] : null, args: n, i: r };
            if (
                (t in this.cmd_event && (console.log(this.uid + " EVENT " + t), (o = this.cmd_event[t])), o)
            ) {
                var s = "function" == typeof o ? o(i) : o;
                s && (console.log(this.uid + " FIRE " + s), this.fire(this.uid + s));
            }
        },
        disappear: function () {
            this.room.removeItemByName(this.name);
        },
        moveTo: function (e) {
            return this.room.removeItemByName(this.name), e.addItem(this), this;
        },
    })),
    (People.prototype = Item.prototype);
var regexp_str = /^['"].*['"]$/,
    regexp_star = /.*\*.*/,
    global_spec = {};
Room.prototype = union(File.prototype, {
    fire_event: function (e, t, n, r, o) {
        o = d(o, {});
        var i = null,
            s = { term: e, room: this, arg: def(r) ? n[r] : null, args: n, i: r, ct: o };
        if (
            (o.hasOwnProperty("unreachable_room")
                ? o.unreachable_room.name in global_spec &&
                  t in global_spec[o.unreachable_room.name] &&
                  (i = global_spec[o.unreachable_room.name][t])
                : t in this.cmd_event && (i = this.cmd_event[t]),
            i)
        ) {
            var a = "function" == typeof i ? i(s) : i;
            a && this.fire(this.uid + a);
        }
    },
    setIntroText: function (e) {
        return (this.intro_text = e), this;
    },
    addCommand: function (e) {
        return this.suggestions.push(e), this;
    },
    removeCommand: function (e) {
        rmIdxOf(this.suggestions, e);
    },
    checkTextIdx: function (e) {
        return dialog.hasOwnProperty(this.poid + POSUFFIX_DESC + e);
    },
    setTextIdx: function (e, t) {
        return (
            (this.intro_text = _(this.poid + POSUFFIX_DESC + e, t, { or: this.poid + POSUFFIX_DESC })), this
        );
    },
    setEnterCallback: function (e) {
        return (this.enter_callback = e), this;
    },
    setLeaveCallback: function (e) {
        return (this.leave_callback = e), this;
    },
    getStarterMsg: function (e) {
        return (
            (e = e || ""),
            this.starter_msg
                ? e + this.starter_msg
                : e +
                  _(POPREFIX_CMD + "pwd", [this.name])
                      .concat("\n")
                      .concat(this.intro_text)
        );
    },
    setStarterMsg: function (e) {
        return (this.starter_msg = e), this;
    },
    addItem: function (e) {
        return pushDef(e, this.items), (e.room = this), this;
    },
    newItem: function (e, t, n) {
        (n = d(n, {})), (n.poid = d(n.poid, e));
        var r = new Item("", "", t, n);
        return this.addItem(r), r;
    },
    newPeople: function (e, t, n) {
        (n = d(n, {})), (n.poid = d(n.poid, e));
        var r = new People("", "", t, n);
        return this.addItem(r), r;
    },
    newItemBatch: function (e, t, n, r) {
        var o = [];
        r = d(r, {});
        for (var i = 0; i < t.length; i++)
            (r.poid = e), (r.povars = [t[i]]), (o[i] = new Item("", "", n, r)), this.addItem(o[i]);
        return o;
    },
    removeItemByIdx: function (e) {
        return e == -1 ? null : this.items.splice(e, 1)[0];
    },
    removeItemByName: function (e) {
        return (idx = this.idxItemFromName(e)), this.removeItemByIdx(idx);
    },
    hasItem: function (e, t) {
        return (t = t || []), (idx = this.idxItemFromName(_(POPREFIX_ITEM + e, t))), idx > -1;
    },
    removeItem: function (e, t) {
        return (
            (t = t || []), (idx = this.idxItemFromName(_(POPREFIX_ITEM + e, t))), this.removeItemByIdx(idx)
        );
    },
    hasPeople: function (e, t) {
        return (t = t || []), (idx = this.idxItemFromName(_(POPREFIX_PEOPLE + e, t))), idx > -1;
    },
    removePeople: function (e, t) {
        return (
            (t = t || []),
            (idx = this.idxItemFromName(_(POPREFIX_PEOPLE + e, t))),
            this.removeItemByIdx(idx)
        );
    },
    idxItemFromName: function (e) {
        return this.items.map(objToStr).indexOf(e);
    },
    idxChildFromName: function (e) {
        return this.children.map(objToStr).indexOf(e);
    },
    getItemFromName: function (e) {
        return (idx = this.idxItemFromName(e)), idx == -1 ? null : this.items[idx];
    },
    getItem: function (e) {
        return this.getItemFromName(_("item_" + e));
    },
    getChildFromName: function (e) {
        return (idx = this.children.map(objToStr).indexOf(e)), idx == -1 ? null : this.children[idx];
    },
    hasChild: function (e) {
        return (idx = this.children.map(objToStr).indexOf(e.name)), idx == -1 ? null : this.children[idx];
    },
    addPath: function (e, t) {
        return (
            def(e) &&
                !this.hasChild(e) &&
                (this.children.push(e), d(t, !0) && (e.parents.push(this), (e.isRoot = !1))),
            this
        );
    },
    doLeaveCallbackTo: function (e) {
        if (((t = this), t.uid === e.uid));
        else if (t.parents.length) {
            var n = t.parents[0];
            "function" == typeof t.leave_callback && t.leave_callback(), n && n.doLeaveCallbackTo(e);
        }
    },
    hasParent: function (e, t) {
        t = d(t, !1);
        for (var n = !1, r = this.parents, o = 0; o < (t ? r.length : r.length ? 1 : 0); o++)
            n = r[o].uid == e.uid || n || r[o].hasParent(e);
        return n;
    },
    removeParentPath: function (e) {
        rmIdxOf(this.parents, e);
    },
    removePath: function (e) {
        rmIdxOf(this.children, e) && rmIdxOf(e.parents, this);
    },
    setOutsideEvt: function (e, t) {
        return (global_spec[this.name][e] = t), this;
    },
    unsetOutsideEvt: function (e) {
        return delete global_spec[this.name][e], this;
    },
    can_cd: function (e) {
        if ("~" === e) return $home;
        if (".." === e) return this.parents[0];
        if ("." === e) return this;
        if (e && e.indexOf("/") == -1)
            for (var t = this.children, n = 0; n < t.length; n++) if (e === t[n].toString()) return t[n];
        return null;
    },
    traversee: function (e) {
        var t = this.pathToRoom(e),
            n = {};
        if (
            ((n.room = t[0]),
            (n.item_name = t[1]),
            (n.item_idx = -1),
            n.room && ((n.room_name = n.room.name), n.item_name))
        )
            for (i = 0; i < n.room.items.length; i++)
                if (n.item_name === n.room.items[i].toString()) {
                    (n.item = n.room.items[i]), (n.item_idx = i);
                    break;
                }
        return n;
    },
    pathToRoom: function (e) {
        for (
            var t = e.split("/"), n = this, r = null, o = !0, i = "", s = 0;
            s < t.length - 1 && n && n.executable;
            s++
        )
            (n = n.can_cd(t[s])), n && (i += (s > 0 ? "/" : "") + t[s]);
        return (
            n &&
                ((r = t[t.length - 1]),
                (o = n.can_cd(r)),
                o && ((n = o), (i += (s > 0 ? "/" : "") + r + "/"), (r = null))),
            [n, r, i]
        );
    },
});
