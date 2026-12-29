function cat_first_try(e) {
    $home.unsetCmdEvent("less_no_arg"), mesg(_("cmd_cat_first_try"), e, { timeout: 500 });
}
function cat_second_try(e) {
    $home.unsetCmdEvent("destination_unreachable"), mesg(_("cmd_cat_second_try"), e, { timeout: 1e3 });
}
function shell_dial(e) {
    isStr(shell_txt_id) ||
        (2 == shell_txt_id && pwddecl.fire_event(vt, "less"), shelly.setTextIdx(++shell_txt_id % 7)),
        state.saveCookie();
}
function mv_sum(e) {
    mv_pr_sum++,
        3 == mv_pr_sum &&
            (prof.moveTo($academy_practice),
            $spell_casting_academy.removePath($lessons),
            $spell_casting_academy.setEnterCallback(null),
            e
                ? $western_forest.removePath($spell_casting_academy)
                : $spell_casting_academy.setLeaveCallback(function () {
                      $western_forest.removePath($spell_casting_academy);
                  }),
            e ||
                (success(vt, "room_spell_casting_academy", e),
                ondone(function () {
                    setTimeout(function () {
                        snd.play("broken");
                    }, 1e3),
                        setTimeout(function () {
                            prof.setTextIdx("quit"),
                                music.play("warning", { loop: !0 }),
                                mesg(_("leave_academy"), e);
                        }, 3e3);
                }))),
        console.log("mv", mv_pr_sum);
}
function poney_dial(e) {
    isStr(poney_txt_id) ||
        (poney.setTextIdx(poney_txt_id++),
        5 == poney_txt_id && poney.setCmdEvent("less_done", "uptxthint"));
}
function poney_dialhint(e) {
    poney.setCmdEvent("less_done", "uptxthint"),
        vt.statkey.Tab && 0 != vt.statkey.Tab
            ? _hasGroup("mv")
                ? state.applied("mvBoulder")
                    ? poney.setTextIdx("help")
                    : poney.setTextIdx("mountain")
                : poney.setTextIdx("mv")
            : poney.setTextIdx("tab");
}
function buy_to_vendor(e, t) {
    return 0 == t
        ? $market.hasItem("mkdir_cost")
            ? ($market.removeItem("mkdir_cost"),
              $market.apply("mkdirSold"),
              _("you_buy", [_("item_mkdir_spell")]))
            : _("need_money", [_("item_rm_spell")])
        : 1 == t
          ? $market.hasItem("rm_cost")
              ? ($market.removeItem("rm_cost"), $market.apply("rmSold"), _("you_buy", [_("item_rm_spell")]))
              : _("need_money", [_("rm_cost")])
          : void 0;
}
newRoom("home", void 0, { writable: !0 }),
    state.setCurrentRoom($home),
    $home.setEnterCallback(function () {
        music.play("forest");
    }),
    $home
        .setCmdEvent("cmd_not_found", "hnotf")
        .setCmdEvent("less_no_arg", "hnoarg")
        .setCmdEvent("destination_unreachable", "hnodest")
        .addStates({
            hnotf: function (e) {
                e ||
                    setTimeout(function () {
                        vt.unmuteSound(),
                            mesg(_("very_first_try"), e),
                            vt.unmuteCommandResult(),
                            $home.unsetCmdEvent("cmd_not_found"),
                            setTimeout(function () {
                                vt.show_img(), global_fire_done(), state.saveCookie();
                            }, 1300);
                    }, 1e3);
            },
            hnoarg: cat_first_try,
            hnodest: cat_second_try,
        });
var shell_txt_id = 0;
(shelly = $home
    .newPeople("shell")
    .setCmdEvent("less_done", "chtxt")
    .setCmdEvent("exec_done", "chtxt")
    .addStates({ chtxt: shell_dial })),
    $home.addPath(
        newRoom("western_forest", "loc_forest.gif").setEnterCallback(function () {
            music.play("forest");
        })
    ),
    $western_forest.newItem("western_forest_academy_direction", "item_sign.png");
