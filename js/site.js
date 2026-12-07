/* Grace Garden Studio
   Builds the project gallery from js/project-data.js and runs the small
   pieces of behaviour: mobile menu, header, and the large photo viewer.

   The same script serves every language. It holds no wording of its own:
   photo text comes from project-data.js, and the few phrases it fills in
   (menu button, "show more") are written in each page's HTML. */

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

  function twoDigits(n) {
    return n < 10 ? '0' + n : String(n);
  }

  // ---------- Completed panorama ----------

  function buildPanorama() {
    var holder = document.getElementById('panorama-scroll');
    var label = document.getElementById('panorama-label');
    var pano = project.panorama;
    if (!holder || !pano) return;

    holder.appendChild(make('img', {
      sizes: '(min-width: 760px) min(100vw, 1920px), clamp(660px, 186vw, 1020px)',
      srcset: srcset(pano.src, pano.widths),
      src: largest(pano.src, pano.widths),
      width: pano.width,
      height: pano.height,
      alt: say(pano, 'alt'),
      fetchpriority: 'high',
      decoding: 'async'
    }));
    if (label) label.textContent = say(pano, 'label');

    // On phones the panorama scrolls sideways; make that reachable by keyboard too.
    function syncScrollable() {
      var scrollable = holder.scrollWidth > holder.clientWidth + 1;
      if (scrollable) {
        holder.setAttribute('tabindex', '0');
        holder.setAttribute('role', 'group');
        holder.setAttribute('aria-label', holder.getAttribute('data-scroll-label') || say(pano, 'label'));
      } else {
        holder.removeAttribute('tabindex');
        holder.removeAttribute('role');
        holder.removeAttribute('aria-label');
      }
    }
    syncScrollable();
    window.addEventListener('resize', syncScrollable);
  }

  // ---------- Before / Phase 1 / Phase 2 sequences ----------

  var PHOTO_SIZES = '(min-width: 1200px) 370px, (min-width: 700px) 31vw, 92vw';

  function buildCaption(photo) {
    var caption = make('figcaption', { class: 'shot-caption' });
    var label = say(photo, 'label');
    var note = say(photo, 'caption');
    if (note && note.indexOf(label) === 0) {
      caption.appendChild(make('span', { class: 'shot-label', text: label }));
      caption.appendChild(make('span', { class: 'shot-note', text: note.slice(label.length) }));
    } else {
      caption.appendChild(make('span', { class: 'shot-label', text: note || label }));
    }
    return caption;
  }

  function buildSequence(view, number) {
    var widths = project.photoWidths;
    var row = make('ol', { class: 'sequence-row' });

    view.photos.forEach(function (photo, index) {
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
        openViewer(view, index);
      });
      row.appendChild(make('li', { class: 'sequence-step' }, [
        make('figure', { class: 'shot-figure' }, [link, buildCaption(photo)])
      ]));
    });

    return make('article', { class: 'sequence' }, [
      make('header', { class: 'sequence-head' }, [
        make('span', { class: 'sequence-num', text: twoDigits(number), 'aria-hidden': 'true' }),
        make('h3', { text: say(view, 'name') })
      ]),
      row
    ]);
  }

  function buildSequences() {
    var main = document.getElementById('sequences-main');
    var more = document.getElementById('sequences-more');
    var details = document.getElementById('more-views');
    var openLabel = document.getElementById('more-views-open');
    if (!main || !more) return;

    var extra = 0;
    project.viewpoints.forEach(function (view, index) {
      var sequence = buildSequence(view, index + 1);
      if (view.show === 'more') {
        more.appendChild(sequence);
        extra += 1;
      } else {
        main.appendChild(sequence);
      }
    });

    if (extra > 0 && details) {
      details.hidden = false;
      var phrase = openLabel && openLabel.getAttribute(extra === 1 ? 'data-one' : 'data-many');
      if (phrase) openLabel.textContent = phrase.replace('{n}', extra);
    }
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
  if (project) {
    buildPanorama();
    buildSequences();
  }
})();
