// Black Ross — interações do site
(function () {
  'use strict';

  // Menu mobile
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-menu');
  var setOpen = function () {};
  if (toggle && menu) {
    setOpen = function (open) {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    toggle.addEventListener('click', function () {
      setOpen(!document.body.classList.contains('menu-open'));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1080) setOpen(false);
    });
  }

  // Links para seções da mesma página (ex.: index.html#mercado estando na home):
  // rola suavemente sem recarregar a página — evita o "não responde" no celular
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var normPath = function (p) { return p.replace(/index\.html$/, ''); };
  var scrollToHash = function (hash, smooth) {
    if (!hash || hash === '#') return false;
    var target;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (err) { return false; }
    if (!target) return false;
    target.scrollIntoView({ behavior: smooth && !reduceMotion ? 'smooth' : 'auto', block: 'start' });
    return true;
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var url = new URL(a.getAttribute('href'), location.href);
    if (url.origin !== location.origin || normPath(url.pathname) !== normPath(location.pathname)) return;
    if (!document.getElementById(decodeURIComponent(url.hash.slice(1)))) return;
    e.preventDefault();
    setOpen(false);
    // espera o menu fechar e a rolagem da página ser liberada antes de rolar
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        scrollToHash(url.hash, true);
        if (history.pushState) history.pushState(null, '', url.hash);
      });
    });
  });
  // Chegando de outra página com #seção: corrige a posição depois que fontes e layout carregam
  if (location.hash) {
    var fix = function () { scrollToHash(location.hash, false); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fix);
    window.addEventListener('load', function () { fix(); setTimeout(fix, 600); });
  }

  // Animação ao rolar
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Formulários: por enquanto só valida e mostra mensagem.
  // TODO: integrar com o envio real (PHP na KingHost, Formspree, RD Station etc.)
  document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form__status');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (status) status.textContent = 'Obrigado! Um assessor entrará em contato em breve.';
      form.reset();
    });
  });

  // Campo de mensagem cresce conforme o texto (sem barra de rolagem nem alça)
  document.querySelectorAll('.field textarea').forEach(function (ta) {
    var grow = function () { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    ta.addEventListener('input', grow);
    ta.form && ta.form.addEventListener('reset', function () { setTimeout(function () { ta.style.height = ''; }, 0); });
  });

  // Ano no rodapé
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