var pwddecl = $western_forest
    .newItem("western_forest_back_direction")
    .setCmdEvent("less", "pwdCmd")
    .addStates({
        pwdCmd: function (e) {
            $western_forest.unsetCmdEvent("less"),
                _hasGroup("pwd") || (_addGroup("pwd"), learn(vt, "pwd", e));
        },
    });
$western_forest.addPath(
    newRoom("spell_casting_academy", "loc_academy.gif").setEnterCallback(function () {
        music.play("academy");
    })
),
    $spell_casting_academy.addPath(newRoom("lessons", "loc_classroom.gif"));
var prof = $lessons
    .newPeople("professor", "item_professor.png")
    .setCmdEvent("less", "learn_mv")
    .addState("learn_mv", function (e) {
        prof.unsetCmdEvent("less"), _addGroup("mv"), learn(vt, "mv", e);
    });
$spell_casting_academy.addPath(newRoom("academy_practice", "loc_practiceroom.png", { writable: !0 })),
    $academy_practice.newItem("academy_practice", "item_manuscript.png"),
    $academy_practice.addPath(
        newRoom("box", "item_box.png", { writable: !0 }).setEnterCallback(function (e, t) {
            enterRoom(e.parents[0], t);
        })
    );
var mv_pr_sum = 0;
$academy_practice.newItemBatch("practice", [1, 2, 3], "item_test.png").map(function (e) {
    e.setCmdEvent("mv").addState("mv", mv_sum);
}),
    (man_sage = newRoom("mountain", "loc_mountains.gif").newPeople("man_sage", "item_mysteryman.png")),
    man_sage.setCmdEvent("less", "exitCmd").addStates({
        exitCmd: function (e) {
            man_sage.unsetCmdEvent("less"),
                _addGroup("exit"),
                learn(vt, ["exit"], e),
                (man = $mountain.newItem("man", "item_manuscript.png")),
                man
                    .setCmdEvent("less", "manCmd")
                    .addStates({
                        manCmd: function (e) {
                            man.unsetCmdEvent("less"), _addGroup("help"), learn(vt, ["man", "help"], e);
                        },
                    })
                    .setCmdEvent("less_done", "trueStart")
                    .addStates({
                        trueStart: function (e) {
                            man.unsetCmdEvent("less_done"), music.play("yourduty", { loop: !0 });
                        },
                    });
        },
    }),
    man_sage.setCmdEvent("less_done", "manLeave").addStates({
        manLeave: function (e) {
            man_sage.disappear();
        },
    });
var poney_txt_id = 1;
$home.addPath(newRoom("meadow", "loc_meadow.gif"));
var poney = $meadow
    .newPeople("poney", "item_fatpony.png")
    .setCmdEvent("less", "add_mountain")
    .setCmdEvent("less_done", "uptxt")
    .addStates({
        add_mountain: function (e) {
            $meadow.addPath($mountain),
                mesg(_("new_path", [$mountain]), e, { timeout: 600, ondone: !0 }),
                unlock(vt, $mountain, e),
                poney.unsetCmdEvent("less");
        },
        uptxt: poney_dial,
        uptxthint: poney_dialhint,
    });
$mountain.addPath(newRoom("cave", "loc_cave.gif").addPath(newRoom("dark_corridor", "loc_corridor.gif"))),
    $dark_corridor.addPath(
        newRoom("dank", "loc_darkroom.gif", { writable: !0 })
            .addCommand("mv")
            .addPath(
                newRoom("small_hole", void 0, { writable: !0 }).setCmdText("cd", _("room_small_hole_cd"))
            )
    );
$dank
        .newItem("boulder", "item_boulder.png", { cls: "large" })
        .setCmdEvent("mv", "mvBoulder")
        .addStates({
            mvBoulder: function (e) {
                $dank.hasChild($tunnel) ||
                    ($dank.addPath($tunnel),
                    unlock(vt, $tunnel, e),
                    e && $dank.getItem("boulder").moveTo($small_hole));
            },
        }),
    rat_txtidx = 1;
