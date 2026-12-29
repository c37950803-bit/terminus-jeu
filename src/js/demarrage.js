function app_loaded() {
    start_game();
}
function getTime() {
    var e = new Date();
    return e.getHours() + "h" + e.getMinutes();
}
function learn(e, t, n) {
    "string" == typeof t && (t = [t]),
        n ||
            global_fireables.done.push(function () {
                for (var n = 0; n < t.length; n++)
                    e.badge(_("you_learn", [t[n]]), _("you_learn_desc", [t[n]])), e.playSound("learned");
            });
}
function unlock(e, t, n) {
    n ||
        global_fireables.done.push(function () {
            e.playSound("unlocked"), e.badge(_("you_unlock", [t]), _("you_unlock_desc", [t]));
        });
}
function mesg(e, t, n) {
    if (!t) {
        n = n || {};
        var r = function () {
            setTimeout(function () {
                vt.show_msg(
                    '<div class="mesg">' +
                        _("msg_from", [n.user || "????", n.tty || "???", getTime()]) +
                        "\n" +
                        e +
                        "</div>",
                    { direct: !0 }
                );
            }, n.timeout || 0);
        };
        n.ondone ? global_fireables.done.push(r) : r();
    }
}
function ondone(e) {
    global_fireables.done.push(e);
}
function success(e, t, n) {
    n ||
        global_fireables.done.push(function () {
            e.playSound("success"), e.badge(_(t + "_success_title"), _(t + "_success_text"));
            var n = t + "_congrat_mesg";
            n in dialog && mesg(_(n));
        });
}
/* Place le mot de passe dans le fichier designe par la graine de la partie. */
function poserMotDePasse() {
    var idx = Math.floor(lettres_bigfiles.length * Alea.valeur("original:motdepasse"));
    // Un seul fichier porte le mot de passe, meme si la fonction est rappelee.
    $bigfiles.forEach(function (e) {
        "password = IHTFP" === e.cmd_text["grep"] && e.unsetCmdText("grep");
    });
    $bigfiles[idx].setCmdText("grep", "password = IHTFP");
    (window.bigfile_motdepasse = lettres_bigfiles[idx]),
        console.log("Mot de passe dans " + lettres_bigfiles[idx] + ".txt (graine " + Alea.courante() + ")");
}
/* Graine de la partie : reprise de la sauvegarde, ou nouvelle graine. */
function fixerGraine(charge) {
    var graine = charge ? state.get("graine") : null;
    graine = def(graine) && "" !== graine ? Alea.definir(graine) : Alea.nouvelle();
    state.set("graine", graine);
    state.cookie && state.saveCookie();
    poserMotDePasse();
    var texte = _("graine_affichee", [graine]),
        el = document.getElementById("graine");
    el && (el.textContent = texte);
    def(vt) && vt.notification(texte);
    return graine;
}
function start_game() {
    var e = state.startCookie(cookie_version),
        t = [_("cookie_yes"), _("cookie_no")];
    e && t.unshift(_("cookie_yes_load"));
    var n = function (t, n) {
        t.muteSound();
        var r = !1,
            charge = !!(e && 0 === +n);
        if (
            (pogencnt > 0 && t.show_msg(_("pogen_alert", pogencnt)),
            n - (e ? 1 : 0) <= 0
                ? (state.setCookieDuration(10080), 0 == n && (r = state.loadCookie()))
                : state.stopCookie(),
            fixerGraine(charge),
            t.clear(),
            t.setContext(state.getCurrentRoom()),
            r)
        )
            t.unmuteSound(),
                t.notification(_("game_loaded")),
                t.show_msg(t.context.getStarterMsg(_("welcome_msg", [user.name]) + "\n")),
                t.enable_input();
        else {
            t.muteCommandResult(),
                state.cookie && t.notification(_("save_on")),
                music.play("preload");
            var o = new Seq();
            o.then(function (e) {
                t.unmuteSound(),
                    t.ask(
                        _("prelude_text"),
                        function (e) {
                            user.judged = _("user_judged-" + Math.min(5, Math.round(e.length / 20)));
                        },
                        {
                            cls: "mystory",
                            disappear: function (t) {
                                t(), e();
                            },
                        }
                    );
            }),
                o.then(function (e) {
                    t.ask(
                        user.judged + "\n" + _("username_prompt"),
                        function (t) {
                            _setUserName(t), e();
                        },
                        {
                            placeholder: user.name,
                            cls: "megaprompt",
                            disappear: function (e) {
                                e();
                            },
                            wait: 500,
                        }
                    );
                }),
                o.then(function (e) {
                    t.ask(
                        _("useraddress_prompt"),
                        function (t) {
                            _setUserAddress(t), e();
                        },
                        {
                            placeholder: user.address,
                            cls: "megaprompt",
                            disappear: function (e) {
                                e(), t.flash(0, 800);
                            },
                            wait: 500,
                        }
                    );
                }),
                o.then(function (e) {
                    t.muteSound(),
                        t.show_loading_element_in_msg(["_", " "], {
                            duration: 800,
                            finalvalue: " ",
                            callback: e,
                        });
                }),
                o.then(function (e) {
                    t.show_msg([_("gameintro_text_initrd"), e], {});
                }),
                o.then(function (e) {
                    (loadel = dom.Id("initload")),
                        t.show_loading_element_in_msg(["/'", "'-", " ,", "- "], {
                            el: loadel,
                            finalvalue: "<span class='color-ok'>" + _("gameintro_ok") + "</span>",
                            duration: 800,
                            callback: e,
                        });
                }),
                o.then(function (e) {
                    t.show_msg([_("gameintro_text_domainname"), e]);
                }),
                o.then(function (e) {
                    (loadel = dom.Id("domainsetup")),
                        t.show_loading_element_in_msg(["/'", "'-", " ,", "- "], {
                            el: loadel,
                            finalvalue: "<span class='color-ok'>" + _("gameintro_ok") + "</span>",
                            duration: 800,
                            callback: e,
                        });
                }),
                o.then(function (e) {
                    t.show_msg([_("gameintro_text_fsck"), e]);
                }),
                o.then(function (e) {
                    (loadel = dom.Id("initfsck")),
                        t.show_loading_element_in_msg(["/'", "'-", " ,", "- "], {
                            el: loadel,
                            finalvalue: "<span class='color-pass'>" + _("gameintro_pass") + "</span>",
                            duration: 800,
                            callback: e,
                        });
                }),
                o.then(function (e) {
                    t.show_msg([_("gameintro_text_terminus"), e]);
                }),
                o.then(function (e) {
                    t.show_msg(_("gamestart_text")),
                        t.unmuteSound(),
                        music.play("story"),
                        t.enable_input(),
                        t.auto_shuffle_input_msg(_("press_enter"), 0.9, 0.1, 8, 20, null, 50);
                }),
                o.next();
        }
    };
    (vt = new VTerm("term")),
        (vt.soundbank = snd),
        (vt.charduration = 20),
        (vt.charfactor[" "] = 25),
        vt.disable_input(),
        _addGroup("cat"),
        _addGroup("dir"),
        vt.flash(0, 800),
        vt.epic_img_enter("titlescreen.gif", "epicfromright", 800, function (e) {
            e.show_msg(["version : " + game_version, null]),
                TESTING
                    ? (e.enable_input(), e.setContext(state.getCurrentRoom()), do_test())
                    : e.ask_choose(_("cookie"), t, n, { direct: !0 });
        });
}
var state = new GameState(),
    vt,
    snd = new SoundBank(),
    music = new Music(snd);
