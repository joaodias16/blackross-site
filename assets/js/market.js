// Black Ross — seção "Mercado agora": painel de busca de ativos + notícias
(function () {
  'use strict';

  // ---------- Painel expansível com gráfico e busca (TradingView) ----------
  var toggle = document.querySelector('[data-market-toggle]');
  var panel = document.getElementById('market-panel');
  var chartBox = document.getElementById('market-chart');
  var chips = document.querySelectorAll('[data-symbol]');
  var current = 'BMFBOVESPA:IBOV';

  function renderChart(symbol) {
    current = symbol;
    chartBox.innerHTML = '';
    var container = document.createElement('div');
    container.className = 'tradingview-widget-container';
    container.style.height = '100%';
    var widget = document.createElement('div');
    widget.className = 'tradingview-widget-container__widget';
    widget.style.height = '100%';
    container.appendChild(widget);
    var script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    script.textContent = JSON.stringify({
      autosize: true,
      symbol: symbol,
      interval: 'D',
      timezone: 'America/Sao_Paulo',
      theme: 'dark',
      style: '1',
      locale: 'br',
      backgroundColor: 'rgba(11, 11, 12, 1)',
      gridColor: 'rgba(42, 40, 36, 0.6)',
      allow_symbol_change: true,      // campo de busca de ativos no topo do gráfico
      hide_side_toolbar: true,
      calendar: false,
      support_host: 'https://www.tradingview.com'
    });
    container.appendChild(script);
    chartBox.appendChild(container);
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', String(c.getAttribute('data-symbol') === symbol));
    });
  }

  if (toggle && panel && chartBox) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      toggle.querySelector('[data-label]').textContent = open ? 'Fechar consulta' : 'Consultar ativos';
      if (open && !chartBox.childElementCount) renderChart(current);
    });
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        renderChart(chip.getAttribute('data-symbol'));
      });
    });
  }

  // ---------- Notícias em português (data/news.json, gerado pelo GitHub Actions) ----------
  var list = document.getElementById('news-list');
  var updated = document.getElementById('news-updated');
  if (!list) return;

  function timeAgo(iso) {
    var diff = (Date.now() - new Date(iso).getTime()) / 60000;
    if (diff < 1) return 'agora';
    if (diff < 60) return 'há ' + Math.round(diff) + ' min';
    if (diff < 1440) return 'há ' + Math.round(diff / 60) + ' h';
    var d = Math.round(diff / 1440);
    return 'há ' + d + (d === 1 ? ' dia' : ' dias');
  }

  function empty() {
    list.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'news__empty';
    p.textContent = 'As notícias são atualizadas automaticamente quando o site está publicado. Volte em instantes.';
    list.appendChild(p);
  }

  fetch('data/news.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var items = (data && data.items) || [];
      if (!items.length) return empty();
      list.innerHTML = '';
      items.slice(0, 9).forEach(function (n) {
        if (!/^https?:\/\//.test(n.link)) return;
        var a = document.createElement('a');
        a.className = 'news__item';
        a.href = n.link;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        var meta = document.createElement('span');
        meta.className = 'news__meta';
        meta.textContent = n.source + ' · ' + timeAgo(n.date);
        var title = document.createElement('span');
        title.className = 'news__title';
        title.textContent = n.title;
        var more = document.createElement('span');
        more.className = 'news__more';
        more.textContent = 'Ler notícia ↗';
        a.appendChild(meta);
        a.appendChild(title);
        a.appendChild(more);
        list.appendChild(a);
      });
      if (updated && data.updated) {
        updated.textContent = 'Atualizado ' + timeAgo(data.updated) + '.';
      }
    })
    .catch(empty);
})();