newRoom("tunnel", "loc_tunnel.gif").addPath(
    newRoom("stone_chamber", "loc_portalroom.gif").addPath(
        newRoom("portal", "item_portal.png").setEnterCallback(function () {
            vt.playSound("portal"), music.play("chapter1");
        })
    )
);
var rat = $tunnel
    .newPeople("rat", "item_rat.png", { pic_shown_in_ls: !1 })
    .setCmdEvent("less_done", "idRat")
    .addStates({
        idRat: function (e) {
            rat.setCmdEvent("less_done", "ratDial"), rat.setPoDelta("_identified");
        },
        ratDial: function (e) {
            rat.setTextIdx(rat_txtidx++);
        },
    });
$portal.addPath(newRoom("townsquare", "loc_square.gif")),
    $townsquare.setEnterCallback(function () {
        music.play("chapter2", { loop: !0 });
    });
var mayor_txtidx = 1,
    mayor = $townsquare
        .newPeople("citizen1", "item_citizen1.png")
        .setCmdEvent("less_done", "id")
        .addStates({
            id: function (e) {
                mayor.setCmdEvent("less_done", "talk"), mayor.setPoDelta("_");
            },
            talk: function (e) {
                mayor.setTextIdx(mayor_txtidx++);
            },
        });
$townsquare.newPeople("citizen2", "item_citizen2.png");
var lady_txtidx = 1,
    lady = $townsquare
        .newPeople("citizen3", "item_lady.png")
        .setCmdEvent("less_done", "talk")
        .addStates({
            talk: function (e) {
                lady.setTextIdx(lady_txtidx++);
            },
            // Après la libération de l'enfant, la mère ne pleure plus :
            // son texte « less » reste fixé sur la réunion de la famille.
            reunion: function () {
                lady.setTextIdx(6);
            },
        }),
    disabled_sell_choices = [];
$townsquare.addPath(newRoom("market", "loc_market.gif", { writable: !0 }).addCommand("touch")),
    (vendor = $market
        .newPeople("vendor", "item_merchant.png")
        .setCmdText("less", "")
        .setCmdEvent("less_done", function () {
            vt.show_img(),
                vt.ask_choose(
                    _("people_vendor_text"),
                    [
                        _("people_vendor_sell_mkdir"),
                        _("people_vendor_sell_rm"),
                        _("people_vendor_sell_nothing"),
                    ],
                    buy_to_vendor,
                    { disabled_choices: disabled_sell_choices }
                );
        }));
var backpack = $market
    .newItem("backpack", "item_backpack.png")
    .setCmdEvent("mv", function (e) {
        vt.show_msg(_("item_backpack_stolen")), backpack.unsetCmdEvent("mv");
    })
    .setCmdEvent("less")
    .addStates({
        less: function (e) {
            _addGroup("unzip"),
                learn(vt, "unzip", e),
                backpack.unsetCmdEvent("less"),
                backpack.setPoDelta([".zip"]),
                backpack.setCmdEvent("unzip", function (e) {
                    (unzipped = []),
                        unzipped.push(e.room.newItem("rm_cost")),
                        unzipped.push(e.room.newItem("mkdir_cost")),
                        backpack.setPoDelta([]),
                        backpack.unsetCmdEvent("unzip"),
                        vt.show_msg(_("unzipped", [_("item_backpack"), unzipped.join(", ")]), {
                            dependant: !1,
                        });
                });
        },
    });