(user.name = "Sure"),
    (user.address = "DTC"),
    snd.set("choicemove", "./snd/sfx_movement_ladder5a.", ["wav"]),
    snd.set("choiceselect", "./snd/sfx_movement_ladder2a.", ["wav"]),
    snd.set("tag", "./snd/sfx_movement_ladder2a.", ["wav"]),
    snd.set("char", "./snd/char.", ["wav"]),
    snd.set("grl", "./snd/grl.", ["wav"]),
    snd.set("poney", "./snd/sfx_menu_move3.", ["wav"]),
    snd.set("portal", "./snd/sfx_movement_portal6.", ["wav"]),
    snd.set("learned", "./snd/sfx_sounds_fanfare3.", ["wav"]),
    snd.set("unlocked", "./snd/sfx_sounds_fanfare3.", ["wav"]),
    snd.set("success", "./snd/snd_5000points.", ["mp3"]),
    snd.set("broken", "./snd/sfx_exp_cluster9.", ["wav"]),
    snd.set("hit", "./snd/sfx_menu_move3.", ["wav"]),
    snd.set("poweron", "./snd/snd_steel.", ["mp3"]),
    music.set("chapter2", "./music/place/slowdrum-cave.", ["ogg"]),
    music.set("academy", "./music/mystic/caravan.", ["ogg"]),
    music.set("battle", "./music/danger/snd__bairustage_loop.", ["mp3"]),
    music.set("warning", "./music/danger/trolls-beatdown-05l.", ["ogg"]),
    music.set("story", "./music/cave/Searching.", ["ogg"]),
    music.set("forest", "./music/nature/Forest_Ambience.", ["mp3"]),
    music.set("yourduty", "./music/Intro_Theme.", ["mp3"]),
    music.set("title", "./music/Intro_Theme.", ["mp3"]),
    music.set("trl", "./music/danger/trolls-beatdown-05l.", ["ogg"]);
var loadel,
    game_version = "0.1beta",
    cookie_version = "terminus" + game_version;
