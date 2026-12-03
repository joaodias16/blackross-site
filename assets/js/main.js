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
  var WA_NUMBER = document.body.getAttribute('data-wa-number') || '5551985557247'; // definido no HTML de cada página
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
  var onlyDigits = function (v) { return (v || '').replace(/\D/g, ''); };
  var maskPhone = function (v) {
    var d = onlyDigits(v).slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  };
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
    var wrap = form.parentElement;
    var success = wrap.querySelector('.form-success');
    var status = form.querySelector('.form__status');
    var alertBox = form.querySelector('.form__alert');
    var button = form.querySelector('button[type="submit"]');
    var email = form.getAttribute('data-email');
    var f = { nome: form.nome, tel: form.telefone, email: form.email, lgpd: form.lgpd };
    var tried = false;

    // Vindo de uma página de produto (contato.html?interesse=Seguros), já marca o interesse
    var pre = new URLSearchParams(location.search).get('interesse');
    if (pre && form.interesse) {
      Array.prototype.forEach.call(form.interesse.options, function (o) {
        if (o.text.toLowerCase() === pre.toLowerCase()) form.interesse.value = o.value;
      });
    }

    f.tel.addEventListener('input', function () { f.tel.value = maskPhone(f.tel.value); });

    var setError = function (input, errId, msg) {
      var el = document.getElementById(errId);
      if (el) el.textContent = msg || '';
      if (input) {
        input.setAttribute('aria-invalid', msg ? 'true' : 'false');
        var field = input.closest('.field');
        if (field) field.classList.toggle('field--invalid', !!msg);
      }
    };

    var validate = function () {
      var errors = [];
      var nome = f.nome.value.trim();
      var tel = onlyDigits(f.tel.value);
      var mail = f.email.value.trim();
      var allEmpty = !nome && !tel && !mail;

      setError(f.nome, 'err-nome', nome.length < 2 ? 'Informe seu nome.' : '');
      if (nome.length < 2) errors.push(f.nome);

      var telBad = tel && (tel.length < 10 || tel.length > 11);
      var mailBad = mail && !EMAIL_RE.test(mail);
      setError(f.tel, 'err-tel', telBad ? 'Telefone incompleto. Use DDD + número.' : '');
      setError(f.email, 'err-email', mailBad ? 'E-mail inválido. Ex.: voce@email.com' : '');
      if (telBad) errors.push(f.tel);
      if (mailBad) errors.push(f.email);

      var noContact = !tel && !mail;
      setError(null, 'err-contato', noContact ? 'Preencha ao menos um dado de contato: telefone ou e-mail.' : '');
      form.querySelector('.form__group').classList.toggle('form__group--invalid', noContact);
      if (noContact) errors.push(f.tel);

      setError(f.lgpd, 'err-lgpd', !f.lgpd.checked ? 'Para continuarmos, é preciso aceitar os termos de uso dos seus dados.' : '');
      if (!f.lgpd.checked) errors.push(f.lgpd);

      if (alertBox) {
        alertBox.hidden = !tried || !errors.length;
        alertBox.textContent = allEmpty
          ? 'Preencha seus dados de atendimento para que possamos entrar em contato.'
          : 'Confira os campos destacados abaixo.';
      }
      return errors;
    };

    // depois da primeira tentativa, revalida enquanto a pessoa corrige
    ['input', 'change'].forEach(function (ev) {
      form.addEventListener(ev, function () { if (tried) validate(); });
    });

    var showSuccess = function (d, resumo) {
      var channel = success.querySelector('[data-success-channel]');
      if (channel) {
        channel.textContent = d.telefone && d.email ? ' pelo telefone ' + d.telefone + ' ou e-mail ' + d.email
          : d.telefone ? ' pelo telefone ' + d.telefone : ' pelo e-mail ' + d.email;
      }
      success.querySelector('[data-success-wa]').href = waUrl(resumo);
      form.hidden = true;
      success.hidden = false;
      success.focus();
      success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    };
    var resetBtn = success && success.querySelector('[data-success-reset]');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      form.reset(); tried = false;
      [[f.nome, 'err-nome'], [f.tel, 'err-tel'], [f.email, 'err-email'], [null, 'err-contato'], [f.lgpd, 'err-lgpd']]
        .forEach(function (x) { setError(x[0], x[1], ''); });
      form.querySelector('.form__group').classList.remove('form__group--invalid');
      if (alertBox) alertBox.hidden = true;
      success.hidden = true; form.hidden = false; f.nome.focus();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form._honey && form._honey.value) return; // robô
      tried = true;
      var errors = validate();
      if (errors.length) {
        // mostra o aviso no topo do formulário e leva o cursor ao primeiro campo com problema
        if (alertBox) alertBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        errors[0].focus({ preventScroll: true });
        return;
      }

      var d = {
        nome: f.nome.value.trim(),
        email: f.email.value.trim(),
        telefone: f.tel.value.trim(),
        interesse: form.interesse ? form.interesse.value : '',
        perfil: form.perfil ? form.perfil.value : '',
        mensagem: form.mensagem ? form.mensagem.value.trim() : ''
      };
      var resumo = 'Sou ' + d.nome + ' e acabei de enviar meus dados pelo site. Tenho interesse em ' + d.interesse.toLowerCase() + '.';

      button.disabled = true;
      var label = button.textContent;
      button.textContent = 'Enviando…';
      if (status) status.textContent = '';

      var payload = {
        _subject: 'Novo contato pelo site: ' + d.nome + ' (' + d.interesse + ')',
        _template: 'table',
        Nome: d.nome,
        Telefone: d.telefone || '(não informado)',
        'E-mail': d.email || '(não informado)',
        Interesse: d.interesse,
        'Você é': d.perfil,
        Mensagem: d.mensagem || '(sem mensagem)',
        'Autorizou contato (LGPD)': 'Sim',
        'Enviado em': new Date().toLocaleString('pt-BR')
      };
      if (d.email) payload._replyto = d.email;

      // WordPress (KingHost): envia para o próprio servidor (data-endpoint).
      // Prévia estática: Web3Forms (data-w3-key) ou, sem chave, FormSubmit.
      // Tempo limite de 15 s: se o serviço não responder, mostra o erro com a opção de WhatsApp.
      var endpoint = form.getAttribute('data-endpoint');
      var w3key = form.getAttribute('data-w3-key');
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
      var opts = function (body) {
        var o = { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(body) };
        if (ctl) o.signal = ctl.signal;
        return o;
      };
      var req;
      if (endpoint) {
        req = fetch(endpoint, opts({ nome: d.nome, telefone: d.telefone, email: d.email, interesse: d.interesse,
          perfil: d.perfil, mensagem: d.mensagem, lgpd: true, _honey: form._honey ? form._honey.value : '' }));
      } else if (w3key) {
        var w3 = { access_key: w3key, subject: payload._subject, from_name: 'Site Black Ross Partners', botcheck: form._honey ? form._honey.value : '' };
        Object.keys(payload).forEach(function (k) { if (k.charAt(0) !== '_') w3[k] = payload[k]; });
        if (d.email) w3.replyto = d.email;
        req = fetch('https://api.web3forms.com/submit', opts(w3));
      } else {
        req = fetch('https://formsubmit.co/ajax/' + email, opts(payload));
      }
      req
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || String(j.success) === 'false') throw new Error(j.message || r.status); return j; }); })
        .then(function () { showSuccess(d, resumo); })
        .catch(function () {
          if (!status) return;
          status.innerHTML = '';
          status.classList.add('form__status--error');
          var p = document.createElement('p');
          p.textContent = 'Não conseguimos enviar agora. Tente novamente ou fale com a gente pelo WhatsApp:';
          var a = document.createElement('a');
          a.className = 'btn btn--ghost form__wa';
          a.href = waUrl(resumo + (d.mensagem ? ' ' + d.mensagem : ''));
          a.target = '_blank'; a.rel = 'noopener';
          a.textContent = 'Enviar pelo WhatsApp';
          status.appendChild(p); status.appendChild(a);
        })
        .then(function () { if (timer) clearTimeout(timer); button.disabled = false; button.textContent = label; });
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