$market.addStates({
    rmSold: function (e) {
        _addGroup("rm"),
            learn(vt, "rm", e),
            $market.removeItem("rm_spell"),
            disabled_sell_choices.push(1),
            vendor.setCmdText("rm", _("people_vendor_rm")),
            global_fire_done();
    },
    mkdirSold: function (e) {
        _addGroup("mkdir"),
            learn(vt, "mkdir", e),
            disabled_sell_choices.push(0),
            $market.removeItem("mkdir_spell"),
            global_fire_done();
    },
}),
    $market.newItem("rm_spell", "item_manuscript.png"),
    $market.newItem("mkdir_spell", "item_manuscript.png"),
    $townsquare.addPath(newRoom("library", "loc_library.gif").addCommand("grep")),
    (lever = $library
        .newItem("lever", "item_lever.png", { executable: !0 })
        .setCmdEvent("exec", "pullLever")
        .addStates({
            pullLever: function (e) {
                $library.addPath($backroom), e || vt.show_msg(_("item_lever_exec")), lever.disappear();
            },
        })),
    $library.newItem("historybook", "item_historybook.png"),
    $library
        .newItem("nostalgicbook", "item_historybook.png")
        .setCmdEvent("less", "pwdCmd")
        .addStates({
            pwdCmd: function (e) {
                $western_forest.fire_event("pwdCmd");
            },
        }),
    $library.newItem("romancebook", "item_romancenovel.png"),
    $library.newItem("itemspellbook", "item_radspellbook.png"),
    $library.newItem("radspellbook", "item_radspellbook.png"),
    (vimbook = $library
        .newItem("vimbook", "item_vimbook.png")
        .setCmdEvent("less", "openVim")
        .addState("openVim", function (e) {
            e || (vt.flash(1600, 1e3), vt.rmCurrentImg(2650)), vimbook.disappear();
        })),
    newRoom("backroom", "loc_backroom.gif").addCommand("grep"),
    $backroom
        .newPeople("grep", "grep.png")
        .setCmdEvent("less", "grep")
        .addStates({
            grep: function (e) {
                _addGroup("grep"), learn(vt, "grep", e);
            },
        }),
    $backroom.newPeople("librarian", "item_librarian.png"),
    $townsquare.addPath(newRoom("rockypath", "loc_rockypath.gif", { writable: !0 })),
    $rockypath
        .newItem("largeboulder", "item_boulder.png")
        .setCmdText("rm", _("item_largeboulder_rm"))
        .setCmdEvent("rm")
        .addStates({
            rm: function (e) {
                $rockypath.addPath($farm), e && e && $rockypath.removeItem("largeboulder");
            },
        }),
    $townsquare.addPath(
        newRoom("artisanshop", "loc_artisanshop.gif")
            .setCmdEvents(
                {
                    touch: function (e) {
                        if (e.arg === _("item_gear")) return "touchGear";
                    },
                    cp: function (e) {
                        var t = new RegExp(_("item_gear") + "\\d");
                        if (t.test(e.arg)) {
                            for (var n = 1; n < 6; n++)
                                if (!e.room.getItemFromName(_("item_gear", [n]))) return "";
                            return "FiveGearsCopied";
                        }
                    },
                },
                !0
            )
            .addStates({
                touchGear: function (e) {
                    Artisan.setCmdText("less", _("item_gear_touch")),
                        $artisanshop.addCommand("cp"),
                        _addGroup("cp"),
                        learn(vt, "cp", e),
                        e
                            ? $artisanshop.newItem("gear", "item_gear.png")
                            : $artisanshop.getItem("gear").setPic("item_gear.png"),
                        state.saveCookie();
                },
                FiveGearsCopied: function (e) {
                    Artisan.setCmdText("less", _("item_gear_artisans_ok")),
                        $artisanshop.removeItem("gear"),
                        e ||
                            ($artisanshop.removeItem("gear", [1]),
                            $artisanshop.removeItem("gear", [2]),
                            $artisanshop.removeItem("gear", [3]),
                            $artisanshop.removeItem("gear", [4]),
                            $artisanshop.removeItem("gear", [5]),
                            success(vt, "room_artisanshop", e)),
                        state.saveCookie();
                },
            })
    ),
    $artisanshop
        .newItem("strangetrinket", "item_trinket.png")
        .setCmdText("rm", _("item_strangetrinket_rm"))
        .setCmdText("mv", _("item_strangetrinket_mv")),
    $artisanshop
        .newItem("dragon", "item_clockdragon.png", { pic_shown_in_ls: !1 })
        .setCmdText("rm", _("item_dragon_rm"))
        .setCmdText("mv", _("item_dragon_mv"));
