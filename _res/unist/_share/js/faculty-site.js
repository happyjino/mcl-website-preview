(function(){
  'use strict';
  // One shared initializer prevents preview/CMS drift and duplicate event binding.
  if (window.__unistFacultyContentInitialized) return;
  window.__unistFacultyContentInitialized = true;
  // Only managed panel owners may reveal content; authored hidden nodes stay authored.
  var panelReveals = new WeakMap();
  var navigationFrame = null;
  var pendingNavigations = [];
  function fragmentId(hash) {
    if (!hash || hash === '#' || hash.indexOf(':~:') !== -1) return null;
    try {
      return decodeURIComponent(hash.slice(1));
    } catch (error) {
      // Malformed URI input is an invalid destination, not an initializer failure.
      if (error instanceof URIError) return null;
      throw error;
    }
  }
  function sameDocumentFragment(href, baseURI, currentHref) {
    var destination;
    try {
      destination = new URL(href, baseURI);
    } catch (error) {
      if (error instanceof TypeError) return null;
      throw error;
    }
    var current = new URL(currentHref);
    if (destination.origin !== current.origin || destination.pathname !== current.pathname ||
        destination.search !== current.search) return null;
    return fragmentId(destination.hash) === null ? null : destination.hash;
  }
  function registerPanel(panel, reveal) {
    panelReveals.set(panel, reveal);
  }
  function revealFragment(hash) {
    var id = fragmentId(hash);
    if (id === null) return;
    var target = document.getElementById(id);
    if (!target) return;
    var owners = [];
    for (var node = target; node; node = node.parentElement) {
      if (panelReveals.has(node)) owners.push(panelReveals.get(node));
    }
    var changed = false;
    owners.reverse().forEach(function(reveal){changed = reveal() || changed;});
    if (!changed || !target.isConnected) return;
    // Reading layout here follows all outer-to-inner state updates. Never unhide
    // source hidden/aria-hidden regions or hidden gallery slides to force success.
    var blocked = target.closest('[hidden],[aria-hidden="true"]');
    var style = window.getComputedStyle(target);
    if (blocked || !target.getClientRects().length || style.visibility === 'hidden' ||
        style.visibility === 'collapse') {
      document.dispatchEvent(new CustomEvent('unist:fragment-unresolved', {
        detail: {id: id, reason: 'destination-remains-hidden'}
      }));
      return;
    }
    target.scrollIntoView({block: 'start'});
  }
  function lastUncancelledNavigation(requests) {
    // Later cancellation must not erase an earlier real hashchange/activation.
    // No location fallback: a canceled-only click must leave user-closed panels alone.
    for (var index = requests.length - 1; index >= 0; index--) {
      if (!requests[index].event || !requests[index].event.defaultPrevented) return requests[index];
    }
    return null;
  }
  function scheduleFragment(hash, event) {
    pendingNavigations.push({hash: hash, event: event});
    if (navigationFrame !== null) return;
    navigationFrame = window.requestAnimationFrame(function(){
      navigationFrame = null;
      var navigation = lastUncancelledNavigation(pendingNavigations);
      pendingNavigations = [];
      // Later bubbling listeners may still cancel an otherwise eligible click.
      if (!navigation) return;
      revealFragment(navigation.hash);
    });
  }
  function initFragmentNavigation() {
    window.addEventListener('hashchange', function(){scheduleFragment(window.location.hash);});
    document.addEventListener('click', function(event){
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      var node = event.target.nodeType === 1 ? event.target : event.target.parentElement;
      var anchor = node && node.closest('a[href]');
      if (!anchor || anchor.hasAttribute('download')) return;
      var base = document.querySelector('base[target]');
      var context = anchor.hasAttribute('target') ? anchor.getAttribute('target') :
        (base ? base.getAttribute('target') : '');
      // Do not trim malformed base targets into _self or commandeer named contexts.
      if (context && context.toLowerCase() !== '_self') return;
      var hash = sameDocumentFragment(anchor.getAttribute('href'), document.baseURI, window.location.href);
      if (hash !== null) scheduleFragment(hash, event);
    });
    scheduleFragment(window.location.hash);
  }
  function accordionPart(item, selector) {
    return Array.prototype.find.call(item.querySelectorAll(selector), function(node){
      return node.closest('.accordion-item') === item;
    });
  }
  function setAccordion(item, open) {
    var header = accordionPart(item, '.accordion-header');
    var panel = accordionPart(item, '.accordion-body');
    item.classList.toggle('active', open);
    if (header) header.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (panel) panel.style.display = open ? 'block' : 'none';
  }
  function accordionScope(control) {
    return control.closest('.con-box') || document;
  }
  function bindControl(control, open) {
    control.setAttribute('role', 'button');
    control.setAttribute('tabindex', '0');
    function activate(event) {
      if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      accordionScope(control).querySelectorAll('.accordion-item').forEach(function(item){
        setAccordion(item, open);
      });
    }
    control.addEventListener('click', activate);
    control.addEventListener('keydown', activate);
  }
  function initialAccordionState(state, active, index) {
    // Authored details state outranks the legacy first-panel-open CMS default.
    return state === 'true' || (state !== 'false' && (active || index === 0));
  }
  function initAccordions() {
    document.querySelectorAll('.accordion').forEach(function(group, groupIndex){
      var items = Array.prototype.filter.call(group.children, function(child){
        return child.classList.contains('accordion-item');
      });
      items.forEach(function(item, itemIndex){
        var header = accordionPart(item, '.accordion-header');
        var panel = accordionPart(item, '.accordion-body');
        if (!header || !panel) return;
        var suffix = groupIndex + '-' + itemIndex;
        header.id = header.id || 'preview-accordion-header-' + suffix;
        panel.id = panel.id || 'preview-accordion-panel-' + suffix;
        header.setAttribute('aria-controls', panel.id);
        panel.setAttribute('aria-labelledby', header.id);
        setAccordion(item, initialAccordionState(item.getAttribute('data-source-details-open'),
          item.classList.contains('active'), itemIndex));
        registerPanel(panel, function(){
          if (item.classList.contains('active')) return false;
          setAccordion(item, true);
          return true;
        });
        header.addEventListener('click', function(){
          setAccordion(item, !item.classList.contains('active'));
        });
      });
    });
    document.querySelectorAll('.btn-open-all').forEach(function(control){bindControl(control, true);});
    document.querySelectorAll('.btn-close-all').forEach(function(control){bindControl(control, false);});
  }
  function initGalleryFallback(gallery, slides, previous, next, pagination) {
    var index = 0;
    gallery.classList.add('gallery-fallback');
    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function(slide, slideIndex){
        var visible = slideIndex === index;
        slide.hidden = !visible;
        slide.setAttribute('aria-hidden', visible ? 'false' : 'true');
      });
      if (pagination) pagination.textContent = (index + 1) + ' / ' + slides.length;
    }
    if (previous) previous.addEventListener('click', function(){show(index - 1);});
    if (next) next.addEventListener('click', function(){show(index + 1);});
    show(0);
  }
  // 이관 주입된 갤러리 마크업에는 컨트롤(이전/다음·페이지 표시)이 들어 있지 않다(실측 0개).
  // 컨트롤이 없으면 Swiper 는 화살표를 못 그리고, 폴백은 첫 장만 남기고 나머지를 hidden 처리해
  // **사진이 한 장뿐인 것처럼 보인다**(실측: seoksi Gallery 410장 중 1장만 노출).
  // 템플릿 CSS 가 이미 .swiper-button-prev/next 와 .swiper-pagination 을 스타일링하므로
  // 같은 클래스로 만들어 붙이면 별도 CSS 없이 그대로 얹힌다.
  function makeGalleryButton(direction, label) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'swiper-button-' + direction;
    button.setAttribute('aria-label', label);
    return button;
  }
  // content:'' 는 계산값이 '""' 로 나와 'none'/'normal' 과 구분된다 — 가상요소가
  // 실제로 만들어졌다는 뜻이므로 테두리로 그린 꺾쇠도 이것으로 잡힌다.
  function hasArrowGlyph(button) {
    var style = window.getComputedStyle(button);
    if (style.backgroundImage && style.backgroundImage !== 'none') return true;
    return ['::after', '::before'].some(function(pseudo){
      var generated = window.getComputedStyle(button, pseudo);
      if (!generated) return false;
      var content = generated.content;
      return !!content && content !== 'none' && content !== 'normal';
    });
  }
  function ensureGalleryControls(gallery) {
    var hasNavigation = gallery.querySelector('.swiper-button-prev') && gallery.querySelector('.swiper-button-next');
    if (hasNavigation && gallery.querySelector('.swiper-pagination')) return;
    var controls = document.createElement('div');
    controls.className = 'swiper-controls gallery-generated-controls';
    var created = [];
    if (!hasNavigation) {
      created.push(makeGalleryButton('prev', '이전 사진'), makeGalleryButton('next', '다음 사진'));
      created.forEach(function(button){ controls.appendChild(button); });
    }
    if (!gallery.querySelector('.swiper-pagination')) {
      var pagination = document.createElement('div');
      pagination.className = 'swiper-pagination';
      controls.appendChild(pagination);
    }
    gallery.appendChild(controls);
    // 화살표 모양이 이미 CSS 로 그려지면 글리프를 넣으면 안 된다 — 겹쳐서 «, ›› 로 보인다.
    // 두 가지 방식이 쓰인다: swiper.css 는 background-image(SVG), 템플릿 CSS 는
    // :after 가상요소의 테두리(temp-faculty-content.css `.static-gallery-wrap` 이하).
    // 둘 다 없는 경우에만(스킨 CSS 미탑재) 텍스트 글리프로 대신한다.
    created.forEach(function(button, index){
      if (hasArrowGlyph(button)) return;
      button.textContent = index === 0 ? '\u2039' : '\u203A';
      button.style.font = '28px/44px sans-serif';
    });
  }
  function hideGalleryControls(gallery) {
    ['.swiper-button-prev', '.swiper-button-next', '.swiper-pagination'].forEach(function(selector){
      var element = gallery.querySelector(selector);
      if (element) element.hidden = true;
    });
  }
  function initGalleries() {
    document.querySelectorAll('.cms-gallery-swiper').forEach(function(gallery){
      var slides = Array.prototype.slice.call(gallery.querySelectorAll('.swiper-slide'));
      if (!slides.length) return;
      if (slides.length < 2) {
        hideGalleryControls(gallery);
        return;
      }
      ensureGalleryControls(gallery);
      var previous = gallery.querySelector('.swiper-button-prev');
      var next = gallery.querySelector('.swiper-button-next');
      var pagination = gallery.querySelector('.swiper-pagination');
      if (window.Swiper) {
        new window.Swiper(gallery, {
          autoHeight: true,
          // Continue from the last photo to the first, matching the fallback carousel.
          loop: true,
          autoplay: gallery.getAttribute('data-gallery-autoplay') === 'true' ? {delay: 4000} : false,
          navigation: {prevEl: previous, nextEl: next},
          pagination: {el: pagination, clickable: true}
        });
        return;
      }
      initGalleryFallback(gallery, slides, previous, next, pagination);
    });
  }
  function profileDisclosureEligibility(shape) {
    // Only an unambiguous owned chooser may acquire derived button semantics.
    if (shape.triggers !== 1 || shape.lists !== 1) return 'unsupported:owner-count';
    if (shape.duplicateId) return 'unsupported:duplicate-list-id';
    if (shape.controls !== null && shape.controls !== shape.listId) return 'unsupported:foreign-controls';
    if (shape.editable || shape.interactive) return 'unsupported:interactive-payload';
    if (shape.role !== null && shape.role !== 'button') return 'unsupported:authored-role';
    if (shape.tabindex !== null && shape.tabindex !== '0') return 'unsupported:authored-tabindex';
    if (shape.tag === 'BUTTON') return 'native';
    if (['P', 'DIV', 'SPAN'].indexOf(shape.tag) !== -1) return 'passive';
    return 'unsupported:trigger-element';
  }
  function profileDisclosureKey(key, repeat, ownTarget, canceled, modified) {
    // Native buttons never call this policy; their browser-generated click owns activation.
    if (!ownTarget || canceled || modified || (key !== 'Enter' && key !== ' ')) return null;
    return repeat ? 'suppress' : 'activate';
  }
  function profileDisclosureState(open) {
    return {open: Boolean(open), expanded: open ? 'true' : 'false'};
  }
  function profileDisclosureId(existingIds) {
    // Source IDs remain untouched; allocate only a missing chooser ID.
    var index = 1;
    while (existingIds.indexOf('profile-tabs-list-' + index) !== -1) index += 1;
    return 'profile-tabs-list-' + index;
  }
  function initProfileDisclosure(tabs, owned) {
    var triggers = owned('.tabs-button');
    var lists = owned('.tabs-tit');
    var button = triggers[0];
    var list = lists[0];
    var ids = Array.prototype.map.call(document.querySelectorAll('[id]'), function(node){return node.id;});
    var mode = profileDisclosureEligibility({
      tag: button ? button.tagName : '', role: button ? button.getAttribute('role') : null,
      tabindex: button ? button.getAttribute('tabindex') : null,
      editable: Boolean(button && button.isContentEditable),
      interactive: Boolean(button && button.querySelector('a,button,input,select,textarea,[tabindex],[contenteditable],[role]')),
      triggers: triggers.length, lists: lists.length,
      duplicateId: Boolean(list && list.id && ids.filter(function(id){return id === list.id;}).length !== 1),
      controls: button ? button.getAttribute('aria-controls') : null, listId: list ? list.id : ''
    });
    if (mode.indexOf('unsupported:') === 0) {
      // Unsupported authored controls are not silently rewritten or claimed repaired.
      tabs.dispatchEvent(new CustomEvent('unist:profile-disclosure-unsupported', {
        bubbles: true, detail: {reason: mode.slice(12), ownerId: tabs.id}
      }));
      return null;
    }
    if (!list.id) list.id = profileDisclosureId(ids);
    button.setAttribute('aria-controls', list.id);
    if (mode === 'passive') {
      button.setAttribute('role', 'button');
      button.setAttribute('tabindex', '0');
      button.addEventListener('keydown', function(event){
        var action = profileDisclosureKey(event.key, event.repeat, event.target === button,
          event.defaultPrevented, event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing);
        if (action === null) return;
        event.preventDefault();
        if (action === 'activate') button.click();
      });
    }
    function setOpen(open) {
      var state = profileDisclosureState(open);
      tabs.classList.toggle('tabs-open', state.open);
      button.setAttribute('aria-expanded', state.expanded);
    }
    button.addEventListener('click', function(event){
      if (event.defaultPrevented || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
      setOpen(!tabs.classList.contains('tabs-open'));
    });
    setOpen(tabs.classList.contains('tabs-open'));
    return setOpen;
  }
  function initProfileTabs() {
    document.querySelectorAll('.professor-profile .tabs').forEach(function(tabs){
      function owned(selector) {
        return Array.prototype.filter.call(tabs.querySelectorAll(selector), function(node){
          return node.closest('.tabs') === tabs;
        });
      }
      var setDisclosure = initProfileDisclosure(tabs, owned);
      var buttonName = owned('.tabs-name')[0];
      var links = owned('.tabs-tit a[href^="#"]');
      var panels = owned('.tabs-con > .con');
      function panelFor(link) {
        var id = fragmentId(link.getAttribute('href'));
        var target = id === null ? null : document.getElementById(id);
        return panels.indexOf(target) !== -1 ? target : null;
      }
      function activate(link) {
        var target = panelFor(link);
        if (!target) return false;
        var changed = !target.classList.contains('active');
        links.forEach(function(item){item.classList.toggle('active', item === link);});
        panels.forEach(function(panel){panel.classList.toggle('active', panel === target);});
        if (buttonName && setDisclosure) buttonName.textContent = link.textContent.trim();
        if (setDisclosure) setDisclosure(false);
        else tabs.classList.remove('tabs-open');
        return changed;
      }
      links.forEach(function(link){
        link.addEventListener('click', function(event){event.preventDefault();activate(link);});
        var panel = panelFor(link);
        if (panel) registerPanel(panel, function(){
          return panel.classList.contains('active') ? false : activate(link);
        });
      });
      var validLinks = links.filter(function(link){return panelFor(link) !== null;});
      if (validLinks.length) activate(validLinks.find(function(link){
        return link.classList.contains('active');
      }) || validLinks[0]);
    });
  }
  // Member cards keep the approved fixed-height scroll panel; a fade cue marks
  // panels whose text continues below, so clipped lines never read as missing data.
  function markMemberOverflow() {
    var panels = document.querySelectorAll('.member-name-card .member-details');
    Array.prototype.forEach.call(panels, function(panel){
      var owner = panel.parentElement;
      if (!owner) return;
      var hidden = panel.scrollHeight - panel.clientHeight > 2;
      var atEnd = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;
      owner.classList.toggle('member-details-has-more', hidden && !atEnd);
    });
  }
  function initMemberOverflow() {
    var frame = null;
    function schedule() {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(function(){frame = null; markMemberOverflow();});
    }
    document.addEventListener('scroll', function(event){
      if (event.target && event.target.classList && event.target.classList.contains('member-details')) schedule();
    }, true);
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    // Accordion panels reveal cards after initialization; re-measure after toggles.
    document.addEventListener('click', schedule);
    schedule();
  }
  // Small source photos (e.g. 100px portraits) must not be stretched 2x or more
  // into fixed photo frames; they keep their natural size inside the frame.
  var SMALL_SOURCE_SELECTOR = '.member-name-card .member-photo img:not(.member-default-image),'
    + ' .cms-gallery-swiper .swiper-slide img, .professor-information img';
  function markSmallSource(img) {
    if (!img.naturalWidth) return;
    var shown = img.getBoundingClientRect().width;
    if (!shown) return;
    // A wide logo/banner in a portrait member slot is shown whole, not cropped to letters (0333).
    var wide = !!img.closest('.member-photo') && img.naturalWidth > 1.6 * img.naturalHeight;
    img.classList.toggle('img-small-source', img.naturalWidth * 2 < shown || wide);
  }
  function initSmallSources() {
    var images = document.querySelectorAll(SMALL_SOURCE_SELECTOR);
    Array.prototype.forEach.call(images, function(img){
      if (img.complete) markSmallSource(img);
      else img.addEventListener('load', function(){markSmallSource(img);}, {once:true});
    });
  }
  // Whitespace-only spacer paragraphs pushed card content below the fold (0611). Reviewed
  // adapters bypass the build-time normalization, so the runtime marks them as well.
  function initMemberBlanks() {
    var paragraphs = document.querySelectorAll('.member-details p');
    Array.prototype.forEach.call(paragraphs, function(p){
      if (p.textContent.trim() || p.querySelector('img, a, iframe, video, input')) return;
      p.classList.add('member-blank');
    });
  }
  // A collected original can carry an EXIF rotation that its authored thumbnail did not
  // (0442): the source width/height describe the stored pixels, so honour those instead.
  function markSourceOrientation(img) {
    var w = parseInt(img.getAttribute('width'), 10), h = parseInt(img.getAttribute('height'), 10);
    if (!w || !h || !img.naturalWidth || !img.naturalHeight) return;
    var authored = w / h, shown = img.naturalWidth / img.naturalHeight;
    var swapped = img.naturalHeight / img.naturalWidth;
    if ((authored > 1) === (shown > 1)) return;
    if (Math.abs(authored - swapped) / authored > 0.02) return;
    img.classList.add('img-source-orientation');
  }
  // A source image whose original is gone (dead host) must not leave an empty frame (0364, 0467).
  function markBroken(img) {
    img.classList.add('img-unavailable');
    var box = img.closest('.img-box, .member-photo, .profile-photo');
    if (box) box.classList.add('img-unavailable-box');
  }
  function initImageFallbacks() {
    var images = document.querySelectorAll('.content-box img');
    Array.prototype.forEach.call(images, function(img){
      if (img.complete) {
        if (img.naturalWidth) markSourceOrientation(img);
        else markBroken(img);
      } else {
        img.addEventListener('load', function(){ markSourceOrientation(img); }, {once:true});
        img.addEventListener('error', function(){ markBroken(img); }, {once:true});
      }
    });
  }
  function initialize() {
    initAccordions();
    initGalleries();
    initProfileTabs();
    initFragmentNavigation();
    initMemberBlanks();
    initImageFallbacks();
    initMemberOverflow();
    initSmallSources();
  }
  // ⚠️ defer 스크립트는 파싱이 끝난 뒤 readyState 가 **'interactive'** 인 상태에서 실행된다.
  //    'loading' 만 대기 조건으로 보면 이 파일이 실행되는 즉시 initialize() 가 돌아버리는데,
  //    그 시점은 head 에서 뒤에 오는 swiper.js 가 아직 실행되기 전이라 window.Swiper 가 없다.
  //    → initGalleries 가 언제나 폴백으로 떨어져 갤러리가 첫 장에 고정됐다(전 교원사이트).
  //    defer 스크립트는 모두 DOMContentLoaded 보다 앞서 실행되므로 그때까지 기다리면 된다.
  var initializeOnce = function(){
    if (initializeOnce.done) return;
    initializeOnce.done = true;
    initialize();
  };
  if (document.readyState === 'complete') {
    initializeOnce();
  } else {
    document.addEventListener('DOMContentLoaded', initializeOnce, {once:true});
    // 안전망: CMS 편집/미리보기처럼 DOMContentLoaded 이후에 이 파일이 주입되면 위 리스너는
    // 영영 호출되지 않는다. load 는 그 경우에도 아직 남아 있다.
    window.addEventListener('load', initializeOnce, {once:true});
  }
})();
