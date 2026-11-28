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

  // ---------- WhatsApp com mensagem pronta ----------
  var WA_NUMBER = '5551985557247';
  var greeting = function () {
    var h = new Date().getHours();
    return h < 12 ? 'bom dia' : (h < 18 ? 'boa tarde' : 'boa noite');
  };
  var waUrl = function (msg) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent('Olá, ' + greeting() + '! ' + msg);
  };
  var pageMsg = document.body.getAttribute('data-wa') || '';
  var refreshWa = function (a) {
    var msg = a.getAttribute('data-wa') || pageMsg;
    if (msg) a.href = waUrl(msg);
  };
  document.querySelectorAll('a[data-wa-link]').forEach(refreshWa);
  // atualiza a saudação na hora do clique (caso a página fique aberta por horas)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-wa-link]');
    if (a) refreshWa(a);
  }, true);

  // ---------- Formulário de contato → e-mail da Black Ross (FormSubmit) ----------
  // Primeiro envio: o FormSubmit manda um e-mail de ativação para o endereço em data-email,
  // que precisa ser confirmado uma única vez. Depois disso, todos os pedidos chegam direto.
  document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
    var status = form.querySelector('.form__status');
    var button = form.querySelector('button[type="submit"]');
    var email = form.getAttribute('data-email');

    // Vindo de uma página de produto (contato.html?interesse=Seguros), já marca o interesse
    var params = new URLSearchParams(location.search);
    var pre = params.get('interesse');
    if (pre && form.interesse) {
      Array.prototype.forEach.call(form.interesse.options, function (o) {
        if (o.text.toLowerCase() === pre.toLowerCase()) form.interesse.value = o.value;
      });
    }

    var setStatus = function (html, isError) {
      if (!status) return;
      status.innerHTML = '';
      status.classList.toggle('form__status--error', !!isError);
      status.appendChild(html);
    };
    var waButton = function (label, msg) {
      var a = document.createElement('a');
      a.className = 'btn btn--ghost form__wa';
      a.href = waUrl(msg);
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = label;
      return a;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form._honey && form._honey.value) return; // robô

      var d = {
        nome: form.nome.value.trim(),
        email: form.email.value.trim(),
        telefone: form.telefone.value.trim(),
        interesse: form.interesse ? form.interesse.value : '',
        patrimonio: form.patrimonio ? form.patrimonio.value : '',
        mensagem: form.mensagem ? form.mensagem.value.trim() : ''
      };
      var resumo = 'Sou ' + d.nome + ' e acabei de enviar meus dados pelo site. Tenho interesse em ' + d.interesse.toLowerCase() + '.';

      button.disabled = true;
      var label = button.textContent;
      button.textContent = 'Enviando…';

      fetch('https://formsubmit.co/ajax/' + email, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: 'Novo contato pelo site: ' + d.nome + ' (' + d.interesse + ')',
          _template: 'table',
          _replyto: d.email,
          Nome: d.nome,
          'E-mail': d.email,
          Telefone: d.telefone,
          Interesse: d.interesse,
          'Patrimônio aproximado': d.patrimonio,
          Mensagem: d.mensagem || '(sem mensagem)',
          'Autorizou contato (LGPD)': 'Sim',
          'Enviado em': new Date().toLocaleString('pt-BR')
        })
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || String(j.success) === 'false') throw new Error(j.message || r.status); return j; }); })
        .then(function () {
          var box = document.createElement('div');
          var p = document.createElement('p');
          p.textContent = 'Recebemos seus dados! Um assessor da Black Ross entrará em contato em breve.';
          box.appendChild(p);
          box.appendChild(waButton('Prefere agilizar? Fale agora no WhatsApp', resumo));
          setStatus(box, false);
          form.reset();
        })
        .catch(function () {
          var box = document.createElement('div');
          var p = document.createElement('p');
          p.textContent = 'Não conseguimos enviar agora. Fale com a gente pelo WhatsApp:';
          box.appendChild(p);
          box.appendChild(waButton('Enviar pelo WhatsApp', resumo + (d.mensagem ? ' ' + d.mensagem : '')));
          setStatus(box, true);
        })
        .then(function () {
          button.disabled = false;
          button.textContent = label;
        });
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