var Artisan = $artisanshop
    .newPeople("artisan", "item_artisan.png")
    .setCmdEvent("less", "touch")
    .addStates({
        touch: function (e) {
            _addGroup("touch"), learn(vt, "touch", e), Artisan.unsetCmdEvent("less"), state.saveCookie();
        },
    });
newRoom("farm", "loc_farm.gif")
    .addCommand("cp")
    .newItem("earofcorn", "item_corn.png")
    .setCmdText("rm", _("item_earofcorn_rm"))
    .setCmdEvent("cp", "CornCopied")
    .addStates({
        CornCopied: function (e) {
            Farmer.setCmdText("less", _("corn_farmer_ok")), e && $farm.newItem("another_earofcorn");
        },
    });
var Farmer = $farm.newPeople("farmer", "item_farmer.png");
$townsquare.addPath(
    newRoom("brokenbridge", "loc_bridge.gif")
        .setCmdEvent("touch", function (e) {
            return e.arg === _("item_plank") ? "touchPlank" : "";
        })
        .addCommand("touch")
        .addStates({
            touchPlank: function (e) {
                $clearing.addCommand("cd"),
                    $clearing.unsetCmdText("cd"),
                    $clearing.setExecutable(!0),
                    $brokenbridge.unsetCmdText("cd"),
                    $brokenbridge.setIntroText(_("room_brokenbridge_text2")),
                    e
                        ? $brokenbridge.newItem("plank", "item_plank.png")
                        : ($brokenbridge.getItem("plank").setPic("item_plank.png"),
                          vt.echo(_("room_brokenbridge_text2")));
            },
        })
),
    $brokenbridge.addPath(
        newRoom("clearing", "loc_clearing.gif", { writable: !0, executable: !1 })
            .setCmdEvent("mkdir", function (e) {
                return e.arg == _("room_house") ? "HouseMade" : "";
            })
            .setCmdText("cd", _("room_clearing_cd"))
            .addCommand("mkdir")
            .addStates({
                HouseMade: function (e) {
                    e && $clearing.addPath(newRoom("house")),
                        $clearing
                            .getChildFromName(_("room_house"))
                            .setCmdText("cd", _("room_house_cd"))
                            .setCmdText("ls", _("room_house_ls")),
                        success(vt, "room_house", e),
                        $clearing.unsetCmdText("cd"),
                        $clearing.setIntroText(_("room_clearing_text2")),
                        CryingMan.setCmdText(
                            "less",
                            state.get("kidfreed")
                                ? _("people_cryingman_free")
                                : _("room_clearing_less2")
                        );
                },
            })
    );
var CryingMan = $clearing.newPeople("cryingman", "item_man.png");
$clearing.addPath(newRoom("ominouspath", "loc_path.gif", { writable: !0 })),
    $ominouspath
        .newItem("brambles", "item_brambles.png", { cls: "large" })
        .setCmdEvent("rm", "rmBrambles")
        .setCmdText("mv", _("item_brambles_mv"))
        .setCmdText("rm", _("item_brambles_rm"))
        .addStates({
            rmBrambles: function (e) {
                $ominouspath.addPath($trollcave), e && $ominouspath.removeItem("brambles");
            },
        });
var troll_evt = function (e) {
    return "UglyTroll" == e.arg ? "openSlide" : "";
};
newRoom("trollcave", "loc_cave.gif", { writable: !0 })
    .setCmdEvent("mv", troll_evt)
    .setCmdEvent("rm", troll_evt),
    $trollcave
        .newPeople("troll1", "item_troll1.png")
        .setCmdText("rm", _("people_troll1_rm"))
        .setCmdText("mv", _("people_troll1_mv"))
        .setCmdText("cp", _("people_troll1_cp"))
        .setCmdEvent("mv", "openSlide")
        .setCmdEvent("rm", "openSlide")
        .addStates({
            openSlide: function (e) {
                $slide.addCommand("cd"),
                    $slide.setExecutable(!0),
                    $slide.setCmdText("cd", _("room_slide_cd2")),
                    e && $trollcave.removePeople("troll1");
            },
        }),
    $trollcave.newPeople("troll2", "item_troll2.png").setCmdText("rm", _("people_troll1_rm")),
    $trollcave
        .newPeople("supertroll", "item_supertroll.png")
        .setCmdText("rm", _("people_supertroll_rm"))
        .setCmdText("mv", _("people_supertroll_mv")),
    $trollcave.addPath(
        newRoom("cage", "item_cage.png", {
            cls: "covering",
            writable: !0,
            executable: !1,
            pic_shown_as_item: !0,
        }).setCmdText("cd", _("room_cage_cd"))
    );
