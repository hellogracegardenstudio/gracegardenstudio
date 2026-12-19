/* Grace Garden Studio
   Small pieces of behaviour shared by every page. All wording is written in the
   pages themselves (06_Tools/pages/), never here, so both languages stay complete.

   - Mobile menu and header line
   - Language links keep the visitor's place (#section and ?service=)
   - Old one-page addresses (/#project, /#services, ...) go to the new pages
   - The homepage's silent background film and its pause button
   - Silent case film and timed captions
   - The Transformation stages (matched photos crossfade in place)
   - The slope over time (today's panorama, then the garden visualization)
   - The photo viewer for the extra viewpoints
   - The inquiry form
*/
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  // Only fixed categories leave the browser. Never send full URLs or form values.
  var preview = location.origin === 'http://127.0.0.1:4281';
  var live = /^https:\/\/(www\.)?gracegardenstudio\.com$/.test(location.origin);
  var script = document.currentScript;
  var allowed = navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
  var counter = allowed && (preview ? '/api/count' : live && script && script.dataset.countUrl);
  var pageType = document.body.className.split(' ')[0].replace('page-', '');
  function count(event) {
    if (!counter || !window.fetch) return;
    var device = matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop';
    var lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
    fetch(counter, { method: 'POST', body: [device, lang, pageType, event].join('.'), keepalive: true,
      credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' }).catch(function () {});
  }
  if (allowed && live && script && script.dataset.cfToken) {
    var beacon = document.createElement('script');
    beacon.type = 'module';
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.setAttribute('data-cf-beacon', JSON.stringify({token:script.dataset.cfToken}));
    document.head.appendChild(beacon);
  }
  if (counter) {
    var ref = new URLSearchParams(location.search).get('ref');
    var source = 'unknown';
    try {
      if (document.referrer) {
        var from = new URL(document.referrer);
        if (from.origin === location.origin) source = 'internal';
        else if (/(^|\.)(google\.com|bing\.com|duckduckgo\.com|search\.yahoo\.com|baidu\.com)$/.test(from.hostname)) source = 'search';
        else source = 'external';
      }
    } catch (_) {}
    if (source !== 'internal' && (ref === 'friend' || ref === 'businesscard')) source = ref;
    count('view');
    if (source !== 'internal') count(source);
    var readTimer;
    function watchReading() {
      clearTimeout(readTimer);
      if (!document.hidden) readTimer = setTimeout(function () {
        count('read30');
        document.removeEventListener('visibilitychange', watchReading);
      }, 30000);
    }
    watchReading();
    document.addEventListener('visibilitychange', watchReading);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a) return;
      if (a.protocol === 'mailto:') return count('email');
      if (a.origin !== location.origin) return;
      if (a.pathname.includes('/journal/')) count('journal');
      if (a.pathname.endsWith('/contact/')) count('contact');
    });
  }

  /* ------------------------------------------------ old addresses */

  // The previous site was one page with sections. Send old links to the new pages.
  if (document.body.classList.contains('page-home') && location.hash) {
    var moved = {
      '#project': 'gardens/orinda-hillside-garden/',
      '#film': 'gardens/orinda-hillside-garden/#vision',
      '#slope': 'gardens/orinda-hillside-garden/#next',
      '#services': 'services/',
      '#about': 'about/',
      '#contact': 'contact/'
    };
    if (moved[location.hash]) {
      location.replace(new URL(moved[location.hash], location.href.split('#')[0]).href);
      return;
    }
  }

  /* ------------------------------------------------ header and menu */

  var header = $('[data-header]');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var toggle = $('[data-nav-toggle]');
  var nav = $('[data-nav]');
  if (toggle && nav) {
    var label = $('.nav-toggle__label', toggle);
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.documentElement.classList.toggle('no-scroll', open);
      label.textContent = open ? label.dataset.close : label.dataset.open;
    };
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1000) setMenu(false); });
  }

  /* ------------------------------------------------ language links keep the place */

  var langLinks = $$('[data-lang-switch]');
  langLinks.forEach(function (a) { a.dataset.base = a.getAttribute('href'); });
  function updateLangLinks() {
    langLinks.forEach(function (a) { a.setAttribute('href', a.dataset.base + location.search + location.hash); });
  }
  updateLangLinks();
  window.addEventListener('hashchange', updateLangLinks);

  /* ------------------------------------------------ homepage film (silent loop) */

  // Plays by itself, muted, unless the visitor prefers reduced motion. The button pauses
  // and restarts it; it also pauses while the hero is off screen, to save battery.
  $$('[data-hero]').forEach(function (hero) {
    var video = $('[data-hero-video]', hero);
    var toggle = $('[data-hero-toggle]', hero);
    if (!video) return;
    var heroVisible = true;
    var lines = $$('[data-story-at]', hero);
    var currentLine = 0;
    var visitLink = $('[data-closing-link]', hero);
    var defaultLabel = visitLink && visitLink.textContent;
    var cues = Array.from(lines, function (line) { return Number(line.dataset.storyAt); });
    var loopDissolve = Number(hero.dataset.loopDissolve || 0);
    var halfFade = Number(hero.dataset.dissolve || 1.4) / 2;
    function paintStory(t) {
      if (!lines.length) return;
      // The renderer finishes the last-to-first dissolve at EOF.
      var wrap = video.duration - halfFade;
      var index = 0;
      while (index + 1 < cues.length && t >= cues[index + 1]) index++;
      // Leave the closing dissolve free of captions before the title returns.
      var lastEnd = loopDissolve ? video.duration - loopDissolve : wrap;
      var start = cues[index], end = cues[index + 1] || lastEnd;
      if (t >= wrap) {
        index = 0;
        start = wrap;
        end = Infinity;
      } else if (index === 0) {
        start = -halfFade;
      }
      if (index !== currentLine) {
        lines[currentLine].classList.remove('is-current');
        lines[currentLine].style.removeProperty('opacity');
        lines[index].classList.add('is-current');
        currentLine = index;
        if (visitLink) {
          visitLink.textContent = index === lines.length - 1 ? visitLink.dataset.closingLink : defaultLabel;
        }
      }
      // Fade out and in on opposite halves, never superimpose two sentences.
      var x = Math.min(1, Math.max(0, Math.min(t - start, end - t) / halfFade));
      var opacity = (reduceMotion && t < lastEnd) || !isFinite(x) ? '1' : (x * x * (3 - 2 * x)).toFixed(3);
      // The caption and its consultation link share one frame-by-frame fade.
      var alpha = String(Number(opacity));
      if (lines[index].style.opacity !== alpha) lines[index].style.opacity = alpha;
      if (visitLink && visitLink.style.opacity !== alpha) {
        visitLink.style.opacity = alpha;
        visitLink.style.visibility = alpha === '0' ? 'hidden' : '';
      }
    }
    var pendingScene = null;
    function shadeSteps() {
      if (video.seeking) return;
      pendingScene = null;
      paintStory(video.currentTime);
    }
    ['seeked', 'loadedmetadata', 'pause', 'playing'].forEach(function (event) {
      video.addEventListener(event, shadeSteps);
    });
    if (video.requestVideoFrameCallback) {
      function onFrame(now, frame) {
        if (!video.seeking) paintStory(frame.mediaTime);
        video.requestVideoFrameCallback(onFrame);
      }
      video.requestVideoFrameCallback(onFrame);
    } else {
      var pendingFrame;
      function tick() {
        shadeSteps();
        pendingFrame = video.paused ? null : requestAnimationFrame(tick);
      }
      video.addEventListener('playing', function () { if (!pendingFrame) tick(); });
      if (!video.paused) tick();
    }
    shadeSteps();
    var heldByVisitor = reduceMotion;
    var sync = function () {
      if (!toggle) return;
      var paused = video.paused;
      if (paused) toggle.setAttribute('data-paused', ''); else toggle.removeAttribute('data-paused');
      toggle.setAttribute('aria-label', paused ? toggle.getAttribute('data-label-play') : toggle.getAttribute('data-label-pause'));
      $('.hero__toggle-text', toggle).textContent = paused ? toggle.getAttribute('data-text-play') : toggle.getAttribute('data-text-pause');
    };
    // If the phone refuses to autoplay (iPhone Low Power Mode, Android Data Saver),
    // start the film on the visitor's first touch, click or key press anywhere on the page.
    var gestures = ['touchend', 'pointerup', 'click', 'keydown'];
    var armed = false;
    var onGesture = function () {
      gestures.forEach(function (name) { document.removeEventListener(name, onGesture, true); });
      armed = false;
      if (heroVisible && !heldByVisitor && video.paused) start();
    };
    var armFirstGesture = function () {
      if (armed || reduceMotion || heldByVisitor) return;
      armed = true;
      gestures.forEach(function (name) { document.addEventListener(name, onGesture, { capture: true, passive: true }); });
    };
    var start = function () { var p = video.play(); if (p && p.catch) p.catch(function () { sync(); armFirstGesture(); }); };
    if (reduceMotion) { video.autoplay = false; video.pause(); }
    // The browser can keep the first selected MP4 after a resize. Use the
    // same media rule as the HTML and switch only when it changes.
    var portrait = $('source[media]', video);
    var landscape = $('source:not([media])', video);
    if (portrait && landscape && window.matchMedia) {
      var layout = window.matchMedia(portrait.media);
      var widePoster = video.poster;
      var resumeTime = null;
      function updateFilm() {
        var src = layout.matches ? portrait.src : landscape.src;
        var poster = layout.matches ? widePoster.replace('-1920.jpg', '-portrait.jpg') : widePoster;
        if (poster && video.poster !== poster) video.poster = poster;
        if ((video.src || video.currentSrc || src) === src) return;
        // Keep the original time through rapid changes before metadata loads.
        if (resumeTime === null) resumeTime = video.currentTime;
        var playing = !video.paused && heroVisible && !heldByVisitor;
        video.autoplay = false;
        video.src = src;
        if (playing) start();
      }
      video.addEventListener('loadedmetadata', function () {
        if (resumeTime === null || video.currentSrc !== video.src) return;
        if (resumeTime > 0 && resumeTime < video.duration) video.currentTime = resumeTime;
        resumeTime = null;
        shadeSteps();
      });
      if (layout.addEventListener) layout.addEventListener('change', updateFilm);
      else layout.addListener(updateFilm);
      window.addEventListener('pageshow', updateFilm);
      updateFilm();
    }
    if (toggle) toggle.hidden = false;
    var controls = $('.story-controls', hero);
    if (controls && cues.length) {
      controls.hidden = false;
      function stepScene(direction) {
        heldByVisitor = true;
        video.pause();
        var i = ((pendingScene === null ? currentLine : pendingScene) + direction + cues.length) % cues.length;
        // Land on a fully visible caption and hold until the visitor presses play.
        var target = cues[i] + halfFade + 0.04;
        pendingScene = i;
        video.currentTime = target;
        // Update captions when the requested frame has decoded.
        $('[data-scene-status]', controls).textContent = lines[i].textContent;
        sync();
      }
      $$('[data-step]', controls).forEach(function (button) {
        button.addEventListener('click', function () { stepScene(Number(button.dataset.step)); });
      });
      controls.addEventListener('keydown', function (e) {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          stepScene(e.key === 'ArrowLeft' ? -1 : 1);
        }
      });
      var touch;
      hero.addEventListener('touchstart', function (e) {
        touch = e.touches.length === 1 && !e.target.closest('button,a') ? e.touches[0] : null;
      }, {passive:true});
      hero.addEventListener('touchcancel', function () { touch = null; });
      hero.addEventListener('touchend', function (e) {
        if (!touch) return;
        var dx = e.changedTouches[0].clientX - touch.clientX;
        var dy = e.changedTouches[0].clientY - touch.clientY;
        touch = null;
        if (Math.abs(dx) >= 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) stepScene(dx < 0 ? 1 : -1);
      }, {passive:true});
    }
    if (toggle) toggle.addEventListener('click', function () {
      if (video.paused) { heldByVisitor = false; start(); } else { heldByVisitor = true; video.pause(); }
    });
    ['play', 'playing', 'pause'].forEach(function (name) { video.addEventListener(name, sync); });
    if ('IntersectionObserver' in window) {
      var heroWatcher = new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) { if (!heldByVisitor && video.paused) start(); }
        else if (!video.paused) video.pause();
      }, { threshold: 0.1 });
      heroWatcher.observe(hero);
    }
    sync();
  });

  /* ------------------------------------------------ full film */

  $$('[data-film]').forEach(function (figure) {
    var v = $('video', figure), tools = $('.film__tools', figure);
    var btn = $('button', tools), range = $('input', tools), clock = $('.film__time', tools);
    var cues = $$('[data-at]', figure);
    var held = reduceMotion, visible = false;
    v.controls = false;
    v.muted = true;
    tools.hidden = false;
    function sync() {
      var t = v.currentTime;
      var i = cues.length - 1;
      while (i > 0 && t < Number(cues[i].dataset.at)) i--;
      cues.forEach(function (cue, j) { cue.classList.toggle('shown', i === j); });
      btn.textContent = v.ended ? btn.dataset.replay : v.paused ? btn.dataset.play : btn.dataset.pause;
      range.value = t;
      clock.textContent = Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + ' / 1:00';
      range.setAttribute('aria-valuetext', clock.textContent);
    }
    function play() {
      var request = v.play();
      if (request) request.catch(sync);
    }
    function toggle() {
      held = !v.paused;
      if (held) v.pause();
      else { if (v.ended) v.currentTime = 0; play(); }
    }
    btn.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    range.addEventListener('input', function () { v.currentTime = Number(range.value); sync(); });
    ['play', 'pause', 'ended', 'seeked', 'timeupdate'].forEach(function (e) { v.addEventListener(e, sync); });
    function update() {
      if (!visible || document.hidden) v.pause();
      else if (!held && !v.ended && v.paused) play();
    }
    document.addEventListener('visibilitychange', update);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].intersectionRatio >= 0.35;
        update();
      }, {threshold: [0, 0.35]}).observe(v);
    }
    sync();
  });

  /* ------------------------------------------------ transformation stages */

  $$('[data-stage]').forEach(function (stage) {
    var images = $$('.stage__img', stage);
    var notes = $$('.stage__note', stage);
    var buttons = $$('[data-stage-go]', stage);
    var current = 0;
    var go = function (index) {
      current = (index + images.length) % images.length;
      [images, notes].forEach(function (list) {
        list.forEach(function (el, i) {
          el.classList.toggle('is-active', i === current);
          if (i === current) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true');
        });
      });
      buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === current)); });
    };
    // Load the other stages early so the crossfade never waits for a photo.
    images.forEach(function (img) { img.loading = 'eager'; });
    buttons.forEach(function (b) { b.addEventListener('click', function () { go(Number(b.dataset.stageGo)); }); });
    var prev = $('[data-stage-prev]', stage);
    var next = $('[data-stage-next]', stage);
    if (prev) prev.addEventListener('click', function () { go(current - 1); });
    if (next) next.addEventListener('click', function () { go(current + 1); });
  });

  /* ------------------------------------------------ the slope over time */

  $$('[data-pano]').forEach(function (pano) {
    var track = $('[data-pano-track]', pano);
    var frame = $('[data-pano-frame]', pano);
    var scroller = $('[data-pano-scroll]', pano);
    var status = $('[data-pano-status]', pano);
    var controls = $('[data-pano-controls]', pano);
    var future = $('.pano__img--future', pano);
    var showButtons = $$('[data-pano-show]', pano);
    var playButton = $('[data-pano-play]', pano);
    var zoomButton = $('[data-pano-zoom]', pano);
    var todayText = showButtons[0].textContent;
    var zoom = 2.4;                   // how far in the reveal starts
    var animation = null;
    var timer = null;
    var watcher = null;
    // Once the visitor chooses a view or enlarges it, the sequence never starts by itself.
    var takeControl = function () { if (watcher) { watcher.disconnect(); watcher = null; } };

    controls.hidden = false;
    if (playButton && (reduceMotion || !track.animate)) playButton.hidden = true;

    var stop = function () {
      if (animation) { animation.cancel(); animation = null; }
      clearTimeout(timer);
      track.style.transform = '';
    };
    var show = function (isFuture) {
      pano.classList.toggle('is-future', isFuture);
      if (isFuture) future.removeAttribute('aria-hidden'); else future.setAttribute('aria-hidden', 'true');
      status.textContent = isFuture ? status.dataset.futureLabel : todayText;
      showButtons.forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.panoShow === 'future') === isFuture)); });
    };
    // 1 begin at the left staircase, 2 reveal left to right with a slow start,
    // 3 settle on the whole panorama with both stairs, 4 fade to the visualization, 5 hold.
    var play = function () {
      if (pano.classList.contains('is-enlarged')) enlarge(false);
      stop();
      show(false);
      var end = (1 - 1 / zoom) * 100;
      animation = track.animate([
        { transform: 'scale(' + zoom + ') translateX(0%)', offset: 0 },
        { transform: 'scale(' + zoom + ') translateX(0%)', offset: 0.1, easing: 'cubic-bezier(0.6, 0, 0.3, 1)' },
        { transform: 'scale(' + zoom + ') translateX(-' + end + '%)', offset: 0.64, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
        { transform: 'scale(1) translateX(0%)', offset: 1 }
      ], { duration: 13000, fill: 'forwards' });
      animation.onfinish = function () {
        animation = null;
        track.style.transform = '';
        timer = setTimeout(function () { show(true); }, 1500);
      };
    };

    showButtons.forEach(function (b) {
      b.addEventListener('click', function () { takeControl(); stop(); show(b.dataset.panoShow === 'future'); });
    });
    if (playButton) playButton.addEventListener('click', function () { takeControl(); play(); });

    var enlarge = function (on) {
      stop();
      pano.classList.toggle('is-enlarged', on);
      zoomButton.setAttribute('aria-expanded', String(on));
      zoomButton.textContent = on ? zoomButton.dataset.labelOut : zoomButton.dataset.labelIn;
      scroller.scrollLeft = 0;
      if (on) {
        scroller.setAttribute('tabindex', '0');
        scroller.setAttribute('role', 'group');
        scroller.setAttribute('aria-label', scroller.dataset.scrollLabel);
      } else {
        ['tabindex', 'role', 'aria-label'].forEach(function (a) { scroller.removeAttribute(a); });
      }
    };
    zoomButton.addEventListener('click', function () { takeControl(); enlarge(!pano.classList.contains('is-enlarged')); });

    // The whole of today's garden is shown, still; the visitor switches views with the buttons.
  });

  /* ------------------------------------------------ photo viewer */

  var dialog = $('[data-viewer-dialog]');
  if (dialog && dialog.showModal) {
    var viewImg = $('[data-viewer-img]', dialog);
    var viewText = $('[data-viewer-text]', dialog);
    var group = [];
    var index = 0;
    var opener = null;
    var showPhoto = function (i) {
      index = (i + group.length) % group.length;
      var link = group[index];
      viewImg.src = link.getAttribute('href');
      viewImg.alt = $('img', link).alt;
      viewText.textContent = link.dataset.viewerCaption;
    };
    $$('[data-viewer]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        opener = link;
        group = $$('[data-viewer-group="' + link.dataset.viewerGroup + '"]');
        showPhoto(group.indexOf(link));
        dialog.showModal();
      });
    });
    $('[data-viewer-close]', dialog).addEventListener('click', function () { dialog.close(); });
    $('[data-viewer-prev]', dialog).addEventListener('click', function () { showPhoto(index - 1); });
    $('[data-viewer-next]', dialog).addEventListener('click', function () { showPhoto(index + 1); });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') showPhoto(index - 1);
      if (e.key === 'ArrowRight') showPhoto(index + 1);
    });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () { if (opener) opener.focus(); });
  }

  /* ------------------------------------------------ inquiry form */

  var form = $('[data-inquiry]');
  if (form) {
    var d = form.dataset;
    var endpoint = (d.endpoint || '').trim();
    var statusBox = $('[data-inquiry-status]', form);
    var submit = $('[data-inquiry-submit]', form);
    var photosField = $('[data-photos]', form);
    var photosInput = $('#f-photos', form);
    var maxFiles = 5;
    var maxBytes = 35000000;
    var allowed = /\.(jpe?g|png|heic|heif|webp)$/i;

    var local = endpoint === '/api/inquiry' && location.hostname === '127.0.0.1';
    var relay = endpoint === 'https://formsubmit.co/ajax/' + d.email;
    var relayNote = $('[data-relay-note]', form);
    if (relayNote) relayNote.hidden = !relay;
    submit.disabled = !endpoint;
    photosField.hidden = photosInput.disabled = !endpoint;
    if (local) {
      var note = $('[data-local-note]', form);
      note.textContent = d.msgPreview;
      note.hidden = false;
    }
    // ?service=consultation or ?service=seasonal-visit from the Services page buttons.
    var wanted = new URLSearchParams(location.search).get('service');
    if (wanted) {
      var radio = $('input[name="service"][value="' + wanted.replace(/[^a-z-]/g, '') + '"]', form);
      if (radio) radio.checked = true;
    }

    var setStatus = function (text, isError) {
      statusBox.textContent = text;
      statusBox.hidden = !text;
      statusBox.classList.toggle('is-error', !!isError);
    };
    var setError = function (id, text) {
      var box = $('#' + id + '-error', form);
      var control = id === 'f-service' ? $('#f-service', form) : $('#' + id, form);
      box.textContent = text || '';
      box.hidden = !text;
      if (id !== 'f-service') {
        if (text) {
          control.setAttribute('aria-invalid', 'true');
          control.setAttribute('aria-errormessage', id + '-error');
        } else {
          control.removeAttribute('aria-invalid');
          control.removeAttribute('aria-errormessage');
        }
      }
      return !text;
    };
    var value = function (name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; };

    var validate = function () {
      var firstBad = null;
      var check = function (id, ok, message) {
        setError(id, ok ? '' : message);
        if (!ok && !firstBad) firstBad = id === 'f-service' ? $('input[name="service"]', form) : $('#' + id, form);
      };
      check('f-name', value('name') !== '', d.msgRequired);
      var email = value('email');
      check('f-email', email !== '' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), email ? d.msgEmail : d.msgRequired);
      check('f-city', value('city') !== '', d.msgRequired);
      check('f-service', !!$('input[name="service"]:checked', form), d.msgService);
      check('f-message', value('message') !== '', d.msgRequired);
      if (endpoint && photosInput.files) {
        var files = Array.prototype.slice.call(photosInput.files);
        var photoProblem = '';
        if (files.length > maxFiles) photoProblem = d.msgFilesCount;
        else if (files.some(function (f) { return !allowed.test(f.name); })) photoProblem = d.msgFilesType;
        else if (files.some(function (f) { return !f.size || f.size > maxBytes; })) photoProblem = d.msgFilesSize;
        check('f-photos', !photoProblem, photoProblem);
      }
      if (firstBad) {
        setStatus(d.msgSummary, true);
        firstBad.focus();
        return false;
      }
      setStatus('');
      return true;
    };

    // Decode one at a time on mobile. Re-encoding also drops camera metadata.
    async function preparePhoto(file) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      var canvas = document.createElement('canvas');
      try {
        img.src = url;
        await img.decode();
        var scale = Math.min(1, 2048 / Math.max(img.naturalWidth, img.naturalHeight));
        for (var quality of [0.88, 0.8, 0.74]) {
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          var jpg = await new Promise(function (resolve) { canvas.toBlob(resolve, 'image/jpeg', quality); });
          // Five files fit below the relay's combined 10 MB limit.
          if (jpg && jpg.size && jpg.size <= 1700000) return jpg;
          scale *= 0.8;
        }
        throw new Error('Photo too large');
      } finally {
        canvas.width = canvas.height = 0;
        URL.revokeObjectURL(url);
      }
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (submit.disabled || !validate() || value('website')) return;
      var photos = Array.from(photosInput.files || []);
      var data = new FormData(form);
      data.delete('photos');
      data.set('language', document.documentElement.lang);
      var url = endpoint;
      var receipt;
      var headers = { Accept: 'application/json' };
      if (relay) {
        data.set('service', $('input[name="service"]:checked', form).dataset.label);
        data.delete('website');
        data.set('_honey', '');
        data.set('_subject', 'Grace Garden Studio | Garden inquiry');
        if (photos.length) {
          // The AJAX endpoint acknowledges files but only delivers text.
          url = endpoint.replace('/ajax/', '/');
          receipt = location.origin + location.pathname + '?received=photos';
          data.set('_next', receipt);
          data.set('_captcha', 'false');
          data.set('photo_count', String(photos.length));
          headers = {};
        } else {
          data.set('_template', 'table');
          headers['Content-Type'] = 'application/json';
          data = JSON.stringify(Object.fromEntries(data));
        }
      }
      submit.disabled = photosInput.disabled = true;
      var timeout;
      try {
        if (photos.length) setStatus(d.msgPreparing, false);
        for (var i = 0; i < photos.length; i++) {
          try {
            var file = await preparePhoto(photos[i]);
            data.append(relay ? 'attachment' + (i || '') : 'photos', file, 'garden-' + (i + 1) + '.jpg');
          } catch (err) {
            var problem = d.msgUnreadable.replace('#', i + 1);
            setError('f-photos', problem);
            setStatus(problem, true);
            return;
          }
        }
        setStatus(d.msgSending, false);
        var request = new AbortController();
        timeout = setTimeout(function () { request.abort(); }, 150000);
        var response = await fetch(url, { method: 'POST', body: data, headers: headers,
          signal: request.signal, redirect: receipt ? 'follow' : 'error', credentials: 'omit' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        if (receipt) {
          if (!response.redirected || response.url !== receipt) throw new Error('Unconfirmed delivery');
        } else {
          var result = await response.json();
          var accepted = relay ? (result.success === true || result.success === 'true') :
            result.ok === true && !!result.preview === local;
          if (!accepted) throw new Error('No receipt');
        }
        count('receipt');
        form.reset();
        if (wanted && radio) radio.checked = true;
        setStatus(local ? d.msgPreviewOk : d.msgSuccess, false);
      } catch (err) {
        setStatus(local ? d.msgPreviewError : (d.msgUncertain || d.msgFailure), true);
      } finally {
        clearTimeout(timeout);
        submit.disabled = photosInput.disabled = false;
        statusBox.focus();
      }
    });
  }
})();
