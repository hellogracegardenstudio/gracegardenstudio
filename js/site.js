/* Grace Garden Studio
   Builds the project photos from js/project-data.js and runs the small
   pieces of behaviour: mobile menu, header, film button, the slope panorama
   switch, and the large photo viewer.

   The same script serves every language. It holds no wording of its own:
   photo text comes from project-data.js, and the few phrases it fills in
   (menu button, panorama buttons) are written in each page's HTML. */

(function () {
  'use strict';

  var project = window.GGS_PROJECT;
  var header = document.getElementById('site-header');

  // "en" or "zh", from <html lang="...">.
  var lang = (document.documentElement.lang || 'en').toLowerCase().split('-')[0];
  // "" on the English page, "../" on the Chinese page, which is one folder down (zh/).
  var root = document.documentElement.getAttribute('data-root') || '';

  // ---------- Small helpers ----------

  function make(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === null || value === undefined || value === false) return;
      if (key === 'text') node.textContent = value;
      else if (key === 'class') node.className = value;
      else node.setAttribute(key, value);
    });
    (children || []).forEach(function (child) {
      if (child) node.appendChild(child);
    });
    return node;
  }

  // A piece of text from project-data.js in the page's language:
  // "label_zh" on the Chinese page, falling back to the English "label".
  function say(item, key) {
    return (lang !== 'en' && item[key + '_' + lang]) || item[key];
  }

  function srcset(src, widths) {
    return widths.map(function (w) { return root + src + '-' + w + '.jpg ' + w + 'w'; }).join(', ');
  }

  function largest(src, widths) {
    return root + src + '-' + Math.max.apply(null, widths) + '.jpg';
  }

  // ---------- Before / Timber steps / New planting ----------

  var PHOTO_SIZES = '(min-width: 1200px) 370px, (min-width: 700px) 31vw, 92vw';

  // The three photos open together in the large viewer, as one set.
  var viewSet = null;

  function buildViews() {
    var list = document.getElementById('project-views');
    if (!list || !project.views) return;
    var widths = project.photoWidths;
    viewSet = { name: say(project, 'title'), photos: project.views };

    project.views.forEach(function (photo, index) {
      var image = make('img', {
        sizes: PHOTO_SIZES,
        srcset: srcset(photo.src, widths),
        src: largest(photo.src, widths),
        width: project.photoWidth,
        height: project.photoHeight,
        alt: say(photo, 'alt'),
        loading: 'lazy',
        decoding: 'async'
      });
      var link = make('a', { class: 'shot', href: largest(photo.src, widths) }, [image]);
      link.addEventListener('click', function (event) {
        if (!viewerReady) return; // falls back to opening the large photo itself
        event.preventDefault();
        openViewer(viewSet, index);
      });
      list.appendChild(make('li', { class: 'sequence-step' }, [
        make('figure', { class: 'shot-figure' }, [
          link,
          make('figcaption', { class: 'shot-caption' }, [
            make('span', { class: 'shot-label', text: say(photo, 'label') })
          ])
        ])
      ]));
    });
  }

  // ---------- The slope over time ----------
  // The current panorama is shown first. "View mature garden" fades the garden
  // visualization in over it, in place, and it stays until the visitor goes back.
  // On phones the whole panorama fits the width; "View larger" makes it taller
  // and scrollable sideways. It is never cropped or stretched.

  function buildSlope() {
    var slope = project.slope;
    var figure = document.getElementById('slope-figure');
    var stack = document.getElementById('slope-stack');
    var scroller = document.getElementById('slope-scroll');
    var actions = document.getElementById('slope-actions');
    var toggle = document.getElementById('slope-toggle');
    var zoom = document.getElementById('slope-zoom');
    var label = document.getElementById('slope-label');
    if (!slope || !figure || !stack || !scroller) return;

    var sizes = '(min-width: 760px) min(100vw, 1920px), clamp(660px, 186vw, 1020px)';
    function panorama(item, extraClass) {
      return make('img', {
        class: 'slope-image ' + extraClass,
        sizes: sizes,
        srcset: srcset(item.src, slope.widths),
        src: largest(item.src, slope.widths),
        width: item.width,
        height: item.height,
        alt: say(item, 'alt'),
        loading: 'lazy',
        decoding: 'async'
      });
    }
    var current = panorama(slope.current, 'slope-current');
    var mature = panorama(slope.mature, 'slope-mature');
    mature.setAttribute('aria-hidden', 'true');
    stack.appendChild(current);
    stack.appendChild(mature);

    function showMature(on) {
      figure.classList.toggle('is-mature', on);
      if (on) {
        current.setAttribute('aria-hidden', 'true');
        mature.removeAttribute('aria-hidden');
      } else {
        mature.setAttribute('aria-hidden', 'true');
        current.removeAttribute('aria-hidden');
      }
      if (label) label.hidden = !on;
    }

    // Sideways scrolling is reachable by keyboard whenever there is something to scroll.
    function syncScrollable() {
      var scrollable = scroller.scrollWidth > scroller.clientWidth + 1;
      if (scrollable) {
        scroller.setAttribute('tabindex', '0');
        scroller.setAttribute('role', 'group');
        scroller.setAttribute('aria-label', scroller.getAttribute('data-scroll-label') || '');
      } else {
        scroller.removeAttribute('tabindex');
        scroller.removeAttribute('role');
        scroller.removeAttribute('aria-label');
      }
    }

    function enlarge(on) {
      figure.classList.toggle('is-enlarged', on);
      if (zoom) zoom.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (!on) scroller.scrollLeft = 0;
      syncScrollable();
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        showMature(!figure.classList.contains('is-mature'));
      });
    }
    if (zoom) {
      zoom.setAttribute('aria-expanded', 'false');
      zoom.addEventListener('click', function () {
        enlarge(!figure.classList.contains('is-enlarged'));
      });
    }
    if (actions) actions.hidden = false;
    syncScrollable();
    window.addEventListener('resize', syncScrollable);
  }

  // ---------- Film ----------
  // A visible "Play film" button over the poster. The browser's own controls do
  // the rest. Nothing plays by itself, and the film does not loop.

  function setUpFilm() {
    var video = document.getElementById('film-video');
    var button = document.getElementById('film-play');
    if (!video || !button || typeof video.play !== 'function') return;

    function sync() {
      button.hidden = !(video.paused && (video.ended || video.currentTime === 0));
    }
    button.addEventListener('click', function () {
      if (video.ended) video.currentTime = 0;
      var started = video.play();
      button.hidden = true;
      video.focus();
      if (started && typeof started.catch === 'function') started.catch(sync);
    });
    ['play', 'playing', 'pause', 'ended', 'seeked'].forEach(function (name) {
      video.addEventListener(name, sync);
    });
    sync();
  }

  // ---------- Large photo viewer ----------

  var viewer = document.getElementById('viewer');
  var viewerStage = document.getElementById('viewer-stage');
  var viewerImage = null; // created the first time a photo is opened
  var viewerTitle = document.getElementById('viewer-title');
  var viewerPhases = document.getElementById('viewer-phases');
  var viewerClose = document.getElementById('viewer-close');
  var viewerReady = !!(viewer && viewerStage && typeof viewer.showModal === 'function');
  var current = { view: null, index: 0 };

  function showPhoto(index) {
    var photos = current.view.photos;
    var count = photos.length;
    current.index = ((index % count) + count) % count;
    var photo = photos[current.index];

    if (!viewerImage) {
      viewerImage = make('img', { alt: '' });
      viewerStage.appendChild(viewerImage);
    }
    viewerImage.setAttribute('sizes', '100vw');
    viewerImage.setAttribute('srcset', srcset(photo.src, project.photoWidths));
    viewerImage.setAttribute('src', largest(photo.src, project.photoWidths));
    viewerImage.setAttribute('alt', say(photo, 'alt'));

    viewerTitle.textContent = '';
    viewerTitle.appendChild(make('span', { class: 'viewer-view', text: say(current.view, 'name') }));
    viewerTitle.appendChild(make('span', { class: 'viewer-caption', text: say(photo, 'caption') || say(photo, 'label') }));

    Array.prototype.forEach.call(viewerPhases.children, function (button, i) {
      button.setAttribute('aria-pressed', i === current.index ? 'true' : 'false');
    });
  }

  function openViewer(view, index) {
    current.view = view;
    viewerPhases.textContent = '';
    view.photos.forEach(function (photo, i) {
      var button = make('button', { class: 'viewer-phase', type: 'button', text: say(photo, 'label') });
      button.addEventListener('click', function () { showPhoto(i); });
      viewerPhases.appendChild(button);
    });
    showPhoto(index);
    document.documentElement.classList.add('viewer-open');
    viewer.showModal();
  }

  function setUpViewer() {
    if (!viewerReady) return;
    viewerClose.addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('close', function () {
      document.documentElement.classList.remove('viewer-open');
    });
    viewer.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { showPhoto(current.index + 1); event.preventDefault(); }
      if (event.key === 'ArrowLeft') { showPhoto(current.index - 1); event.preventDefault(); }
    });
  }

  // ---------- Mobile menu ----------

  function setUpMenu() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    var label = document.querySelector('.nav-toggle-label');
    if (!toggle || !nav || !header) return;

    // The button's two labels are written in the page: its text, and data-close.
    var menuText = label ? label.textContent : '';
    var closeText = (label && label.getAttribute('data-close')) || menuText;

    function setOpen(open) {
      header.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? closeText : menuText;
    }

    toggle.addEventListener('click', function () {
      setOpen(!header.classList.contains('nav-open'));
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      // Once the window is wide enough that the stylesheet hides the Menu button.
      if (window.getComputedStyle(toggle).display === 'none') setOpen(false);
    });
  }

  // ---------- Header: small logo, divider line, current section ----------

  function setUpHeader() {
    if (!header) return;

    var heroLogo = document.querySelector('.hero-logo');
    if (heroLogo && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        header.classList.toggle('show-brand', !entries[0].isIntersecting);
      }, { rootMargin: '-64px 0px 0px 0px' }).observe(heroLogo);
    } else {
      header.classList.add('show-brand');
    }

    function onScroll() {
      header.classList.toggle('is-scrolled', window.scrollY > 4);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (!('IntersectionObserver' in window)) return;
    var links = {};
    Array.prototype.forEach.call(document.querySelectorAll('.nav-link'), function (link) {
      links[link.getAttribute('href').slice(1)] = link;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(links).forEach(function (id) {
          if (id === entry.target.id) links[id].setAttribute('aria-current', 'true');
          else links[id].removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  // ---------- Language links ----------

  // Switching language keeps the visitor in the section they were reading.
  function setUpLanguageLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('.lang-link'), function (link) {
      var page = link.getAttribute('href').split('#')[0];
      link.addEventListener('click', function () {
        var here = document.querySelector('.nav-link[aria-current="true"]');
        var section = here ? here.getAttribute('href') : '';
        link.setAttribute('href', page + (section && section !== '#home' ? section : ''));
      });
    });
  }

  // ---------- Go ----------

  setUpMenu();
  setUpHeader();
  setUpLanguageLinks();
  setUpViewer();
  setUpFilm();
  if (project) {
    buildViews();
    buildSlope();
  }
})();