// Aviso contra golpes: aparece uma vez por visita (sessão do navegador)
(function () {
  var modal = document.querySelector('[data-alert-modal]');
  if (!modal) return;
  var KEY = 'br-aviso-golpe';
  var visto = false;
  try { visto = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (visto) return;
  var box = modal.querySelector('.alert-modal__box');
  var anterior = null;
  function fechar() {
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    document.removeEventListener('keydown', onKey);
    if (anterior && anterior.focus) anterior.focus();
  }
  function onKey(ev) {
    if (ev.key === 'Escape') { fechar(); return; }
    if (ev.key === 'Tab') {
      var f = box.querySelectorAll('a[href], button');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  }
  modal.querySelectorAll('[data-alert-close]').forEach(function (el) { el.addEventListener('click', fechar); });
  setTimeout(function () {
    anterior = document.activeElement;
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    box.focus();
  }, 900);
})();

/* Esconde o botão flutuante do WhatsApp enquanto a pessoa digita no formulário (celular) */
(function () {
  document.addEventListener('focusin', function (e) {
    if (e.target.matches && e.target.matches('.form input, .form textarea, .form select')) document.body.classList.add('form-focus');
  });
  document.addEventListener('focusout', function (e) {
    if (e.target.matches && e.target.matches('.form input, .form textarea, .form select')) document.body.classList.remove('form-focus');
  });
})();
