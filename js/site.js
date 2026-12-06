/* Grace Garden Studio
   Builds the project gallery from js/project-data.js and runs the small
   pieces of behaviour: mobile menu, header, and the large photo viewer. */

(function () {
  'use strict';

  var project = window.GGS_PROJECT;
  var header = document.getElementById('site-header');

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

  function srcset(src, widths) {
    return widths.map(function (w) { return src + '-' + w + '.jpg ' + w + 'w'; }).join(', ');
  }

  function largest(src, widths) {
    return src + '-' + Math.max.apply(null, widths) + '.jpg';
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
      alt: pano.alt,
      fetchpriority: 'high',
      decoding: 'async'
    }));
    if (label) label.textContent = pano.label;

    // On phones the panorama scrolls sideways; make that reachable by keyboard too.
    function syncScrollable() {
      var scrollable = holder.scrollWidth > holder.clientWidth + 1;
      if (scrollable) {
        holder.setAttribute('tabindex', '0');
        holder.setAttribute('role', 'group');
        holder.setAttribute('aria-label', pano.label + '. Scroll sideways to see all of it.');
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
    var text = photo.caption || photo.label;
    if (photo.caption && photo.caption.indexOf(photo.label) === 0) {
      caption.appendChild(make('span', { class: 'shot-label', text: photo.label }));
      caption.appendChild(make('span', { class: 'shot-note', text: photo.caption.slice(photo.label.length) }));
    } else {
      caption.appendChild(make('span', { class: 'shot-label', text: text }));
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
        alt: photo.alt,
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
        make('h3', { text: view.name })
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
      if (openLabel) {
        openLabel.textContent = 'Show ' + extra + ' more viewpoint' + (extra === 1 ? '' : 's');
      }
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
    viewerImage.setAttribute('alt', photo.alt);

    viewerTitle.textContent = '';
    viewerTitle.appendChild(make('span', { class: 'viewer-view', text: current.view.name }));
    viewerTitle.appendChild(make('span', { class: 'viewer-caption', text: photo.caption || photo.label }));

    Array.prototype.forEach.call(viewerPhases.children, function (button, i) {
      button.setAttribute('aria-pressed', i === current.index ? 'true' : 'false');
    });
  }

  function openViewer(view, index) {
    current.view = view;
    viewerPhases.textContent = '';
    view.photos.forEach(function (photo, i) {
      var button = make('button', { class: 'viewer-phase', type: 'button', text: photo.label });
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

    function setOpen(open) {
      header.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Close' : 'Menu';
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
      if (window.innerWidth >= 860) setOpen(false);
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

  // ---------- Go ----------

  setUpMenu();
  setUpHeader();
  setUpViewer();
  if (project) {
    buildPanorama();
    buildSequences();
  }
})();
