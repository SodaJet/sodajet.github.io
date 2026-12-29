// dy 的运行时只暴露公共声明中的方法。原生对象、回调和返回值沿用互动内容的调用约定。
(function (root, native, createCanvas, deferFeedReady) {
  'use strict';

  /*DY-API-START*/
  var names = [
    "createCanvas createImage createBuffer inflate loadFont setPreferredFramesPerSecond onWindowResize offWindowResize",
    "createInnerAudioContext getAudioContext addAudioTrack mergeVideo chooseVideo saveVideoToPhotosAlbum onAudioInterruptionBegin offAudioInterruptionBegin onAudioInterruptionEnd offAudioInterruptionEnd createVideo createOffscreenVideo",
    "createInteractiveButton showModal showActionSheet showToast hideToast showLoading hideLoading onTouchStart offTouchStart onTouchMove offTouchMove onTouchEnd offTouchEnd onTouchCancel offTouchCancel onKeyDown offKeyDown onKeyUp offKeyUp onMouseDown offMouseDown onMouseMove offMouseMove onMouseUp offMouseUp onWheel offWheel requestPointerLock vibrateShort vibrateLong",
    "onLifecycleChange offLifecycleChange",
    "getSafeArea onSafeAreaChange offSafeAreaChange deferFeedReady",
    "request"
  ].join(' ').split(' ');
  /*DY-API-END*/

  function mediaPlay(element) {
    var play = element.play.bind(element);
    return function () {
      var pending = play();
      if (pending && typeof pending.catch === 'function') pending.catch(function (cause) {
        // Resource errors already emit error; pause/stop can cancel a pending play without failing.
        if (element.error || (cause && cause.name === 'AbortError')) return;
        var event = new root.Event('error');
        event.errMsg = cause && cause.message || (typeof cause === 'string' && cause) || 'Playback failed';
        element.dispatchEvent(event);
      });
    };
  }

  function browserMedia(tag, onScreen) {
    var element = root.document.createElement(tag);
    var isVideo = tag === 'video';
    var player = element;
    if (isVideo) {
      element.playsInline = true;
      if (onScreen) {
        element.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none';
        root.document.body.appendChild(element);
      }
      element.paintTo = function (canvas, dx, dy, sx, sy, sw, sh) {
        var ctx = canvas && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
        if (!ctx || element.readyState < 2 || element.videoWidth <= 0 || element.videoHeight <= 0) return;
        if (!(sw > 0) || !(sh > 0)) return;
        ctx.drawImage(element, sx, sy, sw, sh, dx, dy, sw, sh);
      };
    } else {
      player = {
        pause: function () { element.pause(); },
        get buffered() {
          var ranges = element.buffered;
          for (var i = 0; i < ranges.length; i++) {
            if (ranges.start(i) <= element.currentTime && element.currentTime <= ranges.end(i)) return ranges.end(i);
          }
          return 0;
        },
      };
      ['src', 'autoplay', 'volume', 'loop', 'currentTime', 'duration', 'paused'].forEach(function (property) {
        Object.defineProperty(player, property, {
          get: function () { return element[property]; },
          set: function (value) { element[property] = value; },
        });
      });
    }
    function aspect() { return element.videoWidth / element.videoHeight; }
    function progress() { return { position: element.currentTime, duration: element.duration }; }
    function error(event) {
      var message = element.error && element.error.message || event && event.errMsg || 'Playback failed';
      return isVideo ? message : { errMsg: message };
    }
    var eventNames = ['Play', 'Pause', 'Ended', 'Canplay', 'Error', 'TimeUpdate', 'Stop'];
    eventNames = eventNames.concat(isVideo ? ['Candraw'] : ['Waiting', 'Seeking', 'Seeked']);
    eventNames.forEach(function (name) {
      var dom = name === 'Candraw' ? 'loadeddata' : name === 'Stop' ? 'dystop' : name.toLowerCase();
      var convert = name === 'Error' ? error : isVideo && name === 'TimeUpdate' ? progress
        : isVideo && (name === 'Canplay' || name === 'Candraw') ? aspect : null;
      events(player, element, name, dom, convert);
    });
    player.play = mediaPlay(element);
    player.seek = function (seconds) { element.currentTime = seconds; };
    player.stop = function () {
      element.pause();
      element.currentTime = 0;
      element.dispatchEvent(new root.Event('dystop'));
    };
    player.destroy = function () {
      eventNames.forEach(function (name) { player['off' + name](); });
      element.pause();
      element.removeAttribute('src');
      element.load();
      element.remove();
    };
    return player;
  }

  function browserPlatform() {
    var api = Object.create(null);
    var document = root.document;
    if (!document || !document.createElement) return api;
    var screen;
    api.createCanvas = function () {
      if (screen) return document.createElement('canvas');
      screen = document.querySelector('canvas');
      if (!screen) {
        screen = document.createElement('canvas');
        screen.width = root.innerWidth;
        screen.height = root.innerHeight;
        document.body.appendChild(screen);
      }
      return screen;
    };
    api.createImage = function () { return document.createElement('img'); };
    api.createVideo = function () { return browserMedia('video', true); };
    api.createOffscreenVideo = function () { return browserMedia('video', false); };
    api.createInnerAudioContext = function () { return browserMedia('audio', false); };
    var Context = root.AudioContext || root.webkitAudioContext;
    if (Context) {
      api.getAudioContext = function () {
        var context = new Context();
        context.createAudio = function () {
          var audio = document.createElement('audio');
          audio.play = mediaPlay(audio);
          audio.startTime = 0;
          audio.addEventListener('loadedmetadata', function () { audio.currentTime = audio.startTime; });
          audio.stop = function () {
            audio.pause();
            audio.currentTime = 0;
            if (audio.onstop) audio.onstop();
          };
          return audio;
        };
        return context;
      };
    }

    if (root.addEventListener) {
      installBrowserPCInput(api, root, document.documentElement, function (event) {
        return { clientX: event.clientX, clientY: event.clientY };
      });
      events(api, root, 'WindowResize', 'resize', function () {
        return { windowWidth: root.innerWidth, windowHeight: root.innerHeight };
      });
      function touchInfo(touch) {
        // 互动内容 screenX/Y 是互动内容窗口内的逻辑坐标。浏览器的 screenX/Y 还包含窗口在桌面上的偏移。
        return { identifier: touch.identifier, screenX: touch.clientX, screenY: touch.clientY,
          clientX: touch.clientX, clientY: touch.clientY, pageX: touch.pageX, pageY: touch.pageY };
      }
      ['TouchStart', 'TouchMove', 'TouchEnd', 'TouchCancel'].forEach(function (name) {
        events(api, root, name, name.toLowerCase(), function (event) {
          return { timeStamp: event.timeStamp, touches: Array.from(event.touches, touchInfo), changedTouches: Array.from(event.changedTouches, touchInfo) };
        });
      });
    }
    if (typeof document.addEventListener === 'function') {
      // 浏览器直开时，用页面可见性代替互动内容的前后台。
      api.onShow = function (callback) {
        document.addEventListener('visibilitychange', function () { if (!document.hidden) callback(); });
      };
      api.onHide = function (callback) {
        document.addEventListener('visibilitychange', function () { if (document.hidden) callback(); });
      };
    }
    if (root.navigator && typeof root.navigator.vibrate === 'function') {
      function vibrate(name, duration) {
        return function (options) {
          options = options || {};
          var ok = root.navigator.vibrate(duration);
          var result = { errMsg: name + (ok ? ':ok' : ':fail') };
          var callback = ok ? options.success : options.fail;
          if (callback) callback(result);
          if (options.complete) options.complete(result);
        };
      }
      api.vibrateShort = vibrate('vibrateShort', 15);
      api.vibrateLong = vibrate('vibrateLong', 400);
    }
    return api;
  }

  var host = native || root.tt || browserPlatform();
  var area = safeArea(host);

  // 生命周期：前后台来自宿主的 onShow / onHide，Feed 与详情来自容器的 sceneChange，SDK 加载时各注册一次。
  var visible = !(root.document && root.document.hidden === true);
  var scene = null;
  var watchers = new Map();
  var revision = 0;

  function notify(watcher, state) {
    try { watcher(state); } catch (error) { console.error('[dy] 生命周期回调执行失败', error); }
  }

  function publish(type, showOptions) {
    var state = { type: type, visible: visible, scene: scene };
    if (type === 'show' && showOptions && typeof showOptions === 'object') state.showOptions = showOptions;
    Object.freeze(state);
    // A callback may trigger another change; the remaining callbacks then skip this stale state.
    var current = ++revision;
    for (var entry of Array.from(watchers)) {
      if (current !== revision) break;
      if (watchers.get(entry[0]) === entry[1]) notify(entry[1], state);
    }
  }

  function updateScene(payload) {
    var next = payload && payload.scene;
    if ((next !== 'feed' && next !== 'detail') || scene === next) return;
    scene = next;
    publish('scene');
  }

  try {
    if (typeof host.onGameContainerEvent === 'function') host.onGameContainerEvent('sceneChange', updateScene);
  } catch (error) {
    console.warn('[dy] 场景监听注册失败', error);
  }
  function listenHost(name, handler) {
    try {
      if (typeof host[name] === 'function') host[name](handler);
    } catch (error) {
      console.warn('[dy] ' + name + ' 监听注册失败', error);
    }
  }
  listenHost('onShow', function (options) { visible = true; publish('show', options); });
  listenHost('onHide', function () { visible = false; publish('hide'); });

  // 和 tt.onFeedStatusChange 一样按函数注册、用同一个函数取消；注册时先同步交付一次当前状态。
  function onLifecycleChange(callback) {
    if (typeof callback !== 'function') throw new TypeError('Expected a lifecycle callback');
    if (watchers.has(callback)) return;
    var lastScene = scene;
    function watcher(state) {
      // Skipping a superseded change can leave this callback on the scene it already has.
      if (state.type === 'scene' && state.scene === lastScene) return;
      lastScene = state.scene;
      callback(state);
    }
    watchers.set(callback, watcher);
    notify(watcher, Object.freeze({ type: 'init', visible: visible, scene: scene }));
  }

  function offLifecycleChange(callback) {
    if (callback === undefined) watchers.clear();
    else watchers.delete(callback);
  }

  var container = {
    onLifecycleChange: onLifecycleChange,
    offLifecycleChange: offLifecycleChange,
    getSafeArea: area.getSafeArea,
    onSafeAreaChange: area.onSafeAreaChange,
    offSafeAreaChange: area.offSafeAreaChange,
    deferFeedReady: typeof deferFeedReady === 'function' ? deferFeedReady : function () { return function () {}; }
  };
  var dy = Object.create(null);
  names.forEach(function (name) {
    if (Object.prototype.hasOwnProperty.call(container, name)) dy[name] = container[name];
    else if (name === 'request') {
      if ('request' in host && typeof host.request === 'function') dy.request = function request(options) { return host.request(options); };
    } else if (name in host && typeof host[name] === 'function') dy[name] = host[name].bind(host);
  });
  // H5 转换器已经取过上屏画布；它与 document.createElement('canvas') 共享同一套画布领取逻辑。
  if (typeof createCanvas === 'function') dy.createCanvas = createCanvas;
  /*DY-FEATURES-START*/
  // 浏览器事件的参数与互动内容有差异。保留原函数与 DOM 监听器的对应关系，供 offXxx 取消。
  function events(api, target, name, event, convert) {
    var listeners = new Map();
    api['on' + name] = function (callback) {
      if (listeners.has(callback)) return;
      function handle(value) { callback(convert ? convert(value) : undefined); }
      listeners.set(callback, handle);
      target.addEventListener(event, handle);
    };
    api['off' + name] = function (callback) {
      if (callback === undefined) {
        listeners.forEach(function (handle) { target.removeEventListener(event, handle); });
        listeners.clear();
      } else if (listeners.has(callback)) {
        target.removeEventListener(event, listeners.get(callback));
        listeners.delete(callback);
      }
    };
  }

  // PC 输入使用互动内容窗口的逻辑坐标。模拟器按画布实际布局换算坐标。
  function installBrowserPCInput(api, target, lockElement, location) {
    ['KeyDown', 'KeyUp'].forEach(function (name) {
      events(api, target, name, name.toLowerCase(), function (event) {
        return { key: event.key, code: event.code, timeStamp: event.timeStamp };
      });
    });
    ['MouseDown', 'MouseUp', 'MouseMove', 'Wheel'].forEach(function (name) {
      events(api, target, name, name.toLowerCase(), function (event) {
        var point = location(event);
        var result = { x: point.clientX, y: point.clientY, timeStamp: event.timeStamp };
        if (name === 'MouseMove') {
          result.movementX = event.movementX;
          result.movementY = event.movementY;
        } else if (name === 'Wheel') {
          result.deltaX = event.deltaX;
          result.deltaY = event.deltaY;
          result.deltaZ = event.deltaZ;
        } else {
          result.button = event.button;
        }
        return result;
      });
    });
    if (lockElement && typeof lockElement.requestPointerLock === 'function') {
      api.requestPointerLock = function () {
        var request = lockElement.requestPointerLock();
        if (request && typeof request.catch === 'function') {
          request.catch(function (error) { console.warn('[dy] 指针锁定请求失败', error); });
        }
      };
    }
  }
  // SDK transport shared by the two CLIs and the standalone exporter.
  function sendFirstSceneReady(host, costTime, callbacks) {
    return host.reportScene({ sceneId: 7001, costTime, dimension: {}, metric: {}, ...callbacks });
  }
  function safeArea(host) {
    const BOUNDS_EPSILON = 2;
    const RESIZE_THRESHOLD = 16;
    const STALE_POLL_DELAYS = [32, 80, 160, 160];
    const listeners = new Map();
    let current = null;
    let receive = null;
    let listening = false;
    let revision = 0;
    let dispatch = null;
    let verifyNotifications = false;
    let confirmation;
    let settled = null;
    let stalePoll = null;

    // Web 预览会把受限宿主（如全局 tt）做成访问即抛的代理；探测失败时降级为无订阅，保留初始快照路径。
    function hostMethod(name) {
      try {
        const method = host[name];
        return typeof method === 'function' ? method : null;
      } catch (_) {
        return null;
      }
    }

    function rectangle(raw) {
      if (!raw || ![raw.left, raw.top, raw.right, raw.bottom].every(Number.isFinite) ||
          raw.right < raw.left || raw.bottom < raw.top) return null;
      const { left, top, right, bottom } = raw;
      return Object.freeze({ left, top, right, bottom, width: right - left, height: bottom - top });
    }

    function readSystemInfo() {
      const getSystemInfo = hostMethod('getSystemInfoSync');
      if (!getSystemInfo) return null;
      try { return getSystemInfo.call(host); } catch (_) { return null; }
    }

    function windowSize(info) {
      const width = Number.isFinite(info?.windowWidth) && info.windowWidth > 0 ? info.windowWidth : null;
      const height = Number.isFinite(info?.windowHeight) && info.windowHeight > 0 ? info.windowHeight : null;
      return width !== null && height !== null ? { width, height } : null;
    }

    function applyFallback(rect, raw, sysInfo) {
      const info = sysInfo !== undefined ? sysInfo : (readSystemInfo() || raw);
      if (!info || !/^(android|ios)$/i.test(info.platform)) return rect;
      const width = Number.isFinite(info?.windowWidth) && info.windowWidth > 0 ? info.windowWidth : null;
      const height = Number.isFinite(info?.windowHeight) && info.windowHeight > 0 ? info.windowHeight : null;
      // Android 横屏详情下宿主 deviceOrientation 字段可能仍报 "portrait"，优先以实际视口宽高判横竖屏。
      const landscape = (width !== null && height !== null && width !== height)
        ? width > height
        : info.deviceOrientation === 'landscape';
      const insetX = landscape ? 30 : 20;
      const insetY = landscape ? 20 : 30;
      let { left, top, right, bottom } = rect;
      if (left === 0) left = insetX;
      if (top === 0) top = insetY;
      if (width !== null && right === width) right = width - insetX;
      if (height !== null && bottom === height) bottom = height - insetY;
      if (right < left) { left = rect.left; right = rect.right; }
      if (bottom < top) { top = rect.top; bottom = rect.bottom; }
      return Object.freeze({ left, top, right, bottom, width: right - left, height: bottom - top });
    }

    function isOutOfBounds(rawRect, win) {
      if (!rawRect || !win) return false;
      return rawRect.left < -BOUNDS_EPSILON || rawRect.top < -BOUNDS_EPSILON ||
        rawRect.right > win.width + BOUNDS_EPSILON || rawRect.bottom > win.height + BOUNDS_EPSILON;
    }

    function isStaleAfterResize(rawRect, rawKey, win) {
      if (!rawRect || !rawKey || !win || !settled || !settled.win) return false;
      const prev = settled.win;
      const dw = Math.abs(win.width - prev.width);
      const dh = Math.abs(win.height - prev.height);
      if (dw <= RESIZE_THRESHOLD && dh <= RESIZE_THRESHOLD) return false;
      if (rawKey !== settled.rawKey) return false;
      // 窗口显著扩大后，safeArea 仍与旧快照逐字段相同且右/底边滞留在旧窗口内，判定为切页过渡残留。
      const grewW = win.width > prev.width + RESIZE_THRESHOLD;
      const grewH = win.height > prev.height + RESIZE_THRESHOLD;
      return (grewW && rawRect.right <= prev.width + BOUNDS_EPSILON) ||
        (grewH && rawRect.bottom <= prev.height + BOUNDS_EPSILON);
    }

    function evaluate(raw, sysInfo, allowStale = false) {
      const rawRect = rectangle(raw && raw.safeArea);
      if (!rawRect) return { status: 'invalid', value: null, win: null, rawKey: null };
      const avoidAreas = Array.isArray(raw.avoidAreas) ? raw.avoidAreas.map(rectangle).filter(Boolean) : [];
      const info = sysInfo !== undefined ? sysInfo : (readSystemInfo() || raw);
      const win = windowSize(info);
      const rawKey = JSON.stringify({ safeArea: rawRect, avoidAreas });
      if (isOutOfBounds(rawRect, win)) {
        return { status: 'out_of_bounds', value: null, win, rawKey };
      }
      const value = Object.freeze({
        safeArea: applyFallback(rawRect, raw, info),
        avoidAreas: Object.freeze(avoidAreas),
        hasAvoidAreas: avoidAreas.length > 0,
      });
      if (!allowStale && isStaleAfterResize(rawRect, rawKey, win)) {
        return { status: 'stale', value, win, rawKey };
      }
      return { status: 'ok', value, win, rawKey };
    }

    function recordSettled(res) {
      if (res && res.win && res.rawKey) settled = { win: res.win, rawKey: res.rawKey };
    }

    function cancelStalePoll() {
      if (!stalePoll) return;
      clearTimeout(stalePoll.timer);
      stalePoll = null;
    }

    function startStalePoll(allowFallbackRelease) {
      if (typeof setTimeout !== 'function' || !hostMethod('getSystemInfoSync')) return;
      cancelStalePoll();
      const poll = { timer: undefined, attempt: 0, allowFallbackRelease };
      stalePoll = poll;
      function step() {
        if (stalePoll !== poll) return;
        poll.timer = undefined;
        const isFinal = poll.attempt >= STALE_POLL_DELAYS.length;
        const before = revision;
        let info;
        try { info = host.getSystemInfoSync(); } catch (_) {}
        if (stalePoll !== poll || before !== revision) return;
        const res = evaluate(info, info, isFinal && poll.allowFallbackRelease);
        if (res.status === 'ok') {
          cancelStalePoll();
          recordSettled(res);
          if (JSON.stringify(current) !== JSON.stringify(res.value)) publish(res.value);
          return;
        }
        if (isFinal) {
          stalePoll = null;
          return;
        }
        poll.timer = setTimeout(step, STALE_POLL_DELAYS[poll.attempt++]);
      }
      poll.timer = setTimeout(step, STALE_POLL_DELAYS[poll.attempt++]);
    }

    function publish(value, excluded) {
      if (value !== null) cancelStalePoll();
      if (confirmation) {
        confirmation.candidates.delete(JSON.stringify(value));
        if (!confirmation.candidates.size) cancelConfirmation();
      }
      current = value;
      const version = ++revision;
      const previousDispatch = dispatch;
      dispatch = { delivered: new Set(excluded) };
      try {
        for (const [callback, acceptsNull] of [...listeners]) {
          if (version !== revision) break;
          if (!dispatch.delivered.has(callback) && listeners.has(callback) && (value || acceptsNull)) {
            dispatch.delivered.add(callback);
            try { callback(value); } catch (error) { console.error('[GameExtra.SafeArea]', error); }
          }
        }
      } finally {
        dispatch = previousDispatch;
      }
    }

    function query() {
      const before = revision;
      try {
        const info = host.getSystemInfoSync();
        const res = evaluate(info, info);
        if (before !== revision) return;
        if (res.status === 'ok') {
          cancelStalePoll();
          recordSettled(res);
          current = res.value;
        } else if (res.status === 'out_of_bounds' || res.status === 'stale') {
          current = null;
          startStalePoll(res.status === 'stale');
        } else {
          current = null;
        }
      } catch (_) { /* An event-only host can still supply the cached snapshot. */ }
    }

    function cancelConfirmation() {
      if (!confirmation) return;
      clearTimeout(confirmation.timer);
      confirmation = undefined;
    }

    function confirmLater(value, source) {
      if (typeof setTimeout !== 'function') return;
      const key = JSON.stringify(value);
      if (confirmation?.candidates.get(key) === source) return;
      const pending = confirmation ??= { candidates: new Map(), timer: undefined, attempt: 0 };
      pending.candidates.set(key, source);
      // A newly received snapshot gets a full confirmation window even if older ones are pending.
      clearTimeout(pending.timer);
      pending.attempt = 0;
      scheduleConfirmation(pending);
    }

    function scheduleConfirmation(pending) {
      const delays = [0, 32, 80, 160];
      if (!pending.candidates.size || pending.attempt === delays.length) {
        confirmation = undefined;
        return;
      }
      pending.timer = setTimeout(() => {
        if (confirmation !== pending) return;
        pending.timer = undefined;
        const before = revision;
        let res;
        try {
          const info = host.getSystemInfoSync();
          res = evaluate(info, info);
        } catch (_) {}
        if (confirmation !== pending) return;
        const latest = res && res.status === 'ok' ? res.value : null;
        const key = JSON.stringify(latest);
        if (before === revision && latest && pending.candidates.delete(key)) {
          recordSettled(res);
          if (key !== JSON.stringify(current)) publish(latest);
        }
        if (confirmation === pending && pending.timer === undefined) scheduleConfirmation(pending);
      }, delays[pending.attempt++]);
    }

    function connect(collectReplay = false) {
      if (receive) return;
      const before = revision;
      let subscribing = collectReplay;
      let replayed = false;
      function changed(raw) {
        if (receive !== changed) return;
        if (!rectangle(raw && raw.safeArea)) return;
        let res;
        if (verifyNotifications) {
          const before = revision;
          const getSystemInfo = hostMethod('getSystemInfoSync');
          if (!getSystemInfo || before !== revision || receive !== changed) return;
          let info;
          try { info = getSystemInfo.call(host); } catch (_) {}
          if (before !== revision || receive !== changed) return;
          res = evaluate(raw, info);
          const confirmedRes = evaluate(info, info);
          if (res.status === 'invalid') return;
          if (res.status === 'out_of_bounds' || res.status === 'stale') {
            if (subscribing) {
              current = null;
              replayed = true;
              startStalePoll(res.status === 'stale');
            } else if (confirmedRes.status === 'out_of_bounds' || confirmedRes.status === 'stale') {
              startStalePoll(confirmedRes.status === 'stale');
              if (current !== null) publish(null);
            }
            return;
          }
          const confirmed = confirmedRes.status === 'ok' ? confirmedRes.value : null;
          if (JSON.stringify(confirmed) !== JSON.stringify(res.value)) {
            confirmLater(res.value, changed);
            return;
          }
          if (JSON.stringify(current) === JSON.stringify(res.value)) return;
        } else {
          res = evaluate(raw);
          if (res.status === 'invalid') return;
          if (res.status === 'out_of_bounds' || res.status === 'stale') {
            startStalePoll(res.status === 'stale');
            if (subscribing) {
              current = null;
              replayed = true;
            } else if (current !== null) {
              publish(null);
            }
            return;
          }
        }
        cancelStalePoll();
        recordSettled(res);
        if (subscribing) {
          // A synchronous replay is part of the refresh, not a new dispatch to the same listeners.
          current = res.value;
          replayed = true;
        } else {
          publish(res.value);
        }
      }
      receive = changed;
      const subscribe = hostMethod('onSafeAreaChange');
      if (subscribe) {
        listening = true;
        try {
          subscribe.call(host, changed);
        } catch (_) {
          if (receive === changed) {
            listening = false;
            try { hostMethod('offSafeAreaChange')?.call(host, changed); } catch {}
          }
        }
      }
      subscribing = false;
      if (!replayed && revision === before && hostMethod('getSystemInfoSync')) query();
    }

    function getSafeArea() {
      if (!receive) connect();
      else if (!listening && hostMethod('getSystemInfoSync')) query();
      return current;
    }

    function refreshSafeArea() {
      // Pending snapshots can still be confirmed by the current getter after resubscribing.
      const previous = current;
      const previousDispatch = dispatch;
      const version = ++revision;
      cancelStalePoll();
      verifyNotifications = true;
      current = null;
      const unsubscribe = hostMethod('offSafeAreaChange');
      if (version !== revision) return current;
      if (receive && listening && unsubscribe) {
        const oldReceive = receive;
        receive = null;
        listening = false;
        try {
          unsubscribe.call(host, oldReceive);
        } catch (_) {
          if (version === revision) {
            receive = oldReceive;
            listening = true;
          }
        }
        if (version !== revision) return current;
        if (!receive) connect(true);
        else if (hostMethod('getSystemInfoSync')) query();
      } else if (!receive) connect(true);
      else if (hostMethod('getSystemInfoSync')) query();
      if (version === revision) {
        if (JSON.stringify(previous) !== JSON.stringify(current)) publish(current);
        else if (previousDispatch) publish(current, previousDispatch.delivered);
      }
      return current;
    }

    function onSafeAreaChange(callback) {
      if (typeof callback !== 'function') return;
      connect();
      listeners.set(callback, false);
    }

    function offSafeAreaChange(callback) { listeners.delete(callback); }

    function watchSafeArea(callback) {
      if (typeof callback !== 'function') throw new TypeError('Expected a safe area callback');
      let last;
      function deliver(value) {
        const key = JSON.stringify(value);
        if (key === last) return;
        last = key;
        try { callback(value); } catch (error) { console.error('[GameExtra.SafeArea]', error); }
      }
      connect();
      listeners.set(deliver, true);
      deliver(getSafeArea());
      return {
        get supportsChanges() { return listeners.has(deliver) && listening; },
        unsubscribe() {
          if (!listeners.delete(deliver)) return;
          if (listeners.size || !listening) return;
          const unsubscribeHost = hostMethod('offSafeAreaChange');
          if (!unsubscribeHost) return;
          cancelConfirmation();
          cancelStalePoll();
          const previous = receive;
          receive = null;
          listening = false;
          try { unsubscribeHost.call(host, previous); } catch (error) { console.warn('[GameExtra.SafeArea]', error); }
        }
      };
    }

    connect();
    return { getSafeArea, refreshSafeArea, onSafeAreaChange, offSafeAreaChange, watchSafeArea };
  }
  function longArticle(host, deferFeedReady, sendFirstSceneReady) {
    function unavailable(method) {
      return new Error("dy." + method + " is unavailable in the current host");
    }

    function request(send, operation) {
      return new Promise((resolve, reject) => {
        send({
          success: resolve,
          fail(reason) {
            if (reason instanceof Error) return reject(reason);
            const error = new Error(reason && reason.errMsg || String(reason || operation + " failed"));
            error.cause = reason;
            reject(error);
          },
        });
      });
    }

    function call(method, params = {}) {
      if (typeof host.callGameContainerMethod !== "function") throw unavailable(method);
      return request(callbacks => host.callGameContainerMethod({ method, params, ...callbacks }), method);
    }

    async function reportFirstSceneReady(costTimeMs) {
      if (!Number.isSafeInteger(costTimeMs) || costTimeMs < 0) {
        throw new RangeError("costTimeMs must be a non-negative integer in milliseconds");
      }
      if (typeof host.reportScene !== "function") throw unavailable("reportFirstSceneReady");
      if (typeof deferFeedReady === "function") {
        // The CLI owns the launch clock and the single 7001 notification.
        const ready = deferFeedReady();
        ready();
        return;
      }
      await request(callbacks => sendFirstSceneReady(host, costTimeMs, callbacks), "reportFirstSceneReady");
    }

    async function getLongArticleInfo() {
      const reply = await call("getLongArticleInfo");
      if (!reply || !reply.data || typeof reply.data.aid !== "string") {
        throw new Error("getLongArticleInfo returned an invalid aid");
      }
      return { aid: reply.data.aid };
    }

    async function enterDetail() {
      await call("enterDetail");
    }

    async function setBtnVisibility(show) {
      if (typeof show !== "boolean") throw new TypeError("show must be a boolean");
      await call("setBtnVisibility", { show });
    }

    return { getLongArticleInfo, enterDetail, setBtnVisibility, reportFirstSceneReady };
  }
  function cloudArchive(transport, getLongArticleInfo) {
    // AIGameCommonService on webcast.amemv.com; dy.request wraps the host's tt.request with the Douyin login.
    var endpoint = "https://webcast.amemv.com/webcast/game/ai_game_common/open/archive/";
    var limit = 500 * 1024;
    var tooLarge = 4001039;

    function error(code, message) { return { ok: false, code: code, message: message }; }

    function byteLength(value) {
      var size = 0;
      for (var i = 0; i < value.length; i++) {
        var character = value.charCodeAt(i);
        if (character < 128) size++;
        else if (character < 2048) size += 2;
        else if (character >= 0xd800 && character <= 0xdbff &&
                 value.charCodeAt(i + 1) >= 0xdc00 && value.charCodeAt(i + 1) <= 0xdfff) {
          size += 4;
          i++;
        } else size += 3;
        if (size > limit) break;
      }
      return size;
    }

    // i64 milliseconds; a gateway may render it as a decimal string.
    function timestamp(value) {
      if (value == null) return null;
      if (typeof value === "string" && /^\d+$/.test(value)) value = Number(value);
      return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
    }

    function send(op, data) {
      return new Promise(function (resolve, reject) {
        transport.request({
          url: endpoint + op,
          method: "POST",
          header: { "content-type": "application/json" },
          data: data,
          dataType: "json",
          success: resolve,
          fail: function (reason) {
            var detail = reason && (reason.errMsg || reason.message) || "unknown";
            if (reason && reason.errNo != null) detail += " (errNo " + reason.errNo + ")";
            reject(new Error("dy.request failed: " + detail));
          },
        });
      });
    }

    // The gateway's log id, for tracing a call on the server side.
    function logidOf(header) {
      if (!header || typeof header !== "object") return undefined;
      for (var key in header) if (key.toLowerCase() === "x-tt-logid" && header[key]) return String(header[key]);
    }

    function parseReply(reply, op) {
      var http = reply && reply.statusCode;
      if (!Number.isInteger(http) || http <= 0) return error(-1, "dy.request returned no statusCode");
      var body = reply.data;
      if (typeof body === "string") {
        try { body = JSON.parse(body); } catch (_) { /* keep the text for the HTTP error */ }
      }
      var obj = body !== null && typeof body === "object" && !Array.isArray(body);
      if (obj && body.BaseResp != null) {
        var base = body.BaseResp;
        if (!Number.isInteger(base.StatusCode)) return error(-2, "Invalid BaseResp");
        if (base.StatusCode !== 0) return error(base.StatusCode, base.StatusMessage || "Archive service error");
      }
      if (http < 200 || http >= 300) {
        return error(-1, "HTTP " + http + (typeof body === "string" && body ? ": " + body.slice(0, 200) : ""));
      }
      if (!obj) return error(-2, "Expected a JSON object");
      var time = timestamp(body.update_time);
      if (time === undefined) return error(-2, "Invalid update_time");
      if (op === "save") return time == null ? error(-2, "Missing update_time") : { ok: true, code: 0, updateTime: time };
      if (typeof body.exist !== "boolean" || (body.exist && typeof body.archive !== "string"))
        return error(-2, "Invalid archive response");
      return { ok: true, code: 0, exist: body.exist, archive: body.exist ? body.archive : null, updateTime: body.exist ? time : null };
    }

    // No client to create: every call resolves the current item, then calls the archive service with it.
    async function run(op, archive) {
      if (op === "save") {
        if (typeof archive !== "string") return error(-3, "Expected a string");
        if (byteLength(archive) > limit) return error(tooLarge, "Archive exceeds 500 KB");
      }
      if (!transport || typeof transport.request !== "function") return error(-1, "Cloud archive transport unavailable: no dy.request");
      var itemId;
      try {
        itemId = (await getLongArticleInfo()).aid;
      } catch (e) {
        return error(-1, "getLongArticleInfo failed: " + (e && e.message || e));
      }
      if (!itemId.trim()) return error(-1, "getLongArticleInfo returned an empty item id");
      var data = { item_id: itemId };
      if (op === "save") data.archive = archive;
      var reply;
      try {
        reply = await send(op, data);
      } catch (e) {
        return error(-1, e && e.message || "Transport failed");
      }
      var result = parseReply(reply, op);
      var logid = logidOf(reply.header);
      if (logid) result.logid = logid;
      return result;
    }

    // Calls run one at a time in call order: the server keeps the last save it receives,
    // so a later save must not overtake an earlier one, and a load after a save reads it back.
    var queue = Promise.resolve();
    function serial(op, archive) {
      var result = queue.then(function () { return run(op, archive); });
      queue = result.catch(function () {});
      return result;
    }

    return {
      loadArchive: function () { return serial("get"); },
      saveArchive: function (archive) { return serial("save", archive); },
    };
  }
  var article = longArticle(host, deferFeedReady, sendFirstSceneReady);
  Object.assign(dy, area, article, cloudArchive(dy, article.getLongArticleInfo));
  /*DY-FEATURES-END*/

  root.dy = Object.freeze(dy);
  if (typeof module !== 'undefined' && module.exports) module.exports = dy;
})(typeof GameGlobal !== 'undefined' && GameGlobal ? GameGlobal : typeof window !== 'undefined' && window ? window : globalThis,
   typeof tt !== 'undefined' ? tt : undefined,
   typeof __dyCreateCanvas === 'function' ? __dyCreateCanvas : undefined,
   typeof __dyDeferFeedReady === 'function' ? __dyDeferFeedReady : undefined);
