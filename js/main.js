(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'theme';

  function currentTheme() {
    var attr = root.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /* 忽略无痕模式下的存储失败 */
    }
    var icon = document.querySelector('[data-theme-icon]');
    if (icon) {
      icon.innerHTML =
        theme === 'dark'
          ? '<path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
          : '<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    syncGiscusTheme(theme);
  }

  function syncGiscusTheme(theme) {
    var iframe = document.querySelector('iframe.giscus-frame');
    if (!iframe) return;
    iframe.contentWindow.postMessage(
      { giscus: { setConfig: { theme: theme === 'dark' ? 'dark' : 'light' } } },
      'https://giscus.app'
    );
  }

  document.addEventListener('DOMContentLoaded', function () {
    // 主题切换
    var themeBtn = document.querySelector('[data-theme-toggle]');
    if (themeBtn) {
      var icon = themeBtn.querySelector('[data-theme-icon]');
      if (icon) {
        // 根据当前主题初始化图标
        var t = currentTheme();
        icon.innerHTML =
          t === 'dark'
            ? '<path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
            : '<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      themeBtn.addEventListener('click', function () {
        applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
      });
    }

    // 移动端导航
    var menuBtn = document.querySelector('[data-menu-toggle]');
    var nav = document.querySelector('.nav');
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', function () {
        nav.classList.toggle('open');
      });
    }

    // 站点运行天数
    var runtimes = document.querySelectorAll('[data-runtime]');
    var start = new Date(2025, 4, 10).getTime();
    var days = Math.max(0, Math.floor((Date.now() - start) / 86400000));
    runtimes.forEach(function (runtime) {
      runtime.textContent = days.toLocaleString('zh-CN');
    });

    // 搜索
    var panel = document.querySelector('.search-panel');
    var openBtn = document.querySelector('[data-search-open]');
    var input = document.querySelector('.search-box input');
    var resultsEl = document.querySelector('.search-results');
    var posts = null;

    function closeSearch() {
      if (!panel) return;
      panel.classList.remove('open');
      document.body.style.overflow = '';
    }

    function renderResults(list, keyword) {
      if (!resultsEl) return;
      if (!list.length) {
        resultsEl.innerHTML = '<div class="search-empty">没有找到相关内容</div>';
        return;
      }
      resultsEl.innerHTML = list
        .map(function (p) {
          var snippet = p.excerpt || '';
          return (
            '<a href="' + p.url + '">' +
            '<div class="sr-title">' + escapeHtml(p.title) + '</div>' +
            '<div class="sr-meta">' + p.date + ' · ' + escapeHtml(snippet) + '</div>' +
            '</a>'
          );
        })
        .join('');
    }

    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function doSearch(keyword) {
      var q = keyword.trim().toLowerCase();
      if (!posts) return;
      if (!q) {
        renderResults(posts, q);
        return;
      }
      var matched = posts.filter(function (p) {
        var haystack = (p.title + ' ' + (p.tags || []).join(' ') + ' ' + (p.content || '')).toLowerCase();
        return haystack.indexOf(q) !== -1;
      });
      renderResults(matched, q);
    }

    if (panel && openBtn) {
      openBtn.addEventListener('click', function () {
        panel.classList.add('open');
        document.body.style.overflow = 'hidden';
        if (!posts) {
          fetch('/search.json')
            .then(function (r) { return r.json(); })
            .then(function (data) {
              posts = data;
              doSearch(input ? input.value : '');
            })
            .catch(function () {
              posts = [];
              renderResults([], '');
            });
        }
        if (input) {
          input.value = '';
          setTimeout(function () { input.focus(); }, 30);
        }
        doSearch('');
      });

      panel.addEventListener('click', function (e) {
        if (e.target === panel) closeSearch();
      });

      if (input) {
        input.addEventListener('input', function () {
          doSearch(input.value);
        });
      }

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeSearch();
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          if (panel.classList.contains('open')) {
            closeSearch();
          } else {
            openBtn.click();
          }
        }
      });
    }
  });
})();
