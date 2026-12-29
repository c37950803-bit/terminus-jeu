function SoundBank(e) {
    (this.ldr = 0), (this.dict = {}), (this.callback = d(e, null));
}
function Music(e) {
    (this.current = 0), (this.currentmusic = null), (this.soundbank = e);
}
function setAudioLoop(e, t) {
    e._loop = t;
}
function setAudioFade(e, t) {}
!(function () {
    "use strict";
    var e = function () {
        this.init();
    };
    e.prototype = {
        init: function () {
            var e = this || t;
            return (
                (e._counter = 1e3),
                (e._codecs = {}),
                (e._howls = []),
                (e._muted = !1),
                (e._volume = 1),
                (e._canPlayEvent = "canplaythrough"),
                (e._navigator = "undefined" != typeof window && window.navigator ? window.navigator : null),
                (e.masterGain = null),
                (e.noAudio = !1),
                (e.usingWebAudio = !0),
                (e.autoSuspend = !0),
                (e.ctx = null),
                (e.mobileAutoEnable = !0),
                e._setup(),
                e
            );
        },
        volume: function (e) {
            var n = this || t;
            if (((e = parseFloat(e)), n.ctx || l(), "undefined" != typeof e && e >= 0 && e <= 1)) {
                if (((n._volume = e), n._muted)) return n;
                n.usingWebAudio && (n.masterGain.gain.value = e);
                for (var r = 0; r < n._howls.length; r++)
                    if (!n._howls[r]._webAudio)
                        for (var o = n._howls[r]._getSoundIds(), i = 0; i < o.length; i++) {
                            var s = n._howls[r]._soundById(o[i]);
                            s && s._node && (s._node.volume = s._volume * e);
                        }
                return n;
            }
            return n._volume;
        },
        mute: function (e) {
            var n = this || t;
            n.ctx || l(), (n._muted = e), n.usingWebAudio && (n.masterGain.gain.value = e ? 0 : n._volume);
            for (var r = 0; r < n._howls.length; r++)
                if (!n._howls[r]._webAudio)
                    for (var o = n._howls[r]._getSoundIds(), i = 0; i < o.length; i++) {
                        var s = n._howls[r]._soundById(o[i]);
                        s && s._node && (s._node.muted = !!e || s._muted);
                    }
            return n;
        },
        unload: function () {
            for (var e = this || t, n = e._howls.length - 1; n >= 0; n--) e._howls[n].unload();
            return (
                e.usingWebAudio &&
                    e.ctx &&
                    "undefined" != typeof e.ctx.close &&
                    (e.ctx.close(), (e.ctx = null), l()),
                e
            );
        },
        codecs: function (e) {
            return (this || t)._codecs[e.replace(/^x-/, "")];
        },
        _setup: function () {
            var e = this || t;
            if (
                ((e.state = e.ctx ? e.ctx.state || "running" : "running"),
                e._autoSuspend(),
                !e.usingWebAudio)
            )
                if ("undefined" != typeof Audio)
                    try {
                        var n = new Audio();
                        "undefined" == typeof n.oncanplaythrough && (e._canPlayEvent = "canplay");
                    } catch (r) {
                        e.noAudio = !0;
                    }
                else e.noAudio = !0;
            try {
                var n = new Audio();
                n.muted && (e.noAudio = !0);
            } catch (r) {}
            return e.noAudio || e._setupCodecs(), e;
        },
        _setupCodecs: function () {
            var e = this || t,
                n = null;
            try {
                n = "undefined" != typeof Audio ? new Audio() : null;
            } catch (r) {
                return e;
            }
            if (!n || "function" != typeof n.canPlayType) return e;
            var o = n.canPlayType("audio/mpeg;").replace(/^no$/, ""),
                i = e._navigator && e._navigator.userAgent.match(/OPR\/([0-6].)/g),
                s = i && parseInt(i[0].split("/")[1], 10) < 33;
            return (
                (e._codecs = {
                    mp3: !(s || (!o && !n.canPlayType("audio/mp3;").replace(/^no$/, ""))),
                    mpeg: !!o,
                    opus: !!n.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
                    ogg: !!n.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
                    oga: !!n.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
                    wav: !!n.canPlayType('audio/wav; codecs="1"').replace(/^no$/, ""),
                    aac: !!n.canPlayType("audio/aac;").replace(/^no$/, ""),
                    caf: !!n.canPlayType("audio/x-caf;").replace(/^no$/, ""),
                    m4a: !!(
                        n.canPlayType("audio/x-m4a;") ||
                        n.canPlayType("audio/m4a;") ||
                        n.canPlayType("audio/aac;")
                    ).replace(/^no$/, ""),
                    mp4: !!(
                        n.canPlayType("audio/x-mp4;") ||
                        n.canPlayType("audio/mp4;") ||
                        n.canPlayType("audio/aac;")
                    ).replace(/^no$/, ""),
                    weba: !!n.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, ""),
                    webm: !!n.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, ""),
                    dolby: !!n.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
                    flac: !!(n.canPlayType("audio/x-flac;") || n.canPlayType("audio/flac;")).replace(
                        /^no$/,
                        ""
                    ),
                }),
                e
            );
        },
        _enableMobileAudio: function () {
            var e = this || t,
                n = /iPhone|iPad|iPod|Android|BlackBerry|BB10|Silk|Mobi/i.test(
                    e._navigator && e._navigator.userAgent
                ),
                r = !!(
                    "ontouchend" in window ||
                    (e._navigator && e._navigator.maxTouchPoints > 0) ||
                    (e._navigator && e._navigator.msMaxTouchPoints > 0)
                );
            if (!e._mobileEnabled && e.ctx && (n || r)) {
                (e._mobileEnabled = !1),
                    e._mobileUnloaded ||
                        44100 === e.ctx.sampleRate ||
                        ((e._mobileUnloaded = !0), e.unload()),
                    (e._scratchBuffer = e.ctx.createBuffer(1, 1, 22050));
                var o = function () {
                    t._autoResume();
                    var n = e.ctx.createBufferSource();
                    (n.buffer = e._scratchBuffer),
                        n.connect(e.ctx.destination),
                        "undefined" == typeof n.start ? n.noteOn(0) : n.start(0),
                        "function" == typeof e.ctx.resume && e.ctx.resume(),
                        (n.onended = function () {
                            n.disconnect(0),
                                (e._mobileEnabled = !0),
                                (e.mobileAutoEnable = !1),
                                document.removeEventListener("touchend", o, !0);
                        });
                };
                return document.addEventListener("touchend", o, !0), e;
            }
        },
        _autoSuspend: function () {
            var e = this;
            if (e.autoSuspend && e.ctx && "undefined" != typeof e.ctx.suspend && t.usingWebAudio) {
                for (var n = 0; n < e._howls.length; n++)
                    if (e._howls[n]._webAudio)
                        for (var r = 0; r < e._howls[n]._sounds.length; r++)
                            if (!e._howls[n]._sounds[r]._paused) return e;
                return (
                    e._suspendTimer && clearTimeout(e._suspendTimer),
                    (e._suspendTimer = setTimeout(function () {
                        e.autoSuspend &&
                            ((e._suspendTimer = null),
                            (e.state = "suspending"),
                            e.ctx.suspend().then(function () {
                                (e.state = "suspended"),
                                    e._resumeAfterSuspend &&
                                        (delete e._resumeAfterSuspend, e._autoResume());
                            }));
                    }, 3e4)),
                    e
                );
            }
        },
        _autoResume: function () {
            var e = this;
            if (e.ctx && "undefined" != typeof e.ctx.resume && t.usingWebAudio)
                return (
                    "running" === e.state && e._suspendTimer
                        ? (clearTimeout(e._suspendTimer), (e._suspendTimer = null))
                        : "suspended" === e.state
                          ? (e.ctx.resume().then(function () {
                                e.state = "running";
                                for (var t = 0; t < e._howls.length; t++) e._howls[t]._emit("resume");
                            }),
                            e._suspendTimer && (clearTimeout(e._suspendTimer), (e._suspendTimer = null)))
                          : "suspending" === e.state && (e._resumeAfterSuspend = !0),
                    e
                );
        },
    };
    var t = new e(),
        n = function (e) {
            var t = this;
            return e.src && 0 !== e.src.length
                ? void t.init(e)
                : void console.error("An array of source files must be passed with any new Howl.");
        };
    n.prototype = {
        init: function (e) {
            var n = this;
            return (
                t.ctx || l(),
                (n._autoplay = e.autoplay || !1),
                (n._format = "string" != typeof e.format ? e.format : [e.format]),
                (n._html5 = e.html5 || !1),
                (n._muted = e.mute || !1),
                (n._loop = e.loop || !1),
                (n._pool = e.pool || 5),
                (n._preload = "boolean" != typeof e.preload || e.preload),
                (n._rate = e.rate || 1),
                (n._sprite = e.sprite || {}),
                (n._src = "string" != typeof e.src ? e.src : [e.src]),
                (n._volume = void 0 !== e.volume ? e.volume : 1),
                (n._xhrWithCredentials = e.xhrWithCredentials || !1),
                (n._duration = 0),
                (n._state = "unloaded"),
                (n._sounds = []),
                (n._endTimers = {}),
                (n._queue = []),
                (n._onend = e.onend ? [{ fn: e.onend }] : []),
                (n._onfade = e.onfade ? [{ fn: e.onfade }] : []),
                (n._onload = e.onload ? [{ fn: e.onload }] : []),
                (n._onloaderror = e.onloaderror ? [{ fn: e.onloaderror }] : []),
                (n._onplayerror = e.onplayerror ? [{ fn: e.onplayerror }] : []),
                (n._onpause = e.onpause ? [{ fn: e.onpause }] : []),
                (n._onplay = e.onplay ? [{ fn: e.onplay }] : []),
                (n._onstop = e.onstop ? [{ fn: e.onstop }] : []),
                (n._onmute = e.onmute ? [{ fn: e.onmute }] : []),
                (n._onvolume = e.onvolume ? [{ fn: e.onvolume }] : []),
                (n._onrate = e.onrate ? [{ fn: e.onrate }] : []),
                (n._onseek = e.onseek ? [{ fn: e.onseek }] : []),
                (n._onresume = []),
                (n._webAudio = t.usingWebAudio && !n._html5),
                "undefined" != typeof t.ctx && t.ctx && t.mobileAutoEnable && t._enableMobileAudio(),
                t._howls.push(n),
                n._autoplay &&
                    n._queue.push({
                        event: "play",
                        action: function () {
                            n.play();
                        },
                    }),
                n._preload && n.load(),
                n
            );
        },
        load: function () {
            var e = this,
                n = null;
            if (t.noAudio) return void e._emit("loaderror", null, "No audio support.");
            "string" == typeof e._src && (e._src = [e._src]);
            for (var o = 0; o < e._src.length; o++) {
                var s, a;
                if (e._format && e._format[o]) s = e._format[o];
                else {
                    if (((a = e._src[o]), "string" != typeof a)) {
                        e._emit(
                            "loaderror",
                            null,
                            "Non-string found in selected audio sources - ignoring."
                        );
                        continue;
                    }
                    (s = /^data:audio\/([^;,]+);/i.exec(a)),
                        s || (s = /\.([^.]+)$/.exec(a.split("?", 1)[0])),
                        s && (s = s[1].toLowerCase());
                }
                if (
                    (s ||
                        console.warn(
                            'No file extension was found. Consider using the "format" property or specify an extension.'
                        ),
                    s && t.codecs(s))
                ) {
                    n = e._src[o];
                    break;
                }
            }
            return n
                ? ((e._src = n),
                  (e._state = "loading"),
                  "https:" === window.location.protocol &&
                      "http:" === n.slice(0, 5) &&
                      ((e._html5 = !0), (e._webAudio = !1)),
                  new r(e),
                  e._webAudio && i(e),
                  e)
                : void e._emit("loaderror", null, "No codec support for selected audio sources.");
        },
        play: function (e, n) {
            var r = this,
                o = null;
            if ("number" == typeof e) (o = e), (e = null);
            else {
                if ("string" == typeof e && "loaded" === r._state && !r._sprite[e]) return null;
                if ("undefined" == typeof e) {
                    e = "__default";
                    for (var i = 0, s = 0; s < r._sounds.length; s++)
                        r._sounds[s]._paused && !r._sounds[s]._ended && (i++, (o = r._sounds[s]._id));
                    1 === i ? (e = null) : (o = null);
                }
            }
            var a = o ? r._soundById(o) : r._inactiveSound();
            if (!a) return null;
            if ((o && !e && (e = a._sprite || "__default"), "loaded" !== r._state)) {
                (a._sprite = e), (a._ended = !1);
                var u = a._id;
                return (
                    r._queue.push({
                        event: "play",
                        action: function () {
                            r.play(u);
                        },
                    }),
                    u
                );
            }
            if (o && !a._paused)
                return (
                    n ||
                        setTimeout(function () {
                            r._emit("play", a._id);
                        }, 0),
                    a._id
                );
            r._webAudio && t._autoResume();
            var l = Math.max(0, a._seek > 0 ? a._seek : r._sprite[e][0] / 1e3),
                d = Math.max(0, (r._sprite[e][0] + r._sprite[e][1]) / 1e3 - l),
                c = (1e3 * d) / Math.abs(a._rate);
            (a._paused = !1),
                (a._ended = !1),
                (a._sprite = e),
                (a._seek = l),
                (a._start = r._sprite[e][0] / 1e3),
                (a._stop = (r._sprite[e][0] + r._sprite[e][1]) / 1e3),
                (a._loop = !(!a._loop && !r._sprite[e][2]));
            var m = a._node;
            if (r._webAudio) {
                var _ = function () {
                    r._refreshBuffer(a);
                    var e = a._muted || r._muted ? 0 : a._volume;
                    m.gain.setValueAtTime(e, t.ctx.currentTime),
                        (a._playStart = t.ctx.currentTime),
                        "undefined" == typeof m.bufferSource.start
                            ? a._loop
                                ? m.bufferSource.noteGrainOn(0, l, 86400)
                                : m.bufferSource.noteGrainOn(0, l, d)
                            : a._loop
                              ? m.bufferSource.start(0, l, 86400)
                              : m.bufferSource.start(0, l, d),
                        c !== 1 / 0 && (r._endTimers[a._id] = setTimeout(r._ended.bind(r, a), c)),
                        n ||
                            setTimeout(function () {
                                r._emit("play", a._id);
                            }, 0);
                };
                "running" === t.state ? _() : (r.once("resume", _), r._clearTimer(a._id));
            } else {
                var p = function () {
                        (m.currentTime = l),
                            (m.muted = a._muted || r._muted || t._muted || m.muted),
                            (m.volume = a._volume * t.volume()),
                            (m.playbackRate = a._rate);
                        try {
                            if ((m.play(), m.paused))
                                return void r._emit(
                                    "playerror",
                                    a._id,
                                    "Playback was unable to start. This is most commonly an issue on mobile devices where playback was not within a user interaction."
                                );
                            c !== 1 / 0 && (r._endTimers[a._id] = setTimeout(r._ended.bind(r, a), c)),
                                n || r._emit("play", a._id);
                        } catch (e) {
                            r._emit("playerror", a._id, e);
                        }
                    },
                    f = (window && window.ejecta) || (!m.readyState && t._navigator.isCocoonJS);
                if (4 === m.readyState || f) p();
                else {
                    var h = function () {
                        p(), m.removeEventListener(t._canPlayEvent, h, !1);
                    };
                    m.addEventListener(t._canPlayEvent, h, !1), r._clearTimer(a._id);
                }
            }
            return a._id;
        },
        pause: function (e) {
            var t = this;
            if ("loaded" !== t._state)
                return (
                    t._queue.push({
                        event: "pause",
                        action: function () {
                            t.pause(e);
                        },
                    }),
                    t
                );
            for (var n = t._getSoundIds(e), r = 0; r < n.length; r++) {
                t._clearTimer(n[r]);
                var o = t._soundById(n[r]);
                if (
                    o &&
                    !o._paused &&
                    ((o._seek = t.seek(n[r])),
                    (o._rateSeek = 0),
                    (o._paused = !0),
                    t._stopFade(n[r]),
                    o._node)
                )
                    if (t._webAudio) {
                        if (!o._node.bufferSource) continue;
                        "undefined" == typeof o._node.bufferSource.stop
                            ? o._node.bufferSource.noteOff(0)
                            : o._node.bufferSource.stop(0),
                            t._cleanBuffer(o._node);
                    } else (isNaN(o._node.duration) && o._node.duration !== 1 / 0) || o._node.pause();
                arguments[1] || t._emit("pause", o ? o._id : null);
            }
            return t;
        },
        stop: function (e, t) {
            var n = this;
            if ("loaded" !== n._state)
                return (
                    n._queue.push({
                        event: "stop",
                        action: function () {
                            n.stop(e);
                        },
                    }),
                    n
                );
            for (var r = n._getSoundIds(e), o = 0; o < r.length; o++) {
                n._clearTimer(r[o]);
                var i = n._soundById(r[o]);
                i &&
                    ((i._seek = i._start || 0),
                    (i._rateSeek = 0),
                    (i._paused = !0),
                    (i._ended = !0),
                    n._stopFade(r[o]),
                    i._node &&
                        (n._webAudio
                            ? i._node.bufferSource &&
                              ("undefined" == typeof i._node.bufferSource.stop
                                  ? i._node.bufferSource.noteOff(0)
                                  : i._node.bufferSource.stop(0),
                              n._cleanBuffer(i._node))
                            : (isNaN(i._node.duration) && i._node.duration !== 1 / 0) ||
                              ((i._node.currentTime = i._start || 0), i._node.pause())),
                    t || n._emit("stop", i._id));
            }
            return n;
        },
        mute: function (e, n) {
            var r = this;
            if ("loaded" !== r._state)
                return (
                    r._queue.push({
                        event: "mute",
                        action: function () {
                            r.mute(e, n);
                        },
                    }),
                    r
                );
            if ("undefined" == typeof n) {
                if ("boolean" != typeof e) return r._muted;
                r._muted = e;
            }
            for (var o = r._getSoundIds(n), i = 0; i < o.length; i++) {
                var s = r._soundById(o[i]);
                s &&
                    ((s._muted = e),
                    r._webAudio && s._node
                        ? s._node.gain.setValueAtTime(e ? 0 : s._volume, t.ctx.currentTime)
                        : s._node && (s._node.muted = !!t._muted || e),
                    r._emit("mute", s._id));
            }
            return r;
        },
        volume: function () {
            var e,
                n,
                r = this,
                o = arguments;
            if (0 === o.length) return r._volume;
            if (1 === o.length || (2 === o.length && "undefined" == typeof o[1])) {
                var i = r._getSoundIds(),
                    s = i.indexOf(o[0]);
                s >= 0 ? (n = parseInt(o[0], 10)) : (e = parseFloat(o[0]));
            } else o.length >= 2 && ((e = parseFloat(o[0])), (n = parseInt(o[1], 10)));
            var a;
            if (!("undefined" != typeof e && e >= 0 && e <= 1))
                return (a = n ? r._soundById(n) : r._sounds[0]), a ? a._volume : 0;
            if ("loaded" !== r._state)
                return (
                    r._queue.push({
                        event: "volume",
                        action: function () {
                            r.volume.apply(r, o);
                        },
                    }),
                    r
                );
            "undefined" == typeof n && (r._volume = e), (n = r._getSoundIds(n));
            for (var u = 0; u < n.length; u++)
                (a = r._soundById(n[u])),
                    a &&
                        ((a._volume = e),
                        o[2] || r._stopFade(n[u]),
                        r._webAudio && a._node && !a._muted
                            ? a._node.gain.setValueAtTime(e, t.ctx.currentTime)
                            : a._node && !a._muted && (a._node.volume = e * t.volume()),
                        r._emit("volume", a._id));
            return r;
        },
        fade: function (e, n, r, o) {
            var i = this;
            if ("loaded" !== i._state)
                return (
                    i._queue.push({
                        event: "fade",
                        action: function () {
                            i.fade(e, n, r, o);
                        },
                    }),
                    i
                );
            i.volume(e, o);
            for (var s = i._getSoundIds(o), a = 0; a < s.length; a++) {
                var u = i._soundById(s[a]);
                if (u) {
                    if ((o || i._stopFade(s[a]), i._webAudio && !u._muted)) {
                        var l = t.ctx.currentTime,
                            d = l + r / 1e3;
                        (u._volume = e),
                            u._node.gain.setValueAtTime(e, l),
                            u._node.gain.linearRampToValueAtTime(n, d);
                    }
                    i._startFadeInterval(u, e, n, r);
                }
            }
            return i;
        },
        _startFadeInterval: function (e, t, n, r) {
            var o = this,
                i = t,
                s = t > n ? "out" : "in",
                a = Math.abs(t - n),
                u = a / 0.01,
                l = u > 0 ? r / u : r;
            l < 4 && ((u = Math.ceil(u / (4 / l))), (l = 4)),
                (e._interval = setInterval(function () {
                    u > 0 && (i += "in" === s ? 0.01 : -0.01),
                        (i = Math.max(0, i)),
                        (i = Math.min(1, i)),
                        (i = Math.round(100 * i) / 100),
                        o._webAudio
                            ? ("undefined" == typeof id && (o._volume = i), (e._volume = i))
                            : o.volume(i, e._id, !0),
                        ((n < t && i <= n) || (n > t && i >= n)) &&
                            (clearInterval(e._interval),
                            (e._interval = null),
                            o.volume(n, e._id),
                            o._emit("fade", e._id));
                }, l));
        },
        _stopFade: function (e) {
            var n = this,
                r = n._soundById(e);
            return (
                r &&
                    r._interval &&
                    (n._webAudio && r._node.gain.cancelScheduledValues(t.ctx.currentTime),
                    clearInterval(r._interval),
                    (r._interval = null),
                    n._emit("fade", e)),
                n
            );
        },
        loop: function () {
            var e,
                t,
                n,
                r = this,
                o = arguments;
            if (0 === o.length) return r._loop;
            if (1 === o.length) {
                if ("boolean" != typeof o[0]) return (n = r._soundById(parseInt(o[0], 10))), !!n && n._loop;
                (e = o[0]), (r._loop = e);
            } else 2 === o.length && ((e = o[0]), (t = parseInt(o[1], 10)));
            for (var i = r._getSoundIds(t), s = 0; s < i.length; s++)
                (n = r._soundById(i[s])),
                    n &&
                        ((n._loop = e),
                        r._webAudio &&
                            n._node &&
                            n._node.bufferSource &&
                            ((n._node.bufferSource.loop = e),
                            e &&
                                ((n._node.bufferSource.loopStart = n._start || 0),
                                (n._node.bufferSource.loopEnd = n._stop))));
            return r;
        },
        rate: function () {
            var e,
                n,
                r = this,
                o = arguments;
            if (0 === o.length) n = r._sounds[0]._id;
            else if (1 === o.length) {
                var i = r._getSoundIds(),
                    s = i.indexOf(o[0]);
                s >= 0 ? (n = parseInt(o[0], 10)) : (e = parseFloat(o[0]));
            } else 2 === o.length && ((e = parseFloat(o[0])), (n = parseInt(o[1], 10)));
            var a;
            if ("number" != typeof e) return (a = r._soundById(n)), a ? a._rate : r._rate;
            if ("loaded" !== r._state)
                return (
                    r._queue.push({
                        event: "rate",
                        action: function () {
                            r.rate.apply(r, o);
                        },
                    }),
                    r
                );
            "undefined" == typeof n && (r._rate = e), (n = r._getSoundIds(n));
            for (var u = 0; u < n.length; u++)
                if ((a = r._soundById(n[u]))) {
                    (a._rateSeek = r.seek(n[u])),
                        (a._playStart = r._webAudio ? t.ctx.currentTime : a._playStart),
                        (a._rate = e),
                        r._webAudio && a._node && a._node.bufferSource
                            ? (a._node.bufferSource.playbackRate.value = e)
                            : a._node && (a._node.playbackRate = e);
                    var l = r.seek(n[u]),
                        d = (r._sprite[a._sprite][0] + r._sprite[a._sprite][1]) / 1e3 - l,
                        c = (1e3 * d) / Math.abs(a._rate);
                    (!r._endTimers[n[u]] && a._paused) ||
                        (r._clearTimer(n[u]), (r._endTimers[n[u]] = setTimeout(r._ended.bind(r, a), c))),
                        r._emit("rate", a._id);
                }
            return r;
        },
        seek: function () {
            var e,
                n,
                r = this,
                o = arguments;
            if (0 === o.length) n = r._sounds[0]._id;
            else if (1 === o.length) {
                var i = r._getSoundIds(),
                    s = i.indexOf(o[0]);
                s >= 0
                    ? (n = parseInt(o[0], 10))
                    : r._sounds.length && ((n = r._sounds[0]._id), (e = parseFloat(o[0])));
            } else 2 === o.length && ((e = parseFloat(o[0])), (n = parseInt(o[1], 10)));
            if ("undefined" == typeof n) return r;
            if ("loaded" !== r._state)
                return (
                    r._queue.push({
                        event: "seek",
                        action: function () {
                            r.seek.apply(r, o);
                        },
                    }),
                    r
                );
            var a = r._soundById(n);
            if (a) {
                if (!("number" == typeof e && e >= 0)) {
                    if (r._webAudio) {
                        var u = r.playing(n) ? t.ctx.currentTime - a._playStart : 0,
                            l = a._rateSeek ? a._rateSeek - a._seek : 0;
                        return a._seek + (l + u * Math.abs(a._rate));
                    }
                    return a._node.currentTime;
                }
                var d = r.playing(n);
                d && r.pause(n, !0),
                    (a._seek = e),
                    (a._ended = !1),
                    r._clearTimer(n),
                    d && r.play(n, !0),
                    !r._webAudio && a._node && (a._node.currentTime = e),
                    r._emit("seek", n);
            }
            return r;
        },
        playing: function (e) {
            var t = this;
            if ("number" == typeof e) {
                var n = t._soundById(e);
                return !!n && !n._paused;
            }
            for (var r = 0; r < t._sounds.length; r++) if (!t._sounds[r]._paused) return !0;
            return !1;
        },
        duration: function (e) {
            var t = this,
                n = t._duration,
                r = t._soundById(e);
            return r && (n = t._sprite[r._sprite][1] / 1e3), n;
        },
        state: function () {
            return this._state;
        },
        unload: function () {
            for (var e = this, n = e._sounds, r = 0; r < n.length; r++) {
                if ((n[r]._paused || e.stop(n[r]._id), !e._webAudio)) {
                    var i = /MSIE |Trident\//.test(t._navigator && t._navigator.userAgent);
                    i ||
                        (n[r]._node.src =
                            "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA"),
                        n[r]._node.removeEventListener("error", n[r]._errorFn, !1),
                        n[r]._node.removeEventListener(t._canPlayEvent, n[r]._loadFn, !1);
                }
                delete n[r]._node, e._clearTimer(n[r]._id);
                var s = t._howls.indexOf(e);
                s >= 0 && t._howls.splice(s, 1);
            }
            var a = !0;
            for (r = 0; r < t._howls.length; r++)
                if (t._howls[r]._src === e._src) {
                    a = !1;
                    break;
                }
            return (
                o && a && delete o[e._src],
                (t.noAudio = !1),
                (e._state = "unloaded"),
                (e._sounds = []),
                (e = null),
                null
            );
        },
        on: function (e, t, n, r) {
            var o = this,
                i = o["_on" + e];
            return "function" == typeof t && i.push(r ? { id: n, fn: t, once: r } : { id: n, fn: t }), o;
        },
        off: function (e, t, n) {
            var r = this,
                o = r["_on" + e],
                i = 0;
            if (("number" == typeof t && ((n = t), (t = null)), t || n))
                for (i = 0; i < o.length; i++) {
                    var s = n === o[i].id;
                    if ((t === o[i].fn && s) || (!t && s)) {
                        o.splice(i, 1);
                        break;
                    }
                }
            else if (e) r["_on" + e] = [];
            else {
                var a = Object.keys(r);
                for (i = 0; i < a.length; i++)
                    0 === a[i].indexOf("_on") && Array.isArray(r[a[i]]) && (r[a[i]] = []);
            }
            return r;
        },
        once: function (e, t, n) {
            var r = this;
            return r.on(e, t, n, 1), r;
        },
        _emit: function (e, t, n) {
            for (var r = this, o = r["_on" + e], i = o.length - 1; i >= 0; i--)
                (o[i].id && o[i].id !== t && "load" !== e) ||
                    (setTimeout(
                        function (e) {
                            e.call(this, t, n);
                        }.bind(r, o[i].fn),
                        0
                    ),
                    o[i].once && r.off(e, o[i].fn, o[i].id));
            return r;
        },
        _loadQueue: function () {
            var e = this;
            if (e._queue.length > 0) {
                var t = e._queue[0];
                e.once(t.event, function () {
                    e._queue.shift(), e._loadQueue();
                }),
                    t.action();
            }
            return e;
        },
        _ended: function (e) {
            var n = this,
                r = e._sprite;
            if (!n._webAudio && n._node && !n._node.ended) return setTimeout(n._ended.bind(n, e), 100), n;
            var o = !(!e._loop && !n._sprite[r][2]);
            if (
                (n._emit("end", e._id),
                !n._webAudio && o && n.stop(e._id, !0).play(e._id),
                n._webAudio && o)
            ) {
                n._emit("play", e._id),
                    (e._seek = e._start || 0),
                    (e._rateSeek = 0),
                    (e._playStart = t.ctx.currentTime);
                var i = (1e3 * (e._stop - e._start)) / Math.abs(e._rate);
                n._endTimers[e._id] = setTimeout(n._ended.bind(n, e), i);
            }
            return (
                n._webAudio &&
                    !o &&
                    ((e._paused = !0),
                    (e._ended = !0),
                    (e._seek = e._start || 0),
                    (e._rateSeek = 0),
                    n._clearTimer(e._id),
                    n._cleanBuffer(e._node),
                    t._autoSuspend()),
                n._webAudio || o || n.stop(e._id),
                n
            );
        },
        _clearTimer: function (e) {
            var t = this;
            return t._endTimers[e] && (clearTimeout(t._endTimers[e]), delete t._endTimers[e]), t;
        },
        _soundById: function (e) {
            for (var t = this, n = 0; n < t._sounds.length; n++)
                if (e === t._sounds[n]._id) return t._sounds[n];
            return null;
        },
        _inactiveSound: function () {
            var e = this;
            e._drain();
            for (var t = 0; t < e._sounds.length; t++) if (e._sounds[t]._ended) return e._sounds[t].reset();
            return new r(e);
        },
        _drain: function () {
            var e = this,
                t = e._pool,
                n = 0,
                r = 0;
            if (!(e._sounds.length < t)) {
                for (r = 0; r < e._sounds.length; r++) e._sounds[r]._ended && n++;
                for (r = e._sounds.length - 1; r >= 0; r--) {
                    if (n <= t) return;
                    e._sounds[r]._ended &&
                        (e._webAudio && e._sounds[r]._node && e._sounds[r]._node.disconnect(0),
                        e._sounds.splice(r, 1),
                        n--);
                }
            }
        },
        _getSoundIds: function (e) {
            var t = this;
            if ("undefined" == typeof e) {
                for (var n = [], r = 0; r < t._sounds.length; r++) n.push(t._sounds[r]._id);
                return n;
            }
            return [e];
        },
        _refreshBuffer: function (e) {
            var n = this;
            return (
                (e._node.bufferSource = t.ctx.createBufferSource()),
                (e._node.bufferSource.buffer = o[n._src]),
                e._panner ? e._node.bufferSource.connect(e._panner) : e._node.bufferSource.connect(e._node),
                (e._node.bufferSource.loop = e._loop),
                e._loop &&
                    ((e._node.bufferSource.loopStart = e._start || 0),
                    (e._node.bufferSource.loopEnd = e._stop)),
                (e._node.bufferSource.playbackRate.value = e._rate),
                n
            );
        },
        _cleanBuffer: function (e) {
            var t = this;
            if (t._scratchBuffer) {
                (e.bufferSource.onended = null), e.bufferSource.disconnect(0);
                try {
                    e.bufferSource.buffer = t._scratchBuffer;
                } catch (n) {}
            }
            return (e.bufferSource = null), t;
        },
    };
    var r = function (e) {
        (this._parent = e), this.init();
    };
    r.prototype = {
        init: function () {
            var e = this,
                n = e._parent;
            return (
                (e._muted = n._muted),
                (e._loop = n._loop),
                (e._volume = n._volume),
                (e._rate = n._rate),
                (e._seek = 0),
                (e._paused = !0),
                (e._ended = !0),
                (e._sprite = "__default"),
                (e._id = ++t._counter),
                n._sounds.push(e),
                e.create(),
                e
            );
        },
        create: function () {
            var e = this,
                n = e._parent,
                r = t._muted || e._muted || e._parent._muted ? 0 : e._volume;
            return (
                n._webAudio
                    ? ((e._node =
                          "undefined" == typeof t.ctx.createGain
                              ? t.ctx.createGainNode()
                              : t.ctx.createGain()),
                      e._node.gain.setValueAtTime(r, t.ctx.currentTime),
                      (e._node.paused = !0),
                      e._node.connect(t.masterGain))
                    : ((e._node = new Audio()),
                      (e._errorFn = e._errorListener.bind(e)),
                      e._node.addEventListener("error", e._errorFn, !1),
                      (e._loadFn = e._loadListener.bind(e)),
                      e._node.addEventListener(t._canPlayEvent, e._loadFn, !1),
                      (e._node.src = n._src),
                      (e._node.preload = "auto"),
                      (e._node.volume = r * t.volume()),
                      e._node.load()),
                e
            );
        },
        reset: function () {
            var e = this,
                n = e._parent;
            return (
                (e._muted = n._muted),
                (e._loop = n._loop),
                (e._volume = n._volume),
                (e._rate = n._rate),
                (e._seek = 0),
                (e._rateSeek = 0),
                (e._paused = !0),
                (e._ended = !0),
                (e._sprite = "__default"),
                (e._id = ++t._counter),
                e
            );
        },
        _errorListener: function () {
            var e = this;
            e._parent._emit("loaderror", e._id, e._node.error ? e._node.error.code : 0),
                e._node.removeEventListener("error", e._errorFn, !1);
        },
        _loadListener: function () {
            var e = this,
                n = e._parent;
            (n._duration = Math.ceil(10 * e._node.duration) / 10),
                0 === Object.keys(n._sprite).length && (n._sprite = { __default: [0, 1e3 * n._duration] }),
                "loaded" !== n._state && ((n._state = "loaded"), n._emit("load"), n._loadQueue()),
                e._node.removeEventListener(t._canPlayEvent, e._loadFn, !1);
        },
    };
    var o = {},
        i = function (e) {
            var t = e._src;
            if (o[t]) return (e._duration = o[t].duration), void u(e);
            if (/^data:[^;]+;base64,/.test(t)) {
                for (var n = atob(t.split(",")[1]), r = new Uint8Array(n.length), i = 0; i < n.length; ++i)
                    r[i] = n.charCodeAt(i);
                a(r.buffer, e);
            } else {
                var l = new XMLHttpRequest();
                l.open("GET", t, !0),
                    (l.withCredentials = e._xhrWithCredentials),
                    (l.responseType = "arraybuffer"),
                    (l.onload = function () {
                        var t = (l.status + "")[0];
                        return "0" !== t && "2" !== t && "3" !== t
                            ? void e._emit(
                                  "loaderror",
                                  null,
                                  "Failed loading audio file with status: " + l.status + "."
                              )
                            : void a(l.response, e);
                    }),
                    (l.onerror = function () {
                        e._webAudio &&
                            ((e._html5 = !0), (e._webAudio = !1), (e._sounds = []), delete o[t], e.load());
                    }),
                    s(l);
            }
        },
        s = function (e) {
            try {
                e.send();
            } catch (t) {
                e.onerror();
            }
        },
        a = function (e, n) {
            t.ctx.decodeAudioData(
                e,
                function (e) {
                    e && n._sounds.length > 0 && ((o[n._src] = e), u(n, e));
                },
                function () {
                    n._emit("loaderror", null, "Decoding audio data failed.");
                }
            );
        },
        u = function (e, t) {
            t && !e._duration && (e._duration = t.duration),
                0 === Object.keys(e._sprite).length && (e._sprite = { __default: [0, 1e3 * e._duration] }),
                "loaded" !== e._state && ((e._state = "loaded"), e._emit("load"), e._loadQueue());
        },
        l = function () {
            try {
                "undefined" != typeof AudioContext
                    ? (t.ctx = new AudioContext())
                    : "undefined" != typeof webkitAudioContext
                      ? (t.ctx = new webkitAudioContext())
                      : (t.usingWebAudio = !1);
            } catch (e) {
                t.usingWebAudio = !1;
            }
            var n = /iP(hone|od|ad)/.test(t._navigator && t._navigator.platform),
                r = t._navigator && t._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/),
                o = r ? parseInt(r[1], 10) : null;
            if (n && o && o < 9) {
                var i = /safari/.test(t._navigator && t._navigator.userAgent.toLowerCase());
                ((t._navigator && t._navigator.standalone && !i) ||
                    (t._navigator && !t._navigator.standalone && !i)) &&
                    (t.usingWebAudio = !1);
            }
            t.usingWebAudio &&
                ((t.masterGain =
                    "undefined" == typeof t.ctx.createGain ? t.ctx.createGainNode() : t.ctx.createGain()),
                (t.masterGain.gain.value = t._muted ? 0 : 1),
                t.masterGain.connect(t.ctx.destination)),
                t._setup();
        };
    "function" == typeof define &&
        define.amd &&
        define([], function () {
            return { Howler: t, Howl: n };
        }),
        "undefined" != typeof exports && ((exports.Howler = t), (exports.Howl = n)),
        "undefined" != typeof window
            ? ((window.HowlerGlobal = e), (window.Howler = t), (window.Howl = n), (window.Sound = r))
            : "undefined" != typeof global &&
              ((global.HowlerGlobal = e), (global.Howler = t), (global.Howl = n), (global.Sound = r));
})();
(SoundBank.prototype = {
    set: function (e, t, n, r) {
        var o = this;
        (r = d(r, {})),
            (required = d(r.required, !0)),
            o.ldr++,
            (o.dict[e] = new Howl({
                src: n.map(function (e) {
                    return t + e;
                }),
                onload: function () {
                    o.ldr--, o.callback && o.callback();
                },
            }));
    },
    isloaded: function () {
        return 0 == this.ldr;
    },
    play: function (e) {
        this.dict.hasOwnProperty(e) &&
            ((this.dict[e].currenttime = 0), (this.dict[e].volume = 1), this.dict[e].play());
    },
    get: function (e) {
        return this.dict.hasOwnProperty(e) ? this.dict[e] : null;
    },
}),
    (Music.prototype = {
        set: function (e, t, n) {
            this.soundbank.set(e, t, n, { required: !1 });
        },
        play: function (e, t) {
            (t = d(t, {})),
                (n = this.soundbank.get(e)),
                this.current !== e
                    ? (console.log("play " + e),
                      (c = this.soundbank.get(this.current)),
                      c && (c.pause(), (c.currentTime = 0)),
                      n &&
                          ((this.current = e),
                          setAudioLoop(n, d(t.loop, !1)),
                          setAudioFade(n, d(t.fadein, [1, 1, 0])),
                          (n.currenttime = d(t.currenttime, 0)),
                          (this.currentmusic = n.play())))
                    : n._loop || (n.stop(this.currentmusic), (this.currentmusic = n.play()));
        },
        fadeTo: function (e, t) {
            (c = this.soundbank.get(this.current)), c && setAudioFade(c, [c.volume, e, t]);
        },
    }),
    (ReturnSequence.prototype = {
        next: function () {
            return this.idx++, this.seq.shift();
        },
        length: function () {
            return this.seq.length;
        },
        getIdx: function () {
            return this.idx;
        },
    });