var Kid = $cage
    .newPeople("kidnapped", "item_boy.png")
    .setCmdText("mv", _("people_kidnapped_mv"))
    .setCmdEvent("mv", "freeKid")
    .addStates({
        freeKid: function (e) {
            // e === false : événement lancé en direct par la commande mv
            // e === "1"   : rejeu automatique au chargement d'une sauvegarde
            var premier = !state.get("kidfreed");
            state.set("kidfreed", 1);
            Kid.setCmdText("mv", _("people_kidnapped_mv2"));
            CryingMan.setCmdText("less", _("people_cryingman_free"));
            lady.setCmdEvent("less_done", "reunion");
            lady.setTextIdx(6);
            Kid.moveTo($clearing);
            lady.moveTo($clearing);
            premier &&
                !e &&
                mesg(_("cage_reunion_mesg"), null, {
                    user: "Système",
                    tty: "Terminus",
                    timeout: 400,
                });
        },
    });
$trollcave.addPath(newRoom("slide", null, { executable: !1 }).setCmdText("cd", _("room_slide_cd"))),
    $slide.addPath(newRoom("kernel").addCommand("sudo").addCommand("grep")),
    $kernel
        .newItem("certificate", void 0, { readable: !1 })
        .setCmdEvent("unreadable", function (e) {
            e.term.echo(_("item_certificate_alert"));
        })
        .setCmdEvent("less_done", "sudoComplete")
        .addStates({
            sudoComplete: function (e) {
                $kernel.addPath($paradise),
                    mesg(_("new_path", [$paradise]), e, { timeout: 600, ondone: !0 }),
                    unlock(vt, $paradise, e);
            },
        }),
    $kernel
        .newItem("sudo_teaser")
        .setCmdEvent("less", "sudo")
        .addStates({
            sudo: function (e) {
                _addGroup("sudo"), learn(vt, "sudo", e);
            },
        }),
    $kernel.newItem("instructions"),
    $kernel.addPath(newRoom("morekernel").addCommand("grep"));
/* Le fichier qui porte le mot de passe depend de la graine : voir poserMotDePasse(). */
var lettres_bigfiles = ["L", "M", "Q", "R", "S", "T", "U", "V", "W"],
    $bigfiles = $morekernel.newItemBatch("bigfile", lettres_bigfiles);
$bigfiles.filter(function (e) {
    e.setCmdText("grep_overflow", _("grep_long"));
}),
    newRoom("paradise", "loc_theend.gif")
        .setCmdText("ls", _("room_paradise_ls"))
        .setCmdEvent("ls_done", "gameover")
        .addStates({
            gameover: function (e) {
                e || vt.echo(_("room_paradise_ls"));
                if (!e && !window.paradisSuiteOuverte) {
                    window.paradisSuiteOuverte = !0;
                    /* Le texte de fin du Paradis ouvre directement la suite. */
                    setTimeout(function () {
                        if (window.SuiteConsole) SuiteConsole.ouvrir();
                    }, 3500);
                }
                mesg(_("gameover"), e, { timeout: 3e4, ondone: !0 }),
                    mesg(_("gameover1"), e, { timeout: 6e4, ondone: !0 }),
                    mesg(_("gameover2"), e, { timeout: 18e4, ondone: !0 }),
                    mesg(_("gameover3"), e, { timeout: 196e3, ondone: !0 });
            },
        }),
    console.log("Game objects : init"),
    app_loaded();
