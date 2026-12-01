(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* тема */
  var themeBtn = document.getElementById('theme-toggle');
  var THEME_KEY = 'np-theme';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      var isLight = theme === 'light';
      themeBtn.setAttribute('aria-pressed', String(isLight));
      themeBtn.setAttribute('aria-label', isLight ? 'Включить тёмную тему' : 'Включить светлую тему');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#F1F5F9' : '#0F172A');
  }

  var saved = null;
  try { saved = window.localStorage.getItem(THEME_KEY); } catch (e) { saved = null; }
  applyTheme(saved === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { window.localStorage.setItem(THEME_KEY, next); } catch (e) { /* хранилище недоступно */ }
    });
  }

  /* мобильное меню */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest && event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });

    var desktop = window.matchMedia('(min-width: 1024px)');
    var onChange = function (e) { if (e.matches) setMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* статус работы (Челябинск, UTC+5) */
  var statusEl = document.getElementById('open-status');

  function chelyabinskMinutes() {
    try {
      var parts = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Asia/Yekaterinburg',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false
      }).formatToParts(new Date());
      var h = 0;
      var m = 0;
      parts.forEach(function (p) {
        if (p.type === 'hour') h = parseInt(p.value, 10) % 24;
        if (p.type === 'minute') m = parseInt(p.value, 10);
      });
      return h * 60 + m;
    } catch (e) {
      return null;
    }
  }

  if (statusEl) {
    var minutes = chelyabinskMinutes();
    if (minutes !== null) {
      if (minutes >= 9 * 60 && minutes < 20 * 60) {
        statusEl.textContent = 'Сейчас открыто, до 20:00';
      } else {
        statusEl.textContent = 'Сейчас закрыто, откроемся в 09:00';
      }
    }
  }

  /* плавное появление блоков */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  revealItems.forEach(function (el) {
    var siblings = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) {
      return c.classList.contains('reveal');
    }) : [];
    var index = siblings.indexOf(el);
    if (index > 0 && !reduce) el.style.setProperty('--d', Math.min(index, 5) * 70 + 'ms');
  });

  if ('IntersectionObserver' in window && !reduce) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { observer.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* форма заявки */
  var form = document.getElementById('lead-form');
  var tgLink = document.getElementById('form-tg');

  function buildMessage(data) {
    var lines = [
      'Заявка на ремонт',
      '',
      'Имя: ' + (data.name || 'не указано'),
      'Телефон: ' + data.phone,
      'Автомобиль и проблема: ' + (data.car || 'не указано')
    ];
    return lines.join('\n');
  }

  if (form) {
    var phoneInput = form.elements['phone'];
    var phoneError = document.getElementById('f-phone-err');

    phoneInput.addEventListener('input', function () {
      phoneInput.removeAttribute('aria-invalid');
      if (phoneError) phoneError.hidden = true;
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var digits = phoneInput.value.replace(/\D/g, '');
      if (digits.length < 10) {
        phoneInput.setAttribute('aria-invalid', 'true');
        if (phoneError) phoneError.hidden = false;
        phoneInput.focus();
        return;
      }

      var data = {
        name: form.elements['name'].value.trim(),
        phone: phoneInput.value.trim(),
        car: form.elements['car'].value.trim()
      };

      var subject = 'Заявка на ремонт: ' + (data.name || data.phone);
      var href = 'mailto:no_problem_2024@mail.ru'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(buildMessage(data));
      window.location.href = href;
    });
  }

  if (tgLink) {
    tgLink.addEventListener('click', function () {
      /* Telegram открывается по прямой ссылке, текст заявки копируется в буфер, если это доступно */
      if (!form) return;
      var phoneValue = form.elements['phone'].value.trim();
      if (!phoneValue || !navigator.clipboard || !navigator.clipboard.writeText) return;
      navigator.clipboard.writeText(buildMessage({
        name: form.elements['name'].value.trim(),
        phone: phoneValue,
        car: form.elements['car'].value.trim()
      })).catch(function () { /* копирование недоступно */ });
    });
  }
})();
