// 为道 WeDAO —— 品牌占位插件（客户端半边）
// 作用：① 侧栏标志/名称 ② 会话首屏品牌位 ③ 主题 token 注入（含暗色/浅色）
// 约束：只依赖 react / react/jsx-runtime（其它 require 会让整棵插件树加载失败）
window.__ModuleLoader__.load({
  id: "taicore-brand",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const React = require("react");
    const h = React.createElement;

    const GRAD = "taicore-grad";
    const INK = "#E8EEF9";
    const SUB = "#9AA7BD";

    function gradientDefs() {
      return h(
        "defs",
        { key: "defs" },
        h(
          "linearGradient",
          { id: GRAD, x1: "0", y1: "0", x2: "1", y2: "1" },
          h("stop", { key: "a", offset: "0", stopColor: "#00E0FF" }),
          h("stop", { key: "b", offset: "1", stopColor: "#7A5CFF" })
        )
      );
    }

    function Mark(props) {
      const size = (props && props.size) || 26;
      return h(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 96 96",
          style: { display: "block", filter: "drop-shadow(0 0 8px rgba(0,224,255,.5))" },
          "aria-hidden": "true",
        },
        [
          gradientDefs(),
          h("path", {
            key: "hex",
            d: "M88 48 L68 83 L28 83 L8 48 L28 13 L68 13 Z",
            fill: "none",
            stroke: "url(#" + GRAD + ")",
            strokeWidth: 5.5,
            strokeLinejoin: "round",
          }),
          h("path", {
            key: "core",
            d: "M70 48 L59 67 L37 67 L26 48 L37 29 L59 29 Z",
            fill: "url(#" + GRAD + ")",
            fillOpacity: 0.18,
            stroke: "url(#" + GRAD + ")",
            strokeOpacity: 0.55,
            strokeWidth: 1.2,
            strokeLinejoin: "round",
          }),
          h("path", {
            key: "bolt",
            d: "M54.5 24 L39.5 51 H48.5 L43.5 72 L60.5 43.5 H51 Z",
            fill: "#D9FBFF",
          }),
          h("circle", { key: "dot", cx: 86, cy: 26, r: 3.4, fill: "#00E0FF" }),
        ]
      );
    }

    function BrandName() {
      return h(
        "span",
        {
          style: {
            display: "inline-flex",
            alignItems: "baseline",
            gap: 8,
            color: INK,
            fontWeight: 750,
            fontSize: 16,
            letterSpacing: "0.01em",
            lineHeight: 1.1,
          },
        },
        "为道",
        h(
          "span",
          {
            style: {
              fontSize: 9,
              letterSpacing: "0.34em",
              fontWeight: 600,
              color: SUB,
            },
          },
          "WeDAO"
        )
      );
    }

    function Hero(props) {
      const size = (props && props.size) || 56;
      return h(
        "span",
        { style: { display: "inline-flex", alignItems: "center", gap: 14 } },
        h(Mark, { size }),
        h(
          "span",
          {
            style: {
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "-0.01em",
              background: "linear-gradient(135deg,#00E0FF 0%,#7A5CFF 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            },
          },
          "为道"
        )
      );
    }

    // ---- 主题 token：作为兜底注入，保证即使 theme 服务不可用也能换色 ----
    const CSS = [
      "html:root, html body[data-ds-dark-theme]{",
      "--dsw-alias-state-business-primary:#00E0FF;",
      "--dsw-alias-state-business-primary-hover:#4DEBFF;",
      "--dsw-alias-state-business-primary-active:#00B8D4;",
      "--dsw-focus-ring-color:#00E0FF;",
      "--dsw-alias-bg-document-selection:rgba(0,224,255,.22);",
      "--dsw-alias-state-done-primary:#22D3A5;",
      "--dsw-alias-bg-base:#070A12;",
      "--dsw-alias-bg-l1:#0E1422;",
      "--dsw-alias-bg-l2:#151C2E;",
      "--dsw-alias-bg-l3:#1B2438;",
      "--dsw-alias-border-l1:#25304A;",
      "--dsw-alias-border-l2:#2F3B58;",
      "--dsw-alias-label-primary:#E8EEF9;",
      "--dsw-alias-label-secondary:#9AA7BD;",
      "--dsw-font-family-brand:'Segoe UI','Microsoft YaHei',sans-serif;",
      "}",
      "html body:not([data-ds-dark-theme]){",
      "--dsw-alias-state-business-primary:#0B63F6;",
      "--dsw-focus-ring-color:#0B63F6;",
      "--dsw-alias-label-primary:#0B1220;",
      "--dsw-alias-label-secondary:#5B6B85;",
      "--dsw-alias-border-l1:#E2E8F2;",
      "}",
    ].join("");

    function injectTokens() {
      try {
        if (typeof document === "undefined") return;
        if (document.getElementById("taicore-tokens")) return;
        const s = document.createElement("style");
        s.id = "taicore-tokens";
        s.textContent = CSS;
        document.head.appendChild(s);
      } catch (e) {
        /* 样式注入失败不影响功能 */
      }
    }

    // ---- 欢迎页/通用文案与视觉的接管（DOM 层，可逆） ----
    const WELCOME_CSS = [
      ".taicore-hero{background:linear-gradient(135deg,#00E0FF 0%,#7A5CFF 100%);",
      "-webkit-background-clip:text;background-clip:text;color:transparent!important;}",
      ".taicore-cta{background:linear-gradient(135deg,#00E0FF 0%,#7A5CFF 100%)!important;",
      "color:#04121A!important;border:0!important;box-shadow:0 10px 30px rgba(0,224,255,.28)!important;}",
      ".taicore-wordmark{display:inline-flex;align-items:baseline;gap:8px;font-weight:750;",
      "font-size:14px;color:inherit;letter-spacing:.01em;}",
      ".taicore-wordmark small{font-size:9px;letter-spacing:.32em;opacity:.65;font-weight:600;}",
    ].join("");

    function rebrandNode(root) {
      try {
        if (!root || root.nodeType !== 1) return;
        // 1) 文案：DeepSeek Harness → 为道 WeDAO
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        const jobs = [];
        let n;
        while ((n = walker.nextNode())) {
          if (n.nodeValue && /DeepSeek Harness|DSH Pack|DSH Desktop/i.test(n.nodeValue)) jobs.push(n);
        }
        for (const node of jobs) {
          node.nodeValue = node.nodeValue
            .replace(/DeepSeek Harness/gi, "为道 WeDAO")
            .replace(/DSH Pack/gi, "为道 WeDAO")
            .replace(/DSH Desktop/gi, "为道 WeDAO");
        }
        // 2) 欢迎页标题渐变（标题可能带子 span，逐层上色）
        const heads = [...root.querySelectorAll("h1,h2,h3")].filter(
          (el) => (el.textContent || "").trim().startsWith("欢迎使用")
        );
        const hero = heads[0] || [...root.querySelectorAll("div,span")].find(
          (el) => el.childElementCount <= 2 && (el.textContent || "").trim().startsWith("欢迎使用")
        );
        if (hero) {
          [hero, ...hero.querySelectorAll("*")].forEach((el) => {
            el.style.background = "linear-gradient(135deg,#00E0FF 0%,#7A5CFF 100%)";
            el.style.webkitBackgroundClip = "text";
            el.style.backgroundClip = "text";
            el.style.color = "transparent";
          });
        }
        // 3) 主按钮换品牌色
        root.querySelectorAll("button").forEach((b) => {
          const t = (b.textContent || "").trim();
          if (t === "开始设置" || t === "开始使用") b.classList.add("taicore-cta");
        });
        // 4) 官方字标（SVG）替换为为道字标
        root.querySelectorAll('svg[aria-label*="eepSeek" i], svg[aria-label*="HARNESS" i]').forEach((svg) => {
          const parent = svg.parentElement;
          if (!parent || parent.querySelector(".taicore-wordmark")) return;
          svg.style.display = "none";
          const wm = document.createElement("span");
          wm.className = "taicore-wordmark";
          wm.innerHTML = "为道<small>WeDAO</small>";
          parent.insertBefore(wm, svg);
        });
        // 5) 文本型官方字标（如浮窗头部的 deepseek HARNESS）整体替换
        [...root.querySelectorAll("div,span,a,button,h1,h2")].forEach((el) => {
          if (el.dataset.tcReplaced === "1") return;
          const txt = (el.textContent || "").trim().toLowerCase().replace(/\s+/g, " ");
          if (txt !== "deepseek harness" && txt !== "dsh pack" && txt !== "dsh desktop") return;
          const r = el.getBoundingClientRect();
          if (!r.width || r.width > 320 || r.height > 72) return;
          el.dataset.tcReplaced = "1";
          el.innerHTML = '<span class="taicore-wordmark">为道<small>WeDAO</small></span>';
        });
        // 6) 未配置模型：中文引导
        const credEls = [...root.querySelectorAll("div,p,span,li")].filter((el) => {
          if (el.dataset.tcCred === "1") return false;
          const t = el.textContent || "";
          return t.length < 400 && /MISSING_CREDENTIAL|no API key/i.test(t);
        });
        if (credEls.length && !document.getElementById("taicore-cred-once")) {
          const el = credEls[0];
          el.dataset.tcCred = "1";
          const tip = document.createElement("div");
          tip.className = "taicore-cred-tip"; tip.id = "taicore-cred-once";
          tip.style.cssText = "margin:10px 0;padding:11px 13px;border-radius:10px;border:1px solid rgba(0,224,255,.3);background:rgba(0,224,255,.08);color:#BFEFFF;font-size:12.5px;line-height:1.75";
          tip.innerHTML = "💡 <b>还没有配置模型</b>：为道使用你自己的模型账号，不上传任何数据。<br>点右上角「设置 → 模型」，或下方「请选择模型」，填入 DeepSeek / 通义 / 豆包等 API Key 即可开始使用。";
          el.insertAdjacentElement("afterend", tip);
        }
      } catch (e) {
        /* DOM 接管失败不影响插件其余部分 */
      }
    }

    function observeDom() {
      try {
        if (typeof document === "undefined") return;
        if (document.getElementById("taicore-dom-css")) return;
        const s = document.createElement("style");
        s.id = "taicore-dom-css";
        s.textContent = WELCOME_CSS;
        document.head.appendChild(s);
        rebrandNode(document.body);
        let timer = null;
        const obs = new MutationObserver(() => {
          if (timer) return;
          timer = setTimeout(() => {
            timer = null;
            rebrandNode(document.body);
          }, 180);
        });
        obs.observe(document.body, { childList: true, subtree: true });
      } catch (e) {
        /* 忽略 */
      }
    }

    // 锁定浏览器/窗口标题（防被内核动态改回 DeepSeek Harness）
    const TC_TITLE = "为道 WeDAO";
    function lockTitle() {
      try { if (document.title !== TC_TITLE) document.title = TC_TITLE; } catch (e) {}
    }
    lockTitle();
    setInterval(lockTitle, 1500);
    function apply(ctx) {
      injectTokens();
      observeDom();

      // 主题注册（可选；失败不阻塞品牌占位）
      try {
        const theme = ctx.get ? ctx.get("theme") : ctx.theme;
        if (theme && typeof theme.register === "function") {
          theme.register({
            id: "taicore",
            colorScheme: "dark",
            tokens: {
              "--dsw-alias-state-business-primary": "#00E0FF",
              "--dsw-alias-state-business-primary-hover": "#4DEBFF",
              "--dsw-alias-state-done-primary": "#22D3A5",
              "--dsw-font-family-brand": "'Segoe UI','Microsoft YaHei',sans-serif",
            },
          });
        }
      } catch (e) {
        /* 主题服务缺失或签名不符时忽略 */
      }

      try {
        ctx.slots.inject("sidebar.brand.mark", () =>
          ctx.slots.inject("sidebar.brand.name", function* () {
            yield ctx.slots.register({ name: "sidebar.brand.mark", priority: -1 }, Mark);
            yield ctx.slots.register({ name: "sidebar.brand.name", priority: -1 }, BrandName);
          })
        );
      } catch (e) {
        /* 插槽未声明时忽略 */
      }

      try {
        ctx.slots.inject("conversation.hero.brand.mark", function* () {
          yield ctx.slots.register({ name: "conversation.hero.brand.mark", priority: -1 }, Hero);
        });
      } catch (e) {
        /* 插槽未声明时忽略 */
      }
    }

    exports.apply = apply;
    exports.inject = ["slots"];
    exports.Mark = Mark;
    return module.exports;
  },
});








/* WEDAO_WORKBENCH：侧边栏「AI 工作台」入口 + 功能面板 */
(function () {
  try {
    if (typeof document === 'undefined') return;
    var FEATURES = [
      { name: 'AI 一键出图', url: 'http://127.0.0.1:8793/', desc: '上传商品图 → 主图 + 详情页' },
      { name: '主图设计器', url: 'http://127.0.0.1:8793/designer.html', desc: '拖拽排版 · 描边 · 导出 PNG' },
      { name: 'AI 员工团队', url: 'http://127.0.0.1:8796/', desc: '圆桌会议 · 单聊 · 团队任务流水线' },
      { name: '视频工坊', url: 'http://127.0.0.1:8790/', desc: 'AI 配图 + 文案 + 配音 + 自动成片' },
      { name: '获客助手', url: 'http://127.0.0.1:8792/', desc: '评论意向 · 回复草稿 · 线索' },
      { name: '获客设置', url: 'http://127.0.0.1:8792/profile', desc: '行业 · 门店 · 产品档案' },
      { name: '账号中心', url: 'http://127.0.0.1:8800/', desc: '登录 · 授权 · 额度' },
      { name: '用量中心', url: 'http://127.0.0.1:8791/', desc: 'Token 用量 · 费用估算 · 官方充值' }
    ];
    var BASE = 'http://127.0.0.1:8793';

    function close() { var p = document.getElementById('wedao-wb'); if (p) p.remove(); }
    // TAICORE_ENSURE_SVC：打开工具前先确保对应服务已启动
    var SVC_BY_PORT = { '8793': 'img', '8790': 'video', '8796': 'team', '8792': 'huoke', '8800': 'account', '8799': 'account' };
    function ensureSvc(url, cb) {
      var m = /:(\d{4})/.exec(url || '');
      var name = m && SVC_BY_PORT[m[1]];
      if (!name) { cb(); return; }
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; cb(); } }, 4000);
      fetch('http://127.0.0.1:8799/ensure?name=' + name, { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function () { setTimeout(function () { if (!done) { done = true; clearTimeout(t); cb(); } }, 700); })
        .catch(function () { if (!done) { done = true; clearTimeout(t); cb(); } });
    }

    function openPage(url) {
      var tb = document.getElementById('tc-tasks-body');
      if (tb) tb.remove();
      var f = document.getElementById('wedao-wb-frame');
      if (f) f.style.display = '';
      var real = /^https?:/.test(url) ? url : (BASE + url);
      if (f) f.src = 'about:blank';
      ensureSvc(real, function () {
        var tries = 0;
        var ov = document.getElementById('wedao-wb-loading');
        function fail(msg) {
          if (!ov) return;
          ov.style.display = 'flex';
          ov.innerHTML = '';
          var t = document.createElement('div'); t.textContent = msg;
          t.style.cssText = 'color:#8ff0ff;font:600 13px "Microsoft YaHei"';
          var b = document.createElement('button'); b.textContent = '重试';
          b.style.cssText = 'background:#2563eb;color:#fff;border:0;border-radius:8px;padding:8px 18px;cursor:pointer;font:600 13px "Microsoft YaHei"';
          b.onclick = function () { if (ov) { ov.innerHTML = '正在启动服务…'; } openPage(url); };
          ov.appendChild(t); ov.appendChild(b);
        }
        (function tick() {
          fetch(real, { mode: 'no-cors', cache: 'no-store' }).then(function () {
            if (ov) { ov.innerHTML = ''; ov.style.display = 'none'; }
            if (f) f.src = real;
          }).catch(function () {
            if (++tries < 150) {
              if (ov && tries % 5 === 0) ov.textContent = '正在启动服务… ' + Math.round(tries * 0.4) + 's';
              setTimeout(tick, 400);
            } else fail('服务启动失败，请稍后重试');
          });
        })();
      });
      var t = document.getElementById('wedao-wb-title');
      if (t) t.textContent = (FEATURES.find(function (x) { return x.url === url; }) || {}).name || '';
    }
    function openPanel() {
      if (document.getElementById('wedao-wb')) return;
      var box = document.createElement('div');
      box.id = 'wedao-wb';
      box.style.cssText = 'position:fixed;left:0;right:0;bottom:66px;z-index:2147483004;display:flex;align-items:center;gap:8px;background:rgba(12,20,32,.98);border-top:1px solid rgba(232,194,106,.45);padding:5px 12px;color:#dbe9f7;font-size:11.5px;line-height:1.4';
      var bar = document.createElement('div');
      bar.style.cssText = 'height:46px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:#0f1523;border-bottom:1px solid #1c2740;color:#dff6ff;font:700 13px "Microsoft YaHei",sans-serif;cursor:move';
      bar.innerHTML = '<span>✦ AI 工作台 · <span id="wedao-wb-title"></span></span><span><button id="wedao-wb-new" style="margin-right:8px;background:#1c2740;color:#cfe0ff;border:0;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:12px">浏览器打开</button><button id="wedao-wb-x" style="background:#ef4444;color:#fff;border:0;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:12px">关闭</button></span>';
      var bodyEl = document.createElement('div');
      bodyEl.style.cssText = 'flex:1;display:flex;overflow:hidden';
      var side = document.createElement('div');
      side.style.cssText = 'width:190px;background:#0d1522;border-right:1px solid #1c2740;padding:10px;overflow:auto';
      FEATURES.forEach(function (ft) {
        var it = document.createElement('div');
        it.textContent = ft.name;
        it.title = ft.desc;
        it.style.cssText = 'padding:9px 10px;border-radius:8px;color:' + (ft.url ? '#dff6ff' : '#5c6b85') + ';font:600 13px "Microsoft YaHei",sans-serif;cursor:' + (ft.url ? 'pointer' : 'default') + ';margin-bottom:4px';
        if (ft.url) {
          it.onmouseenter = function () { it.style.background = 'rgba(34,211,238,.14)'; };
          it.onmouseleave = function () { it.style.background = 'transparent'; };
          it.onclick = function () { openPage(ft.url); };
        }
        side.appendChild(it);
      });
      var fr = document.createElement('iframe');
      fr.id = 'wedao-wb-frame';
      fr.src = /^https?:/.test(FEATURES[0].url) ? FEATURES[0].url : (BASE + FEATURES[0].url);
      fr.style.cssText = 'flex:1;border:0;background:#0b1220';
      bodyEl.style.position = 'relative';
      bodyEl.appendChild(side); bodyEl.appendChild(fr);
      var ov = document.createElement('div');
      ov.id = 'wedao-wb-loading';
      ov.style.cssText = 'position:absolute;right:0;top:0;bottom:0;left:190px;background:#0b1220;display:flex;align-items:center;justify-content:center;color:#8ff0ff;font:600 13px "Microsoft YaHei",sans-serif;z-index:5';
      ov.textContent = '正在加载…';
      bodyEl.appendChild(ov);
      fr.addEventListener('load', function () { ov.style.display = 'none'; });
      box.appendChild(bar); box.appendChild(bodyEl);
      var group = document.getElementById('tc-nav-group');
      var side = document.querySelector('.pI_x6G_sidebarCol');
      if (group && group.parentElement) group.parentElement.insertBefore(box, group.nextSibling);
      else if (side) side.appendChild(box);
      else document.body.appendChild(box);
      document.getElementById('wedao-wb-x').onclick = close;
      document.getElementById('wedao-wb-new').onclick = function () {
        var x = new XMLHttpRequest(); x.open('GET', BASE + '/open', true); x.send();
      };
      document.getElementById('wedao-wb-title').textContent = FEATURES[0].name;
    }

    // 捕获点击（绕过前端拦截）
    document.addEventListener('pointerdown', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('#wedao-wb-nav')) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); openPanel();
      }
    }, true);

    function findText(txt) {
      var all = document.querySelectorAll('button,a,div,li,span');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length === 0 && (el.textContent || '').trim() === txt) return el;
      }
      return null;
    }
    window.__wedaoOpenPanel = function () { try { openPanel(); } catch (e) {} };
    function addNav() {
      if (document.getElementById('wedao-wb-nav')) return;
      var anchor = findText('工具箱');
      if (!anchor) return;
      var row = anchor.closest('button,a,li') || anchor.parentElement;
      if (!row || !row.parentElement) return;
      var clone = row.cloneNode(true);
      clone.id = 'wedao-wb-nav';
      var texts = clone.querySelectorAll('span,div,p');
      var done = false;
      for (var k = 0; k < texts.length; k++) {
        if (texts[k].children.length === 0 && texts[k].textContent.trim()) { texts[k].textContent = 'AI 工作台'; done = true; break; }
      }
      if (!done) clone.textContent = 'AI 工作台';
      clone.style.cursor = 'pointer';
      row.parentElement.insertBefore(clone, row);
    }
    addNav();
    setInterval(addNav, 800);
  } catch (e) {}
})();

/* WEDAO_HIDE_DEV：客户版隐藏开发者入口，Ctrl+Shift+Alt+D 切换显示 */
(function () {
  try {
    if (typeof document === 'undefined') return;
    var HIDE_TEXTS = ['Remote', '工具箱', '连接插件'];
    var HIDDEN = true;
    var style = document.createElement('style');
    style.id = 'wedao-hide-dev-style';
    style.textContent = '.wedao-dev-hidden{display:none !important}';
    document.head.appendChild(style);

    function findRow(txt) {
      var all = document.querySelectorAll('button,a,div,li,span');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length === 0 && (el.textContent || '').trim().indexOf(txt) === 0) {
          return el.closest('button,a,li') || el.parentElement;
        }
      }
      return null;
    }
    function apply() {
      HIDE_TEXTS.forEach(function (t) {
        var row = findRow(t);
        if (!row) return;
        if (HIDDEN) row.classList.add('wedao-dev-hidden');
        else row.classList.remove('wedao-dev-hidden');
      });
    }
    function start() {
      apply();
      setInterval(apply, 1200);
      document.addEventListener('keydown', function (e) {
        if (e.ctrlKey && e.shiftKey && e.altKey && (e.key === 'D' || e.key === 'd')) {
          HIDDEN = !HIDDEN;
          apply();
        }
      }, true);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  } catch (e) {}
})();

/* WEDAO_HIDE_DEV_V2：隐藏连接插件 + 右下角九宫格 */
(function () {
  try {
    if (typeof document === 'undefined') return;
    function hideByText(txt) {
      var all = document.querySelectorAll('button,a,div,li,span');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length === 0 && (el.textContent || '').indexOf(txt) >= 0) {
          var row = el.closest('button,a,li') || el.parentElement;
          if (row) row.classList.add('wedao-dev-hidden');
        }
      }
    }
    function hideGrid() {
      var nodes = document.querySelectorAll('button,div,a');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (el.id === 'wedao-wb-nav' || (el.closest && el.closest('#wedao-wb'))) continue;
        var cs = getComputedStyle(el);
        if (cs.position !== 'fixed') continue;
        var r = el.getBoundingClientRect();
        if (r.width < 20 || r.width > 80) continue;
        if (r.height < 20 || r.height > 80) continue;
        if (window.innerWidth - r.right > 40) continue;
        if (window.innerHeight - r.bottom > 40) continue;
        el.classList.add('wedao-dev-hidden');
      }
    }
    function apply() { hideByText('连接插件'); hideGrid(); }
    apply();
    setInterval(apply, 1200);
  } catch (e) {}
})();

/* WEDAO_HIDE_DEV_V3：按宽度向上查找整行再隐藏 */
(function () {
  try {
    if (typeof document === 'undefined') return;
    function hideRow(txt) {
      var all = document.querySelectorAll('button,a,div,li,span');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length > 0) continue;
        if ((el.textContent || '').indexOf(txt) < 0) continue;
        var node = el;
        for (var up = 0; up < 6 && node && node !== document.body; up++) {
          var r = node.getBoundingClientRect();
          if (r.width > 120) { node.classList.add('wedao-dev-hidden'); break; }
          node = node.parentElement;
        }
      }
    }
    function apply() { hideRow('连接插件'); }
    apply();
    setInterval(apply, 1000);
  } catch (e) {}
})();


/* WEDAO_MASK_FIX：只遮「连接插件」单行，严禁盖到大块区域 */
(function () {
  try {
    if (typeof document === 'undefined') return;
    function findLeaf(txt) {
      var all = document.querySelectorAll('span,div,p,button,a,li');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length > 0) continue;
        if ((el.textContent || '').trim().indexOf(txt) === 0) return el;
      }
      return null;
    }
    function apply() {
      var leaf = findLeaf('连接插件');
      var m = document.getElementById('mask-conn');
      if (!leaf) { if (m) m.remove(); return; }
      var node = leaf;
      var rect = null;
      for (var up = 0; up < 6 && node && node !== document.body; up++) {
        var r = node.getBoundingClientRect();
        if (r.height > 60) break;              // 太高就不是单行，停止
        if (r.width > 120 && r.height <= 56) { rect = r; break; }
        node = node.parentElement;
      }
      if (!rect || rect.width > 340) { if (m) m.remove(); return; }
      if (!m) { m = document.createElement('div'); m.id = 'mask-conn'; document.body.appendChild(m); }
      m.style.cssText = 'position:fixed;z-index:2147482000;left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px;background:#0b1220;pointer-events:none';
    }
    apply();
    setInterval(apply, 600);
  } catch (e) {}
})();

/* WEDAO_FAVICON：为道品牌图标与标题 */
(function () {
  try {
    if (typeof document === 'undefined') return;
    var ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMyMmQzZWUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM2MzY2ZjEiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcng9IjI4IiBmaWxsPSIjMGIxMjIwIi8+PHJlY3QgeD0iNiIgeT0iNiIgd2lkdGg9IjExNiIgaGVpZ2h0PSIxMTYiIHJ4PSIyNCIgZmlsbD0idXJsKCNnKSIgb3BhY2l0eT0iMC4xOCIvPjx0ZXh0IHg9IjY0IiB5PSI4NiIgZm9udC1zaXplPSI2NCIgZm9udC1mYW1pbHk9Ik1pY3Jvc29mdCBZYUhlaSwgc2Fucy1zZXJpZiIgZm9udC13ZWlnaHQ9IjcwMCIgZmlsbD0idXJsKCNnKSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+5Li6PC90ZXh0Pjwvc3ZnPg==';
    function apply() {
      try {
        document.title = '为道 WeDAO';
        var links = document.querySelectorAll('link[rel*="icon"]');
        for (var i = 0; i < links.length; i++) links[i].remove();
        var l = document.createElement('link');
        l.rel = 'icon'; l.type = 'image/svg+xml'; l.href = ICON;
        document.head.appendChild(l);
        var a = document.createElement('link');
        a.rel = 'apple-touch-icon'; a.href = ICON;
        document.head.appendChild(a);
        var m = document.createElement('meta');
        m.name = 'apple-mobile-web-app-title'; m.content = '为道';
        document.head.appendChild(m);
      } catch (e) {}
    }
    apply();
    setInterval(apply, 2000);
  } catch (e) {}
})();

/* WEDAO_GLOBAL_TECH */
(function(){
  if (typeof document === 'undefined') return;
  function inject(){
    if (document.getElementById('wedao-tech-style')) return;
    var st = document.createElement('style');
    st.id = 'wedao-tech-style';
    st.textContent = `
      body{background:radial-gradient(1200px 700px at 50% -12%,rgba(34,211,238,.10),transparent 60%),radial-gradient(900px 600px at 85% 20%,rgba(99,102,241,.08),transparent 62%),#05070d !important;}
      [class*="sidebar"],[class*="Sidebar"]{background:linear-gradient(180deg,rgba(12,20,34,.92),rgba(8,12,22,.96)) !important;border-right:1px solid rgba(120,200,255,.10) !important;backdrop-filter:blur(14px)}
      [class*="sidebar"] [class*="item"]:hover{background:rgba(34,211,238,.08) !important}
      [class*="composer"],[class*="Composer"],[class*="input"]{border-color:rgba(120,200,255,.16) !important}
      ::selection{background:rgba(34,211,238,.28)}
      .wedao-tech-glow{position:fixed;inset:0;pointer-events:none;z-index:0;
        background:radial-gradient(700px 400px at 50% 0%,rgba(34,211,238,.10),transparent 70%)}
    `;
    document.head.appendChild(st);
    if (!document.querySelector('.wedao-tech-glow')) {
      var d = document.createElement('div'); d.className = 'wedao-tech-glow';
      document.body.appendChild(d);
      var ap = document.getElementById('wedao-update-apply');
      if (ap) {
        ap.onclick = function () {
          ap.disabled = true;
          ap.textContent = '正在下载…';
          fetch('http://127.0.0.1:8799/update/apply', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function (j) {
              if (j && j.ok) { ap.textContent = '下载中，完成后自动安装'; }
              else { ap.disabled = false; ap.textContent = '失败，点此重试'; }
            })
            .catch(function () { ap.disabled = false; ap.textContent = '失败，点此重试'; });
        };
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
  setInterval(inject, 2000);
})();
/* TAICORE_UPDATE_CHECK：通过本地服务代查新版本，提示下载（不依赖 Tauri 签名） */
(function () {
  try {
    if (typeof window === 'undefined' || window.__tcUpdateCheck) return;
    window.__tcUpdateCheck = true;
    var KEY = 'wedao_seen_version';
    var CHECK_URL = 'http://127.0.0.1:8799/update/check';

    function show(latest) {
      if (document.getElementById('wedao-update-toast')) return;
      var d = document.createElement('div');
      d.id = 'wedao-update-toast';
      d.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147483000;max-width:300px;' +
        'background:linear-gradient(165deg,rgba(18,28,46,.97),rgba(10,16,28,.98));color:#e9f1ff;' +
        'border:1px solid rgba(34,211,238,.35);border-radius:14px;padding:14px 16px;font-size:13px;' +
        'box-shadow:0 16px 40px rgba(0,0,0,.55);font-family:"Microsoft YaHei",system-ui';
      d.innerHTML = '<div style="font-weight:800;margin-bottom:6px">发现新版本 ' + latest.version + '</div>' +
        '<div style="color:#8ba0bf;font-size:12px;margin-bottom:10px;line-height:1.6">' +
        String(latest.notes || '').slice(0, 60) + '</div>' +
        '<button id="wedao-update-apply" style="display:inline-block;padding:8px 16px;border-radius:9px;border:0;cursor:pointer;' +
        'background:linear-gradient(135deg,#22d3ee,#6366f1);color:#04121a;font-weight:800">立即更新</button>' +
        '<button id="wedao-update-later" style="margin-left:8px;background:transparent;border:1px solid rgba(120,200,255,.25);' +
        'color:#bff3ff;border-radius:9px;padding:8px 12px;cursor:pointer">稍后</button>';
      document.body.appendChild(d);
      document.getElementById('wedao-update-later').onclick = function () {
        try { localStorage.setItem(KEY, latest.version); } catch (e) {}
        d.remove();
      };
    }

    function check() {
      fetch(CHECK_URL, { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.ok || !j.latest || !j.latest.version) return;
          var latest = j.latest;
          var seen = '';
          try { seen = localStorage.getItem(KEY) || ''; } catch (e) {}
          var current = j.current || '';
          if (j.hasUpdate === false || (current && latest.version === current)) {
            try { localStorage.setItem(KEY, latest.version); } catch (e) {}
            return;
          }
          if (j.hasUpdate === true) { show(latest); return; }
          if (!seen) { try { localStorage.setItem(KEY, latest.version); } catch (e) {} return; }
          if (seen !== latest.version) show(latest);
        })
        .catch(function () {});
    }

    setTimeout(check, 4000);
  } catch (e) {}
})();

/* TAICORE_TECH_V2：强制深色 + 科技感主题（不改 DOM，只改渲染模式与配色） */
(function () {
  try {
    if (typeof window === 'undefined' || window.__tcTechV1) return;
    window.__tcTechV1 = true;

    /* ① 强制深色：拦截 prefers-color-scheme，让应用按深色调色板渲染 */
    try {
      var native = window.matchMedia ? window.matchMedia.bind(window) : null;
      if (native) {
        var fake = function (q) {
          var mql = null;
          try { mql = native(q); } catch (e) {}
          return {
            media: q, matches: true, onchange: null,
            addEventListener: function (t, fn) { if (mql && mql.addEventListener) mql.addEventListener(t, fn); },
            removeEventListener: function (t, fn) { if (mql && mql.removeEventListener) mql.removeEventListener(t, fn); },
            addListener: function (fn) { if (mql && mql.addListener) mql.addListener(fn); },
            removeListener: function (fn) { if (mql && mql.removeListener) mql.removeListener(fn); },
            dispatchEvent: function () { return true; },
          };
        };
        window.matchMedia = function (q) {
          var s = String(q || '');
          if (/prefers-color-scheme\s*:\s*dark/i.test(s)) return fake(s);
          if (/prefers-color-scheme\s*:\s*light/i.test(s)) return fake(s.replace(/light/i, 'dark'));
          return native(q);
        };
      }
    } catch (e) {}

    /* ② 科技感配色（只改颜色/背景/圆角阴影，不动布局与控件尺寸） */
    var CSS = [
      ':root{--tc-cyan:#22d3ee;--tc-gold:#f3c04a;--tc-line:rgba(120,200,255,.10);--tc-card:rgba(13,21,36,.72)}',
      'html{color-scheme:dark !important}',
      'body{background:radial-gradient(1200px 700px at 18% -10%,rgba(34,211,238,.10),transparent 60%),radial-gradient(900px 600px at 90% 0%,rgba(99,102,241,.10),transparent 55%),linear-gradient(180deg,#05070d,#070b14 60%,#05070d) !important}',
      '[class*="topbar"],[class*="titlebar"],[class*="toolbar"]{background:rgba(6,10,18,.72) !important;border-bottom:1px solid var(--tc-line) !important;backdrop-filter:blur(10px)}',
      '[class*="sidebar"],[class*="Sidebar"]{background:linear-gradient(180deg,rgba(10,18,32,.86),rgba(6,10,18,.92)) !important;border-right:1px solid var(--tc-line) !important;backdrop-filter:blur(12px)}',
      '[class*="card"],[class*="Card"],[class*="panel"],[class*="Panel"]{background:var(--tc-card) !important;border:1px solid var(--tc-line) !important;box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.03) !important}',
      '[class*="sidebar"] a:hover,[class*="sidebar"] button:hover{background:rgba(34,211,238,.08) !important}',
      '::selection{background:rgba(34,211,238,.25)}',
      '*::-webkit-scrollbar{width:8px;height:8px}',
      '*::-webkit-scrollbar-thumb{background:rgba(120,200,255,.18);border-radius:8px}',
      '*::-webkit-scrollbar-thumb:hover{background:rgba(34,211,238,.35)}',
      '*::-webkit-scrollbar-track{background:transparent}',
      'body::before{content:"";position:fixed;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(34,211,238,.55),rgba(243,192,74,.35),transparent);z-index:9999;pointer-events:none}',
    ].join('\n');

    function applyCss() {
      if (document.getElementById('tc-tech-v1')) return;
      var st = document.createElement('style');
      st.id = 'tc-tech-v1';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    applyCss();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyCss);
  } catch (e) {}
})();

/* TAICORE_MOBILE_FRESH：手机端独立启动（不继承桌面“上次会话”，避免连到已释放会话导致回退） */
(function () {
  try {
    if (typeof window === 'undefined' || window.__tcMobileFresh) return;
    var ua = String(navigator.userAgent || '');
    if (!/Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(ua)) return;  // 仅手机
    window.__tcMobileFresh = true;

    // 每次页面加载清掉“上次会话”指针，让手机从工作区选择开始（独立于电脑）
    try {
      var KEY = 'dsh.sessions.current';
      if (localStorage.getItem(KEY) !== null) localStorage.removeItem(KEY);
    } catch (e) {}

    // 若仍进入“选择工作区”，自动打开侧栏并选中第一个会话（尽力而为）
    var tries = 0;
    function nudge() {
      tries++;
      var body = document.body ? document.body.innerText : '';
      if (!/Choose a workspace|选择一个工作区/i.test(body)) return;
      var sidebarBtn = document.querySelector('button[aria-label="Open sidebar"]');
      if (sidebarBtn) {
        sidebarBtn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nudge); else nudge();
    var iv = setInterval(function () { nudge(); if (tries > 12) clearInterval(iv); }, 1200);
  } catch (e) {}
})();


/* TAICORE_LICENSE_V2：授权/试用状态（本地 account-service 校验） */
(function () {
  try {
    if (typeof document === 'undefined') return;
    var API = 'http://127.0.0.1:8800';
    var last = null;
    try {
      var st = document.createElement('style');
      st.id = 'tc-license-hide';
      st.textContent = '#tc-license-btn{display:none!important}#tc-license-mask{display:none!important}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}

    var chip = document.createElement('div');
    chip.id = 'tc-lic-chip';
    chip.style.cssText = 'position:fixed;right:14px;bottom:92px;z-index:2147483001;padding:5px 10px;border-radius:20px;font-size:12px;cursor:pointer;background:rgba(13,21,34,.92);border:1px solid rgba(120,200,255,.3);color:#cfe3f5;user-select:none';
    chip.textContent = '授权状态…';

    var dlg = document.createElement('div');
    dlg.id = 'tc-lic-dlg';
    dlg.style.cssText = 'position:fixed;inset:0;z-index:2147483003;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
    dlg.innerHTML = '<div style="width:min(92vw,420px);background:#0c1420;border:1px solid rgba(120,200,255,.25);border-radius:14px;padding:20px;color:#e6f2ff;font-size:13px">' +
      '<div style="font-weight:700;font-size:15px;margin-bottom:12px">授权 / 激活</div>' +
      '<div id="tc-lic-state" style="color:#8aa0b8;margin-bottom:10px">读取中…</div>' +
      '<div style="color:#8aa0b8;font-size:12px;margin-bottom:4px">设备码（购买时提供给客服）</div>' +
      '<div id="tc-lic-dev" style="font-family:Consolas,monospace;background:#080f19;padding:8px;border-radius:8px;margin-bottom:12px;word-break:break-all">—</div>' +
      '<div style="color:#8aa0b8;font-size:12px;margin-bottom:4px">激活码</div>' +
      '<textarea id="tc-lic-code" placeholder="粘贴 WD1.xxx.xxx" style="width:100%;height:72px;background:#080f19;border:1px solid rgba(120,200,255,.25);border-radius:8px;color:#e6f2ff;padding:8px;font-size:12px;resize:vertical"></textarea>' +
      '<div id="tc-lic-msg" style="font-size:12px;min-height:18px;margin:8px 0"></div>' +
      '<a id="tc-contract-link" href="https://dl.wedao.org.cn/site/v2/terms.html" target="_blank" style="color:#7cc4ff;font-size:12px;display:block;margin-bottom:8px">服务条款与隐私说明</a>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end">' +
      '<button id="tc-lic-close" style="background:#132033;color:#a9c4dd;border:1px solid rgba(120,200,255,.25);border-radius:8px;padding:8px 14px;cursor:pointer">关闭</button>' +
      '<button id="tc-lic-ok" style="background:linear-gradient(135deg,#2a6df5,#1a4fd0);color:#fff;border:0;border-radius:8px;padding:8px 16px;cursor:pointer;font-weight:700">激活</button>' +
      '</div></div>';

    function fmt(s) {
      if (!s || !s.ok) return { text: '授权服务未启动', color: '#ff9a9a' };
      if (s.state === 'active') return { text: '已激活 · 到期 ' + s.exp + '（剩 ' + s.daysLeft + ' 天）', color: '#8ef0bb' };
      if (s.state === 'trial') return { text: '试用 · 剩 ' + s.daysLeft + ' 天（到期 ' + s.exp + '）', color: '#e8c26a' };
      if (s.state === 'unactivated') return { text: '未激活 · 点此输入激活码', color: '#a9c4dd' };
      if (s.state === 'expired') return { text: '试用已到期 · 点此激活', color: '#ff9a9a' };
      if (s.state === 'invalid') return { text: '授权异常：' + (s.reason || ''), color: '#ff9a9a' };
      return { text: '未激活', color: '#a9c4dd' };
    }
    function render(s) {
      last = s;
      var f = fmt(s);
      chip.textContent = f.text;
      chip.style.color = f.color;
      var st = dlg.querySelector('#tc-lic-state');
      if (st) st.innerHTML = f.text + (s && s.exp ? '' : '');
      var dev = dlg.querySelector('#tc-lic-dev');
      if (dev && s && s.device) dev.textContent = s.device;
    }
    function load() {
      fetch(API + '/license/status').then(function (r) { return r.json(); }).then(render).catch(function () { render(null); });
    }
    function open() { dlg.style.display = 'flex'; load(); }
    function close() { dlg.style.display = 'none'; }

    function mount() {
      if (!document.body.contains(chip)) document.body.appendChild(chip);
      else if (!document.body.contains(chip)) document.body.appendChild(chip);
      if (!document.body.contains(dlg)) document.body.appendChild(dlg);
      chip.onclick = open;
      var c = dlg.querySelector('#tc-lic-close'); if (c) c.onclick = close;
      var ok = dlg.querySelector('#tc-lic-ok');
      if (ok) ok.onclick = function () {
        var code = dlg.querySelector('#tc-lic-code').value.trim();
        var msg = dlg.querySelector('#tc-lic-msg');
        if (!code) { msg.textContent = '请粘贴激活码'; msg.style.color = '#ff9a9a'; return; }
        msg.textContent = '校验中…'; msg.style.color = '#8aa0b8';
        fetch(API + '/license/activate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code }) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (j.ok) { msg.textContent = '激活成功，到期 ' + j.exp; msg.style.color = '#8ef0bb'; render(j); }
            else { msg.textContent = '激活失败：' + (j.reason || '未知'); msg.style.color = '#ff9a9a'; }
          })
          .catch(function () { msg.textContent = '授权服务未启动'; msg.style.color = '#ff9a9a'; });
      };
    }
    mount();
    setInterval(mount, 3000);
    load();
    setInterval(load, 60000);
  } catch (e) {}
})();
















/* TAICORE_AVATAR_SAFE：鲸鱼 + 星形头像统一换成 ∞（只替换 svg，不动布局） */
(function () {
  try {
    if (window.__tcAvatarSafe) return;
    window.__tcAvatarSafe = true;
    var BRAND = 'data:image/png;base64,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';
    var PREF = ['M65.3 20.9', 'M40.1 4.4'];
    function swap() {
      document.querySelectorAll('svg path').forEach(function (p) {
        var d = p.getAttribute('d') || '';
        var hit = false;
        for (var i = 0; i < PREF.length; i++) if (d.indexOf(PREF[i]) === 0) { hit = true; break; }
        if (!hit) return;
        var svg = p.ownerSVGElement;
        if (!svg || svg.dataset.tcAvaSafe) return;
        var r = svg.getBoundingClientRect();
        if (r.width && r.width < 14) return;
        svg.dataset.tcAvaSafe = '1';
        var im = document.createElement('img');
        im.src = BRAND; im.alt = '为道';
        im.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;background:transparent';
        try { svg.parentNode.replaceChild(im, svg); } catch (e) {}
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', swap); else swap();
    setInterval(swap, 900);
  } catch (e) {}
})();

/* TAICORE_TITLEBAR_MARK2：标题栏左上角鲸鱼 → ∞ */
(function () {
  try {
    if (window.__tcTitle2) return;
    window.__tcTitle2 = true;
    var BRAND = 'data:image/png;base64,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';
    function fix() {
      document.querySelectorAll('#dsh-tauri-chrome .dch-whale, .dch-whale').forEach(function (svg) {
        var r = svg.getBoundingClientRect();
        if (!r.width || r.width > 30) return;
        if (svg.dataset.tcTitle2) return;
        svg.dataset.tcTitle2 = '1';
        var im = document.createElement('img');
        im.src = BRAND; im.alt = '为道';
        im.style.cssText = 'width:20px;height:20px;object-fit:contain;display:block';
        try { svg.parentNode.replaceChild(im, svg); } catch (e) {}
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
    setInterval(fix, 900);
  } catch (e) {}
})();

/* TAICORE_RIGHT_PANEL：自动收起右侧空白"开始"面板（用户主动打开后 60 秒内不打扰） */
(function () {
  try {
    if (window.__tcRightPanel) return;
    window.__tcRightPanel = true;
    var lastUser = 0;
    document.addEventListener('pointerdown', function () { lastUser = Date.now(); }, true);

    function findCollapseBtn() {
      var all = document.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) {
        if ((all[i].getAttribute('aria-label') || '') === '收起右侧边栏') return all[i];
      }
      return null;
    }
    function isEmptyStartPanel() {
      // 右侧面板内容里只有"开始"欢迎页（没有打开的标签）
      var txt = document.body ? document.body.innerText : '';
      if (txt.indexOf('开始') < 0) return false;
      var hasTabs = document.querySelectorAll('[role="tab"],[class*="tabBar"],[class*="tab-bar"]').length > 0;
      return !hasTabs;
    }
    function tick() {
      if (Date.now() - lastUser < 60000) return;
      var b = findCollapseBtn();
      if (!b) return;
      if (!isEmptyStartPanel()) return;
      try { b.click(); } catch (e) {}
    }
    [1500, 3000, 5000, 8000].forEach(function (ms) { setTimeout(tick, ms); });
    setInterval(tick, 4000);
  } catch (e) {}
})();




/* TAICORE_RENAME_REMOTE：把 Remote 改名为「连接手机」 */
(function () {
  try {
    function fix() {
      document.querySelectorAll('.dshRemoteModeButton, .dshRemoteSidebarEntry button').forEach(function (b) {
        b.setAttribute('title', '连接手机');
        b.setAttribute('aria-label', '连接手机');
        b.querySelectorAll('span').forEach(function (s) {
          if ((s.textContent || '').trim() === 'Remote') s.textContent = '连接手机';
        });
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
    setInterval(fix, 1500);
  } catch (e) {}
})();
/* TAICORE_NAV：隐藏第三方远程/工具箱/FAB，新增手机访问，账户位显示昵称 */
(function () {
  try {
    if (window.__tcNav) return;
    window.__tcNav = true;

    var st = document.getElementById('tc-nav-style');
    if (!st) {
      st = document.createElement('style');
      st.id = 'tc-nav-style';
      st.textContent = [
        '.dshRemoteSidebarEntry{display:none !important}',
      ].join('\n');
      (document.head || document.documentElement).appendChild(st);
    }

    function hideNoise() {
      document.querySelectorAll('button').forEach(function (b) {
        var t = (b.textContent || '').trim();
        var a = b.getAttribute('aria-label') || '';
        // 隐藏"工具箱"入口与右下角 FAB（与 AI 工作台重复）
        if (b.id === 'wedao-wb-nav' || b.id === 'tc-mobile-nav') return;
        if (t === '工具箱' || a === '打开工具箱面板' || a === '工具箱面板') {
          var row = b.closest('button') || b;
          if (!row.dataset.tcHidden) { row.dataset.tcHidden = '1'; row.style.display = 'none'; }
        }
      });
      // FAB
      document.querySelectorAll('[class*="fab"],[class*="FAB"]').forEach(function (el) {
        if (!el.dataset.tcHidden) { el.dataset.tcHidden = '1'; el.style.display = 'none'; }
      });
    }

    function openMobile() {
      var old = document.getElementById('tc-mobile-panel');
      if (old) { old.remove(); return; }
      var box = document.createElement('div');
      box.id = 'tc-mobile-panel';
      box.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:560px;max-width:92vw;height:640px;max-height:88vh;background:#0b1220;border:1px solid #1c2740;border-radius:14px;overflow:hidden;z-index:2147483600;box-shadow:0 24px 80px rgba(0,0,0,.6);display:flex;flex-direction:column';
      box.innerHTML = '<div style="height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:#0f1523;border-bottom:1px solid #1c2740;color:#dff6ff;font:700 13px \'Microsoft YaHei\',sans-serif">手机访问（同一 WiFi）<button id="tc-mobile-x" style="background:#ef4444;color:#fff;border:0;border-radius:8px;padding:5px 12px;cursor:pointer;font-size:12px">关闭</button></div>';
      var f = document.createElement('iframe');
      f.src = 'http://127.0.0.1:8800/mobile';
      f.style.cssText = 'flex:1;border:0;background:#fff';
      box.appendChild(f);
      var group = document.getElementById('tc-nav-group');
      var side = document.querySelector('.pI_x6G_sidebarCol');
      if (group && group.parentElement) group.parentElement.insertBefore(box, group.nextSibling);
      else if (side) side.appendChild(box);
      else document.body.appendChild(box);
      document.getElementById('tc-mobile-x').onclick = function () { box.remove(); };

      var head = box.firstChild;
      var wan = document.createElement('button');
      wan.id = 'tc-mobile-wan';
      wan.textContent = '外网访问';
      wan.style.cssText = 'background:#2563eb;color:#fff;border:0;border-radius:8px;padding:5px 12px;cursor:pointer;font-size:12px;margin-right:8px';
      head.insertBefore(wan, document.getElementById('tc-mobile-x'));

      function showWan(url) {
        var ov = document.createElement('div');
        ov.id = 'tc-wan-panel';
        ov.style.cssText = 'position:absolute;left:0;right:0;top:44px;bottom:0;background:#0b1220;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px';
        ov.innerHTML = '<div style="color:#8ff0ff;font:700 14px Microsoft YaHei">外网访问地址（手机流量也能开）</div>' +
          '<img src="http://127.0.0.1:8800/qr.png?u=' + encodeURIComponent(url) + '" style="width:220px;height:220px;background:#fff;border-radius:10px" />' +
          '<div style="color:#dff6ff;font:600 13px Microsoft YaHei;word-break:break-all;text-align:center">' + url + '</div>' +
          '<div style="display:flex;gap:8px;margin-top:6px">' +
          '<button id="tc-wan-copy" style="background:#1c2740;color:#cfe0ff;border:1px solid #2a3f60;border-radius:8px;padding:8px 14px;cursor:pointer;font:12px Microsoft YaHei">复制链接</button>' +
          '<button id="tc-wan-back" style="background:#1c2740;color:#cfe0ff;border:1px solid #2a3f60;border-radius:8px;padding:8px 14px;cursor:pointer;font:12px Microsoft YaHei">返回</button>' +
          '</div>';
        box.appendChild(ov);
        document.getElementById('tc-wan-copy').onclick = function () {
          try { navigator.clipboard.writeText(url); if (window.tcToast) window.tcToast('已复制外网地址'); } catch (e) {}
        };
        document.getElementById('tc-wan-back').onclick = function () { ov.remove(); };
      }

      wan.style.display = 'none'; // tc-wan-hide：外网功能稳定前先隐藏
      wan.onclick = function () {
        wan.textContent = '启动中…';
        fetch('http://127.0.0.1:8799/mobile/tunnel/start', { method: 'POST' })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (j && j.ok && j.url) { wan.textContent = '外网已开'; showWan(j.url); }
            else { wan.textContent = '外网失败'; }
          })
          .catch(function () { wan.textContent = '外网失败'; });
      };
    }

    try { window.__tcOpenMobile = openMobile; } catch (e) {}
    function addMobileNav() {
      if (document.getElementById('tc-mobile-nav')) return;
      var wb = document.getElementById('wedao-wb-nav');
      if (!wb || !wb.parentElement) return;
      var clone = wb.cloneNode(true);
      clone.id = 'tc-mobile-nav';
      clone.dataset.tcHidden = '';
      clone.style.display = '';
      var label = clone.querySelector('span');
      if (label) label.textContent = '手机访问';
      var svg = clone.querySelector('svg');
      if (svg) svg.replaceWith(document.createTextNode('📱'));
      clone.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openMobile(); }, true);
      wb.parentElement.insertBefore(clone, wb.nextSibling);
    }

    function setAccountLabel() {
      var btn = document.querySelector('.bt-connect.bt-connect-foot');
      if (!btn || btn.dataset.tcName) return;
      btn.dataset.tcName = '1';
      fetch('http://127.0.0.1:8800/api/auth/me', { headers: {} })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var sp = btn.querySelector('span');
          var name = j && j.ok && j.user && (j.user.nickname || j.user.phone) ? (j.user.nickname || j.user.phone) : '未登录';
          if (sp) sp.textContent = name;
        })
        .catch(function () {});
      btn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        window.open('http://127.0.0.1:8800/', '_blank');
      }, true);
    }

    function tick() { hideNoise(); addMobileNav(); setAccountLabel(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
    [1000, 2500, 4000, 6000, 9000].forEach(function (ms) { setTimeout(tick, ms); });
    setInterval(tick, 3000);
  } catch (e) {}
})();

/* TAICORE_ACCOUNT_LABEL：左下按钮显示用户昵称（点击打开登录） */
(function () {
  try {
    if (window.__tcAccountLabel) return;
    window.__tcAccountLabel = true;

    function setText(btn, text) {
      for (var i = 0; i < btn.childNodes.length; i++) {
        var n = btn.childNodes[i];
        if (n.nodeType === 3) { n.nodeValue = text; return; }
      }
      btn.appendChild(document.createTextNode(text));
    }

    function tick() {
      var btn = document.querySelector('.bt-connect.bt-connect-foot');
      if (!btn) return;
      if (!btn.dataset.tcLabel) {
        btn.dataset.tcLabel = '1';
        setText(btn, '未登录');
        var token = '';
        try { token = localStorage.getItem('wedao_token') || ''; } catch (e) {}
        fetch('http://127.0.0.1:8800/api/auth/me', { headers: token ? { Authorization: 'Bearer ' + token } : {} })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            var u = j && j.ok && (j.user || j.data);
            var name = u && (u.nickname || u.phone) ? (u.nickname || u.phone) : '点击登录';
            setText(btn, name);
          })
          .catch(function () { setText(btn, '点击登录'); });
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          fetch('http://127.0.0.1:8799/open-url?url=' + encodeURIComponent('http://127.0.0.1:8800/'));
        }, true);
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
    setInterval(tick, 2000);
  } catch (e) {}
})();

/* TAICORE_HIDE_TOOLBOX：隐藏重复的「工具箱」入口 */
(function () {
  try {
    function hide() {
      if (document.getElementById('tc-hide-toolbox')) return;
      var st = document.createElement('style');
      st.id = 'tc-hide-toolbox';
      st.textContent = '.dsh-mcp-footer-action.wedao-dev-hidden{display:none !important}';
      (document.head || document.documentElement).appendChild(st);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hide); else hide();
    setInterval(hide, 1500);
  } catch (e) {}
})();
/* TAICORE_FALLBACK_WB_NAV：若找不到"工具箱"锚点，自己创建「AI 工作台」入口 */
(function () {
  try {
    if (window.__tcFallbackWb) return;
    window.__tcFallbackWb = true;

    function create() {
      if (document.getElementById('wedao-wb-nav')) return;
      if (!window.__wedaoOpenPanel) return;
      var footer = document.querySelector('.hHd-Xa_footerActions') || document.querySelector('.hHd-Xa_footArea');
      if (!footer) return;
      var b = document.createElement('button');
      b.id = 'wedao-wb-nav';
      b.type = 'button';
      b.className = 'dsh-mcp-footer-action';
      b.title = 'AI 工作台';
      b.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;margin:2px 0;border:0;background:transparent;color:#dff6ff;font:600 13px "Microsoft YaHei",sans-serif;cursor:pointer;border-radius:8px';
      b.innerHTML = '<span style="font-size:15px">▦</span><span>AI 工作台</span>';
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        try { window.__wedaoOpenPanel(); } catch (err) {}
      }, true);
      footer.insertBefore(b, footer.firstChild);
    }

    function tick() { create(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
    [1200, 2500, 4000, 6000, 9000].forEach(function (ms) { setTimeout(tick, ms); });
    setInterval(tick, 2500);
  } catch (e) {}
})();


/* TAICORE_TASKS_B：通用任务卡片 + 行业包 + 面板内编辑发送 */
(function () {
  try {
    if (window.__tcTasksB) return;
    window.__tcTasksB = true;

    var CARDS = [
      { id: 'copy', name: '写文案', icon: '✍️', prompt: '帮我写 3 版中文文案。\n平台：{平台}\n产品/服务：{产品}\n卖点：{卖点}\n要求：口语化、不夸张、可以直接发。' },
      { id: 'img', name: '做图', icon: '🖼️', prompt: '我要做一张图。\n用途：{主图/海报/详情页}\n产品/服务：{产品}\n风格：{简洁/高级/促销}\n文字放这些：{标题和卖点}' },
      { id: 'reply', name: '回消息', icon: '💬', prompt: '帮我回这条客户消息：\n"{对方原话}"\n我的身份：{身份}\n希望结果：{成交/安抚/解释}\n给我 3 条回复。' },
      { id: 'plan', name: '做方案', icon: '📅', prompt: '帮我做一个可执行方案。\n场合：{开业/节日/活动/月度}\n目标：{拉新/复购/清库存}\n预算：{金额或"低成本"}' },
      { id: 'table', name: '做表格', icon: '📊', prompt: '帮我做一张表：{报价单/排班表/库存表/收支表}\n需要的列：{列名}\n数据特点：{行数/周期}' },
      { id: 'text', name: '处理文字', icon: '📝', prompt: '帮我处理这段文字：\n"""\n{把原文粘贴在这里}\n"""\n要做的处理：{总结/改写/翻译/润色}' },
    ];

    var MORE = [
      { name: '视频脚本', prompt: '帮我写一个 30 秒短视频脚本：产品={产品}，卖点={卖点}，给我分镜+口播+字幕。' },
      { name: '口播稿', prompt: '写一段 60 秒口播稿：主题={主题}，人设={人设}。' },
      { name: '标题优化', prompt: '给这个标题出 10 个更吸引人的版本：{原标题}。' },
      { name: '差评回复', prompt: '客户给了差评："{差评内容}"，帮我写一条诚恳的回复，含补救方案。' },
      { name: '客户跟进', prompt: '帮我写一条跟进消息：客户情况={情况}，上次沟通={内容}，目标={目标}。' },
      { name: '周报', prompt: '帮我写本周周报：主要工作={做的事}，数据={结果}，下周计划={计划}。' },
      { name: '简历优化', prompt: '帮我优化这段简历经历：{原文}，要突出结果和数据。' },
      { name: 'PPT 大纲', prompt: '帮我做一个 PPT 大纲：主题={主题}，听众={谁}，页数={N}。' },
    ];

    var PACKS = {
      hotel: { name: '民宿酒店', items: [
        ['房型文案', '帮我写一段房型介绍文案：名称={房型名称}，价格={价格}，可住={N}人，特点={特点}，发布平台={小红书/朋友圈}。'],
        ['询价回复', '客户问："{客户问题}"。我的房态={有房/满房}，价格={价格}，押金={押金}，退改={规则}。帮我回一条。'],
        ['差评回复', '客户给了差评："{内容}"，帮我写诚恳回复+补偿方案。'],
        ['节日方案', '帮我做{节日}促销方案：房源={房源}，目标={目标}，预算={预算}。'],
        ['入住须知', '帮我写入住须知：房型={房型}，设施={设施}，注意事项={事项}。'],
        ['周边攻略', '帮我写周边吃住玩攻略：位置={位置}，半径={公里}，适合人群={人群}。'],
      ] },
      food: { name: '餐饮', items: [
        ['菜品文案', '帮我写菜品文案：菜名={菜名}，口味={口味}，食材={食材}，价格={价格}。'],
        ['团购套餐', '帮我设计团购套餐：人均={人均}，招牌={招牌菜}，目标={引流/利润}。'],
        ['差评回复', '客户差评："{内容}"，帮我写回复+补救。'],
        ['活动方案', '帮我做{节日}活动：门店={门店}，目标={目标}，预算={预算}。'],
        ['外卖简介', '帮我写外卖店铺简介：品类={品类}，特色={特色}，客单价={价格}。'],
        ['储值话术', '帮我写会员储值话术：档位={档位}，赠送={赠送}，有效期={期限}。'],
      ] },
      retail: { name: '零售门店', items: [
        ['卖点提炼', '帮我提炼商品卖点：商品={商品}，价格={价格}，目标客户={客户}。'],
        ['海报文案', '帮我写促销海报文案：活动={活动}，力度={折扣}，时间={时间}。'],
        ['会员日', '帮我做会员日活动方案：门店={门店}，会员数={数量}，预算={预算}。'],
        ['清库存', '帮我写清库存话术：商品={商品}，库存={数量}，成本={成本}。'],
        ['销售话术', '帮我写店员销售话术：商品={商品}，常见异议={异议}。'],
      ] },
      beauty: { name: '美业', items: [
        ['项目介绍', '帮我写项目介绍：项目={项目}，效果={效果}，价格={价格}，时长={时长}。'],
        ['预约提醒', '帮我写预约提醒消息：客户={客户}，时间={时间}，项目={项目}。'],
        ['会员卡', '帮我写会员卡推销话术：卡种={卡种}，权益={权益}，价格={价格}。'],
        ['客诉处理', '客户投诉："{内容}"，帮我写安抚+解决方案。'],
        ['活动方案', '帮我做{节日}活动：门店={门店}，项目={项目}，目标={目标}。'],
        ['案例文案', '帮我写案例文案：项目={项目}，客户情况={情况}，效果={效果}。'],
      ] },
      edu: { name: '教培', items: [
        ['课程介绍', '帮我写课程介绍：课程={课程}，适合={人群}，课时={课时}，价格={价格}。'],
        ['家长咨询', '家长问："{问题}"，帮我回一条专业又亲切的答复。'],
        ['试听邀约', '帮我写试听课邀约话术：课程={课程}，时间={时间}，亮点={亮点}。'],
        ['续费提醒', '帮我写续费提醒：学员={情况}，剩余课时={数量}，优惠={优惠}。'],
        ['招生方案', '帮我做{季节}招生方案：科目={科目}，目标人数={人数}，预算={预算}。'],
        ['成果展示', '帮我写学员成果展示文案：学员={情况}，进步={进步}，周期={周期}。'],
      ] },
      deco: { name: '装修', items: [
        ['案例文案', '帮我写装修案例：面积={面积}，户型={户型}，风格={风格}，预算={预算}。'],
        ['报价说明', '帮我写报价说明：项目={项目}，总价={总价}，包含={包含}，不含={不含}。'],
        ['疑虑回答', '客户担心："{疑虑}"（增项/工期/环保），帮我专业回答。'],
        ['活动方案', '帮我做装修活动方案：目标={目标}，优惠={优惠}，时间={时间}。'],
        ['进度播报', '帮我写工地进度播报：阶段={阶段}，已完成={完成}，下一步={下一步}。'],
      ] },
      logistics: { name: '物流货运', items: [
        ['线路报价', '帮我写线路报价说明：起点={起点}，终点={终点}，时效={时效}，价格={价格}。'],
        ['时效承诺', '帮我写时效承诺话术：线路={线路}，正常时效={时效}，异常处理={处理}。'],
        ['异常件', '客户货物异常："{情况}"，帮我写处理回复。'],
        ['询价回复', '客户询价："{问题}"，帮我回一条清晰报价。'],
        ['月结维护', '帮我写月结客户维护话术：客户={客户}，用量={用量}，账期={账期}。'],
      ] },
      media: { name: '自媒体/个人', items: [
        ['选题清单', '给我 20 个{领域}选题，要具体、有钩子、适合短视频。'],
        ['口播稿', '写 60 秒口播稿：主题={主题}，开头抓人，结尾引导关注。'],
        ['标题优化', '给这个标题出 10 个更有点击欲的版本：{原标题}。'],
        ['封面文案', '帮我写封面文案：主题={主题}，风格={风格}，字数≤10。'],
        ['互动话术', '帮我写评论区互动话术：视频主题={主题}，要引导评论。'],
        ['涨粉计划', '帮我做 30 天涨粉计划：领域={领域}，当前粉丝={数量}，每天可投入={时间}。'],
      ] },
    };

    function getPack() { try { return localStorage.getItem('wedao_pack') || ''; } catch (e) { return ''; } }
    function setPack(id) { try { localStorage.setItem('wedao_pack', id); } catch (e) {} renderCards(); }

    function fillComposer(text) {
      var ce = document.querySelector('[data-composer-card] [contenteditable="true"]') || document.querySelector('[data-composer-card] [role="textbox"]');
      if (ce) {
        try { ce.innerHTML = ''; } catch (e) {}
        ce.focus();
        try {
          var sel = window.getSelection();
          var range = document.createRange();
          range.selectNodeContents(ce);
          sel.removeAllRanges();
          sel.addRange(range);
          document.execCommand('insertText', false, text);
        } catch (e) {}
        if (!(ce.innerText || '').trim()) {
          ce.innerHTML = '';
          var p = document.createElement('p');
          p.textContent = text;
          ce.appendChild(p);
          ce.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true, inputType: 'insertText', data: text }));
        }
        return true;
      }
      var ta = document.querySelector('[data-composer-card] textarea') || document.querySelector('textarea');
      if (!ta) return false;
      var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, text);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
      return true;
    }
    function sendNow() {
      if (window.__tcSending) return;
      window.__tcSending = true;
      setTimeout(function(){ window.__tcSending = false; }, 3000);
      var n = 0;
      (function trySend() {
        var b = document.querySelector('button[aria-label="发送消息"]') || document.querySelector('button.uV2eYG_primary');
        if (b && !b.disabled) { b.click(); return; }
        if (n++ < 12) { setTimeout(trySend, 150); return; }
        var ta = document.querySelector('[data-composer-card] textarea') || document.querySelector('textarea');
        if (ta) ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true, cancelable: true }));
      })();
    }
    function closePanel() { var p = document.getElementById('wedao-wb'); if (p) p.remove(); }

    function showEditor(title, prompt) {
      var host = document.getElementById('tc-tasks-body');
      if (!host) return;
      host.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.style.cssText = 'max-width:760px';
      var h = document.createElement('div');
      h.textContent = title;
      h.style.cssText = 'color:#dff6ff;font:700 18px "Microsoft YaHei",sans-serif;margin-bottom:6px';
      var tip = document.createElement('div');
      tip.textContent = '把大括号里的内容换成你的实际情况，然后点「发送」';
      tip.style.cssText = 'color:#8fa8c8;font:12px "Microsoft YaHei";margin-bottom:10px';
      var ta = document.createElement('textarea');
      ta.value = prompt;
      ta.style.cssText = 'width:100%;height:260px;background:#0f1523;color:#dff6ff;border:1px solid #1f3350;border-radius:12px;padding:14px;font:14px/1.7 "Microsoft YaHei",sans-serif;resize:vertical';
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:10px;margin-top:12px';
      var send = document.createElement('button');
      send.textContent = '发送';
      send.style.cssText = 'background:#2563eb;color:#fff;border:0;border-radius:10px;padding:10px 22px;cursor:pointer;font:600 14px "Microsoft YaHei"';
      send.onclick = function () {
        if (!fillComposer(ta.value)) { if (window.tcToast) window.tcToast('没找到输入框，请先打开一个会话'); return; }
        var text = ta.value;
        setTimeout(function () { sendNow(); }, 200);
        miniChat2(text);
      };
      var back = document.createElement('button');
      back.textContent = '返回';
      back.style.cssText = 'background:#1c2740;color:#cfe0ff;border:1px solid #2a3f60;border-radius:10px;padding:10px 22px;cursor:pointer;font:600 14px "Microsoft YaHei"';
      back.onclick = function () { renderCards(); };
      row.appendChild(send); row.appendChild(back);
      wrap.appendChild(h); wrap.appendChild(tip); wrap.appendChild(ta); wrap.appendChild(row);
      host.appendChild(wrap);
      ta.focus();
    }


    function miniChat(userText) {
      var host = document.getElementById('tc-tasks-body');
      if (!host) return;
      host.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.style.cssText = 'max-width:820px;display:flex;flex-direction:column;gap:12px';

      var head = document.createElement('div');
      head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:4px';
      var title = document.createElement('div');
      title.textContent = '对话中';
      title.style.cssText = 'color:#dff6ff;font:700 16px "Microsoft YaHei"';
      var back = document.createElement('button');
      back.textContent = '返回模板';
      back.style.cssText = 'background:#1c2740;color:#cfe0ff;border:1px solid #2a3f60;border-radius:8px;padding:6px 12px;cursor:pointer;font:12px "Microsoft YaHei"';
      back.onclick = function () { renderCards(); };
      head.appendChild(title); head.appendChild(back);

      var mine = document.createElement('div');
      mine.style.cssText = 'align-self:flex-end;max-width:80%;background:#16324f;color:#dff6ff;border-radius:12px;padding:12px 14px;font:14px/1.7 "Microsoft YaHei";white-space:pre-wrap';
      mine.textContent = userText;

      var ans = document.createElement('div');
      ans.style.cssText = 'align-self:flex-start;max-width:88%;background:#0f1523;border:1px solid #1f3350;color:#dff6ff;border-radius:12px;padding:14px;font:14px/1.8 "Microsoft YaHei";white-space:pre-wrap;min-height:60px';
      ans.textContent = '正在思考…';

      wrap.appendChild(head); wrap.appendChild(mine); wrap.appendChild(ans);
      host.appendChild(wrap);

      var last = '';
      var ticks = 0;
      var timer = setInterval(function () {
        ticks++;
        var md = [...document.querySelectorAll('[class*="_markdown_"], [class*="markdown"]')].filter(function (e) {
          if (e.closest('[class*="think"]') || e.closest('[class*="Think"]')) return false;
          var t = (e.textContent || '').trim();
          return t.length > 10 && !/^\d{1,2}:\d{2}$/.test(t);
        });
        var cand = md.length ? (md[md.length - 1].innerText || md[md.length - 1].textContent || '').trim() : '';
        if (!cand) {
          var flow = [...document.querySelectorAll('[data-chat-flow-key]')].filter(function (k) {
            var key = k.getAttribute('data-chat-flow-key') || '';
            return /assistant/.test(key) && !/reasoning/.test(key);
          });
          if (flow.length) cand = (flow[flow.length - 1].innerText || '').trim().replace(/^\d{1,2}:\d{2}\s*/, '');
        }
        if (cand && cand !== last) {
          last = cand;
          ans.textContent = cand;
          host.scrollTop = host.scrollHeight;
        }
        if (ticks > 240) clearInterval(timer);
      }, 600);

      wrap.addEventListener('DOMNodeRemoved', function () { clearInterval(timer); });
    }


    function miniChat2(firstText) {
      var host = document.getElementById('tc-tasks-body');
      if (!host) return;
      host.innerHTML = '';
      host.style.display = 'flex';
      host.style.flexDirection = 'column';
      host.style.padding = '0';

      var wrap = document.createElement('div');
      wrap.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0';

      var head = document.createElement('div');
      head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:12px 18px;border-bottom:1px solid #1c2740';
      var title = document.createElement('div');
      title.textContent = '对话中';
      title.style.cssText = 'color:#dff6ff;font:700 16px "Microsoft YaHei"';
      var back = document.createElement('button');
      back.textContent = '返回模板';
      back.style.cssText = 'background:#1c2740;color:#cfe0ff;border:1px solid #2a3f60;border-radius:8px;padding:6px 12px;cursor:pointer;font:12px "Microsoft YaHei"';
      back.onclick = function () { host.style.display = ''; host.style.padding = '18px'; renderCards(); };
      head.appendChild(title); head.appendChild(back);

      var list = document.createElement('div');
      list.style.cssText = 'flex:1;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:12px';

      var bar = document.createElement('div');
      bar.style.cssText = 'border-top:1px solid #1c2740;padding:12px;display:flex;gap:10px;align-items:flex-end;background:#0b1220';
      var input = document.createElement('textarea');
      input.rows = 2;
      input.placeholder = '继续问，或补充你的情况…（Enter 发送，Shift+Enter 换行）';
      input.style.cssText = 'flex:1;resize:none;background:#0f1523;color:#dff6ff;border:1px solid #1f3350;border-radius:10px;padding:10px 12px;font:14px/1.6 "Microsoft YaHei"';
      var sendBtn = document.createElement('button');
      sendBtn.textContent = '发送';
      sendBtn.style.cssText = 'background:#2563eb;color:#fff;border:0;border-radius:10px;padding:10px 18px;cursor:pointer;font:600 14px "Microsoft YaHei"';
      bar.appendChild(input); bar.appendChild(sendBtn);

      wrap.appendChild(head); wrap.appendChild(list); wrap.appendChild(bar);
      host.appendChild(wrap);

      var userBubbles = [];

      function bubble(text, mine) {
        var d = document.createElement('div');
        d.style.cssText = mine
          ? 'align-self:flex-end;max-width:80%;background:#16324f;color:#dff6ff;border-radius:12px;padding:12px 14px;font:14px/1.7 "Microsoft YaHei";white-space:pre-wrap'
          : 'align-self:flex-start;max-width:88%;background:#0f1523;border:1px solid #1f3350;color:#dff6ff;border-radius:12px;padding:14px;font:14px/1.8 "Microsoft YaHei";white-space:pre-wrap';
        d.textContent = text;
        list.appendChild(d);
        list.scrollTop = list.scrollHeight;
        return d;
      }

      function latestAnswer() {
        var items = [...document.querySelectorAll('[class*="flowItem"]')].filter(function (k) {
          var key = (k.getAttribute('data-chat-flow-key') || '') + ' ' + String(k.className);
          return /assistant|Step/i.test(key) && !/reasoning|think/i.test(key);
        });
        for (var i = items.length - 1; i >= 0; i--) {
          var box = items[i];
          var parts = [...box.querySelectorAll('[class*="_markdown_"], [class*="markdown"]')].filter(function (e) {
            if (e.closest('[class*="think"]') || e.closest('[class*="Think"]')) return false;
            var t = (e.textContent || '').trim();
            return t.length > 0 && !/^\d{1,2}:\d{2}$/.test(t);
          });
          if (parts.length) {
            var text = parts.map(function (e) { return (e.innerText || e.textContent || '').trim(); }).filter(Boolean).join('\n\n');
            if (text.length > 5) return text;
          }
          var whole = (box.innerText || '').trim().replace(/^\d{1,2}:\d{2}\s*/, '');
          if (whole.length > 5) return whole;
        }
        var md = [...document.querySelectorAll('[class*="_markdown_"]')].filter(function (e) {
          if (e.closest('[class*="think"]')) return false;
          return ((e.textContent || '').trim().length > 0);
        });
        return md.slice(-8).map(function (e) { return (e.innerText || '').trim(); }).join('\n\n');
      }

      var timer = null;
      function watch(placeholder) {
        var last = '';
        var ticks = 0;
        if (timer) clearInterval(timer);
        timer = setInterval(function () {
          ticks++;
          var cand = latestAnswer();
          if (cand && cand !== last) { last = cand; placeholder.textContent = cand; list.scrollTop = list.scrollHeight; }
          if (ticks > 600) clearInterval(timer);
        }, 600);
      }

      function send(text) {
        var t = (text || '').trim();
        if (!t) return;
        userBubbles.push(t);
        bubble(t, true);
        var ans = bubble('正在思考…', false);
        if (!fillComposer(t)) { ans.textContent = '没找到主输入框，请先打开一个会话'; return; }
        setTimeout(function () { sendNow(); }, 200);
        watch(ans);
      }

      sendBtn.onclick = function () { var v = input.value; input.value = ''; send(v); };
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendBtn.click(); }
      });

      send(firstText);
      input.focus();
    }

    function cardButton(name, icon, prompt) {
      var b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'flex:1 1 30%;min-width:150px;text-align:left;background:#111c30;border:1px solid #1f3350;border-radius:12px;padding:14px;color:#dff6ff;cursor:pointer;font:600 14px "Microsoft YaHei",sans-serif';
      b.innerHTML = '<div style="font-size:20px;margin-bottom:6px">' + icon + '</div><div>' + name + '</div>';
      b.onclick = function () { showEditor(name, prompt); };
      return b;
    }

    function renderCards() {
      var host = document.getElementById('tc-tasks-body');
      if (!host) return;
      host.innerHTML = '';
      var packId = getPack();
      var pack = PACKS[packId];

      var bar = document.createElement('div');
      bar.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:14px;color:#9fb6d6;font:12px "Microsoft YaHei"';
      bar.innerHTML = '<span>行业包：</span>';
      var sel = document.createElement('select');
      sel.style.cssText = 'background:#0f1523;color:#dff6ff;border:1px solid #1f3350;border-radius:8px;padding:6px 10px';
      var opt0 = document.createElement('option'); opt0.value = ''; opt0.textContent = '通用（不选行业）'; sel.appendChild(opt0);
      Object.keys(PACKS).forEach(function (k) {
        var o = document.createElement('option'); o.value = k; o.textContent = PACKS[k].name; sel.appendChild(o);
      });
      sel.value = packId;
      sel.onchange = function () { setPack(sel.value); };
      bar.appendChild(sel);
      host.appendChild(bar);

      var grid = document.createElement('div');
      grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px';
      var cards = pack ? pack.items.map(function (it) { return { name: it[0], icon: '⭐', prompt: it[1] }; }) : CARDS.slice(0);
      cards.forEach(function (c) { grid.appendChild(cardButton(c.name, c.icon || '⭐', c.prompt)); });
      host.appendChild(grid);

      var mt = document.createElement('div');
      mt.style.cssText = 'margin:18px 0 8px;color:#9fb6d6;font:12px "Microsoft YaHei"';
      mt.textContent = '更多';
      host.appendChild(mt);
      var more = document.createElement('div');
      more.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
      MORE.forEach(function (m) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = m.name;
        b.style.cssText = 'background:#0f1523;border:1px solid #1f3350;border-radius:999px;padding:8px 14px;color:#cfe0ff;cursor:pointer;font:12px "Microsoft YaHei"';
        b.onclick = function () { showEditor(m.name, m.prompt); };
        more.appendChild(b);
      });
      host.appendChild(more);
    }

    function ensureNav() {
      var box = document.getElementById('wedao-wb');
      if (!box) return;
      var side = box.children[1] && box.children[1].children[0];
      if (!side) return;
      if (document.getElementById('tc-tasks-nav')) return;
      var b = document.createElement('button');
      b.id = 'tc-tasks-nav';
      b.type = 'button';
      b.textContent = '任务模板';
      b.style.cssText = 'text-align:left;background:transparent;border:0;color:#dff6ff;padding:10px 14px;cursor:pointer;font:600 13px "Microsoft YaHei",sans-serif;border-left:3px solid transparent';
      b.onclick = function () { showTasks(); };
      side.insertBefore(b, side.firstChild);
    }

    function showTasks() {
      var box = document.getElementById('wedao-wb');
      if (!box) return;
      var body = box.children[1];
      if (!body) return;
      var old = document.getElementById('tc-tasks-body');
      if (old) { renderCards(); return; }
      var wrap = document.createElement('div');
      wrap.id = 'tc-tasks-body';
      wrap.style.cssText = 'flex:1;overflow:auto;padding:18px;background:#0b1220';
      body.appendChild(wrap);
      var fr = document.getElementById('wedao-wb-frame');
      if (fr) fr.style.display = 'none';
      var ovl = document.getElementById('wedao-wb-loading');
      if (ovl) ovl.style.display = 'none';
      renderCards();
    }

    function tick() { ensureNav(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
    [1500, 3000, 5000].forEach(function (ms) { setTimeout(tick, ms); });
    setInterval(tick, 3000);
  } catch (e) {}
})();


/* TAICORE_WB_NAV_DELEGATE：用事件委托保证「AI 工作台」按钮始终可点 */
(function () {
  try {
    if (window.__tcWbDelegate) return;
    window.__tcWbDelegate = true;
    function open(e) {
      var t = e.target;
      var nav = t && t.closest && t.closest('#wedao-wb-nav');
      if (!nav) return;
      e.preventDefault();
      e.stopPropagation();
      try { if (window.__wedaoOpenPanel) window.__wedaoOpenPanel(); } catch (err) {}
    }
    document.addEventListener('pointerdown', open, true);
    document.addEventListener('click', open, true);
  } catch (e) {}
})();

/* TAICORE_TOAST：操作反馈 */
(function () {
  try {
    window.tcToast = function (msg) {
      var old = document.getElementById('tc-toast');
      if (old) old.remove();
      var d = document.createElement('div');
      d.id = 'tc-toast';
      d.textContent = msg;
      d.style.cssText = 'position:fixed;left:50%;bottom:120px;transform:translateX(-50%);background:#16324f;color:#dff6ff;padding:12px 20px;border-radius:10px;font:600 13px "Microsoft YaHei",sans-serif;z-index:2147483700;box-shadow:0 8px 30px rgba(0,0,0,.45);opacity:0;transition:opacity .2s';
      document.body.appendChild(d);
      requestAnimationFrame(function () { d.style.opacity = '1'; });
      setTimeout(function () { d.style.opacity = '0'; setTimeout(function () { d.remove(); }, 300); }, 2200);
    };
  } catch (e) {}
})();
/* TAICORE_NAV_FIX3：保证 AI 工作台入口可见，并隐藏重复入口 */
(function () {
  try {
    var st = document.getElementById('tc-navfix-style');
    if (!st) {
      st = document.createElement('style');
      st.id = 'tc-navfix-style';
      st.textContent = [
        '.dshRemoteSidebarEntry{display:none !important}',
        '.dsh-mcp-footer-action.wedao-dev-hidden{display:none !important}'
      ].join('\n');
      (document.head || document.documentElement).appendChild(st);
    }
    function fix() {
      var nav = document.getElementById('wedao-wb-nav');
      if (nav) {
        nav.style.display = '';
        var txt = (nav.textContent || '').trim();
        if (txt.indexOf('AI 工作台') < 0) {
          var span = nav.querySelector('span');
          if (span) span.textContent = 'AI 工作台';
          else nav.appendChild(document.createTextNode('AI 工作台'));
        }
      }
      document.querySelectorAll('button').forEach(function (b) {
        if (b.id === 'wedao-wb-nav' || b.id === 'tc-mobile-nav') return;
        if ((b.textContent || '').trim() === '工具箱') b.style.display = 'none';
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
    setInterval(fix, 1500);
  } catch (e) {}
})();
/* TAICORE_SELFCHECK：启动自检 + 自动补齐关键入口 */
(function () {
  try {
    if (window.__tcSelfCheck) return;
    window.__tcSelfCheck = true;

    var LOG_URL = 'http://127.0.0.1:8799/log';
    var last = {};

    function logOnce(key, msg) {
      if (last[key] === msg) return;
      last[key] = msg;
      try {
        fetch(LOG_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tag: 'selfcheck', msg: msg })
        }).catch(function () {});
      } catch (e) {}
    }

    function makeBtn(id, label, onClick) {
      var b = document.createElement('button');
      b.id = id;
      b.type = 'button';
      b.className = 'dsh-mcp-footer-action';
      b.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;margin:2px 0;border:0;background:transparent;color:#dff6ff;font:600 13px "Microsoft YaHei",sans-serif;cursor:pointer;border-radius:8px';
      b.innerHTML = '<span style="font-size:15px">' + (id === 'wedao-wb-nav' ? '▦' : '📱') + '</span><span>' + label + '</span>';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); try { onClick(); } catch (err) {} }, true);
      return b;
    }

    function footer() {
      return document.querySelector('.hHd-Xa_footerActions') || document.querySelector('.hHd-Xa_footArea');
    }

    function repair() {
      var f = footer();
      if (!f) return;

      if (!document.getElementById('wedao-wb-nav') && window.__wedaoOpenPanel) {
        f.insertBefore(makeBtn('wedao-wb-nav', 'AI 工作台', function () { window.__wedaoOpenPanel(); }), f.firstChild);
        logOnce('wb', '已补齐：AI 工作台');
      }

      if (!document.getElementById('tc-mobile-nav') && window.__tcOpenMobile) {
        var wb = document.getElementById('wedao-wb-nav');
        var btn = makeBtn('tc-mobile-nav', '手机访问', function () { window.__tcOpenMobile(); });
        if (wb && wb.parentElement) wb.parentElement.insertBefore(btn, wb.nextSibling);
        else f.insertBefore(btn, f.firstChild);
        logOnce('mobile', '已补齐：手机访问');
      }

      // 重复入口
      document.querySelectorAll('button').forEach(function (b) {
        if (b.id === 'wedao-wb-nav' || b.id === 'tc-mobile-nav') return;
        if ((b.textContent || '').trim() === '工具箱') b.style.display = 'none';
      });

      // 状态上报（仅变化时）
      logOnce('state', 'ok wb=' + !!document.getElementById('wedao-wb-nav') + ' mobile=' + !!document.getElementById('tc-mobile-nav'));
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', repair); else repair();
    [1200, 2500, 4000, 6000, 9000, 12000].forEach(function (ms) { setTimeout(repair, ms); });
    setInterval(repair, 4000);
  } catch (e) {}
})();






/* TAICORE_WAN_PIN：外网访问面板显示访问密码 */
(function () {
  try {
    var iv = setInterval(function () {
      var ov = document.getElementById('tc-wan-panel');
      if (!ov || document.getElementById('tc-wan-pin-line')) return;
      var line = document.createElement('div');
      line.id = 'tc-wan-pin-line';
      line.style.cssText = 'color:#ffd479;font:700 15px "Microsoft YaHei",sans-serif;margin-top:2px';
      line.textContent = '访问密码读取中…';
      ov.appendChild(line);
      fetch('http://127.0.0.1:8799/mobile/pin', { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.pin) { line.textContent = ''; }
          else { line.textContent = '访问密码：未设置（直接进入）'; }
        })
        .catch(function () { line.textContent = '访问密码读取失败'; });
    }, 700);
  } catch (e) {}
})();












/* TAICORE_CONSENT：侧栏常驻「条款与隐私」入口（不遮挡） */
(function () {
  try {
    function mount() {
      var side = document.querySelector('.pI_x6G_sidebarCol');
      if (!side || document.getElementById('tc-terms-link')) return;
      var a = document.createElement('a');
      a.id = 'tc-terms-link';
      a.href = 'https://dl.wedao.org.cn/site/v2/terms.html';
      a.target = '_blank';
      a.textContent = '服务条款与隐私';
      a.style.cssText = 'display:block;margin:10px 14px 8px;color:#7c8ba6;font-size:11.5px;text-decoration:none;opacity:.85';
      side.appendChild(a);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
    setInterval(mount, 2000);
  } catch (e) {}
})();


/* TAICORE_MOBILE_V2：手机单列 + 抽屉式侧栏 */
(function () {
  try {
    var st = document.createElement('style');
    st.id = 'tc-mobile-v2-style';
    st.textContent = [
      '@media (max-width: 860px) {',
      '  .pI_x6G_sidebarCol { display: none !important; }',
      '  .pI_x6G_rightbarCol { display: none !important; }',
      '  .pI_x6G_centerCol { display: flex !important; width: 100% !important; flex: 1 1 auto !important; min-width: 0 !important; }',
      '  .pI_x6G_bottomRow { display: block !important; height: auto !important; }',
      '  .pI_x6G_drawerMask { display: none !important; }',
      '  body.tc-drawer-open .pI_x6G_sidebarCol { display: flex !important; position: fixed !important; left: 0; top: 0; bottom: 0; width: 82vw; max-width: 330px; z-index: 2147483000; background: #0d1522; box-shadow: 0 0 40px rgba(0,0,0,.65); }',
      '  #tc-drawer-btn { display: flex; }',
      '}',
      '#tc-drawer-btn { position: fixed; left: 10px; top: 8px; z-index: 2147483002; width: 34px; height: 34px; border-radius: 10px; border: 1px solid rgba(120,200,255,.28); background: rgba(13,21,34,.92); color: #dff6ff; font-size: 16px; align-items: center; justify-content: center; cursor: pointer; display: none; }',
      '#tc-drawer-mask { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 2147482999; display: none; }',
      'body.tc-drawer-open #tc-drawer-mask { display: block; }',
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
    var btn = document.createElement('div');
    btn.id = 'tc-drawer-btn';
    btn.textContent = '☰';
    var mask = document.createElement('div');
    mask.id = 'tc-drawer-mask';
    btn.addEventListener('click', function (e) { e.stopPropagation(); document.body.classList.toggle('tc-drawer-open'); });
    mask.addEventListener('click', function () { document.body.classList.remove('tc-drawer-open'); });
    function mount() {
      if (!document.body.contains(btn)) document.body.appendChild(btn);
      if (!document.body.contains(mask)) document.body.appendChild(mask);
    }
    mount();
    setInterval(mount, 3000);
  } catch (e) {}
})();

/* TAICORE_CN：关键英文汉化 */
(function () {
  try {
    var CN = { 'DS Bot': '为道助手', 'Chief': '主理人', 'Chief of Staff': '首席助理' };
    function run() {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var n;
      while ((n = w.nextNode())) { var t = (n.nodeValue || '').trim(); if (CN[t]) n.nodeValue = CN[t]; }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
    setInterval(run, 1500);
  } catch (e) {}
})();

/* TAICORE_MOBILE_MODAL：手机访问弹层（带返回） */
(function () {
  try {
    window.openMobile = function () {
      if (document.getElementById('tc-mobile-modal')) return;
      var d = document.createElement('div');
      d.id = 'tc-mobile-modal';
      d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:2147483005;display:flex;align-items:center;justify-content:center';
      d.innerHTML = '<div style="position:relative;width:min(94vw,480px);background:#0c1420;border:1px solid rgba(120,200,255,.25);border-radius:14px;overflow:hidden">' +
        '<button id="tc-mobile-close" style="position:absolute;right:8px;top:8px;z-index:2;background:#1a2940;color:#dbe9f7;border:0;border-radius:8px;padding:6px 12px;cursor:pointer">返回</button>' +
        '<iframe src="http://127.0.0.1:8766/m" style="width:100%;height:72vh;border:0;background:#fff"></iframe></div>';
      document.body.appendChild(d);
      document.getElementById('tc-mobile-close').onclick = function () { d.remove(); };
      d.onclick = function (e) { if (e.target === d) d.remove(); };
    };
  } catch (e) {}
})();

/* TAICORE_SIDE_PANEL_V3：侧栏功能入口（工作台/手机/条款/授权），不遮挡工作区 */
(function () {
  try {
    var FEATURES = [
      { name: 'AI 一键出图', url: 'http://127.0.0.1:8793/' },
      { name: '主图设计器', url: 'http://127.0.0.1:8793/designer.html' },
      { name: 'AI 员工团队', url: 'http://127.0.0.1:8796/' },
      { name: '视频工坊', url: 'http://127.0.0.1:8790/' },
      { name: '获客助手', url: 'http://127.0.0.1:8792/' },
      { name: '获客设置', url: 'http://127.0.0.1:8792/profile' },
      { name: '客服助手', url: 'http://127.0.0.1:8792/profile#cs' },
      { name: '账号中心', url: 'http://127.0.0.1:8800/' },
      { name: '用量中心', url: 'http://127.0.0.1:8791/' }
    ];
    function overlay(title, bodyHtml) {
      var old = document.getElementById('tc-panel-overlay');
      if (old) old.remove();
      var d = document.createElement('div');
      d.id = 'tc-panel-overlay';
      d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.62);z-index:2147483006;display:flex;align-items:center;justify-content:center';
      d.innerHTML = '<div style="position:relative;width:min(94vw,900px);height:min(86vh,760px);background:#0c1420;border:1px solid rgba(120,200,255,.25);border-radius:14px;overflow:hidden">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid rgba(120,200,255,.14)">' +
        '<b style="font-size:14px;color:#dbe9f7">' + title + '</b>' +
        '<button id="tc-panel-close" style="background:#1a2940;color:#dbe9f7;border:0;border-radius:8px;padding:6px 14px;cursor:pointer">关闭</button></div>' +
        '<div id="tc-panel-body" style="height:calc(100% - 45px);overflow:auto;background:#0c1420">' + bodyHtml + '</div></div>';
      document.body.appendChild(d);
      document.getElementById('tc-panel-close').onclick = function () { d.remove(); };
      d.onclick = function (e) { if (e.target === d) d.remove(); };
      return d;
    }
    function openUrl(title, url) {
      overlay(title, '<iframe src="' + url + '" style="width:100%;height:100%;border:0;background:#fff"></iframe>');
    }
    function openWorkbench() {
      var cards = FEATURES.map(function (f) {
        return '<button data-url="' + f.url + '" style="display:block;width:100%;text-align:left;margin:8px 0;padding:12px 14px;border-radius:10px;border:1px solid rgba(120,200,255,.18);background:rgba(120,200,255,.06);color:#dbe9f7;cursor:pointer;font-size:14px">' + f.name + ' <span style="color:#5c6b85;font-size:12px">打开</span></button>';
      }).join('');
      var d = overlay('AI 工作台 · 九个工具', '<div style="padding:14px">' + '<p style="margin:0 0 8px;color:#7c8ba6;font-size:12px">点任意工具，在弹层里打开</p>' + cards + '</div>');
      d.querySelectorAll('button[data-url]').forEach(function (b) {
        b.onclick = function () { openUrl(b.textContent.trim().replace(/ 打开$/, ''), b.getAttribute('data-url')); };
      });
    }
    function openMobile() {
      var d = overlay('手机访问', '<div style="padding:26px;background:#fff;color:#0b101c;text-align:center;font-size:14px">' +
        '<div id="tc-qr" style="display:flex;justify-content:center;margin:6px 0 10px"></div>' +
        '<p style="margin:6px 0">手机和电脑连同一个 WiFi，扫码打开</p>' +
        '<p style="margin:6px 0;color:#2a6df5;font-size:15px">http://192.168.2.65:3082</p>' +
        '<p style="color:#5c6b85;font-size:12px">扫码后在手机浏览器打开，添加到桌面即可</p>' +
        '<div style="margin-top:18px;border-top:1px solid #e5e9f0;padding-top:14px">' +
        '<p style="margin:0 0 8px;color:#0b101c">手机不在同一 WiFi？</p>' +
        '<button id="tc-tunnel-btn" style="background:#2a6df5;color:#fff;border:0;border-radius:8px;padding:8px 16px;cursor:pointer">生成外网地址</button>' +
        '<p id="tc-tunnel-msg" style="color:#5c6b85;font-size:12px;margin:8px 0 0"></p><div id="tc-tunnel-qr" style="margin-top:8px"></div></div></div>');
      function renderQr() {
        try { var qr = window.qrcode(0, 'M'); qr.addData('http://192.168.2.65:3082'); qr.make(); document.getElementById('tc-qr').innerHTML = qr.createImgTag(6, 8); } catch (e) {}
      }
      var tb = document.getElementById('tc-tunnel-btn');
      if (tb) tb.onclick = function () {
        var msg = document.getElementById('tc-tunnel-msg');
        msg.textContent = '正在生成，约 10-20 秒…';
        fetch('http://127.0.0.1:8898/start', { method: 'POST' }).catch(function () {});
        var tries = 0;
        var timer = setInterval(function () {
          tries++;
          fetch('http://127.0.0.1:8898/status').then(function (r) { return r.json(); }).then(function (j) {
            if (j && j.url) {
              clearInterval(timer);
              msg.innerHTML = '外网地址：<a href="' + j.url + '" target="_blank" style="color:#2a6df5">' + j.url + '</a>';
              try { var q = window.qrcode(0, 'M'); q.addData(j.url); q.make(); document.getElementById('tc-tunnel-qr').innerHTML = q.createImgTag(4, 6); } catch (e) {}
            } else if (tries > 12) {
              clearInterval(timer);
              msg.textContent = '外网通道暂不可用（服务商限流），请稍后重试；同一 WiFi 可直接扫码。';
            }
          }).catch(function () {});
        }, 1000);
      };
      if (window.qrcode) { renderQr(); } else {
        var s = document.createElement('script');
        s.src = 'https://dl.wedao.org.cn/site/qrcode.js';
        s.onload = renderQr;
        document.head.appendChild(s);
        setTimeout(renderQr, 1200);
      }
    }
    function tick() {
      Array.from(document.querySelectorAll('button.dsh-mcp-footer-action')).forEach(function (b) {
        if (/AI 工作台|手机访问/.test(b.textContent || '')) b.style.display = 'none';
      });
      var side = document.querySelector('.pI_x6G_sidebarCol');
      if (!side) return;
      if (!document.getElementById('tc-side-panel')) {
        var box = document.createElement('div');
        box.id = 'tc-side-panel';
        box.style.cssText = 'position:fixed;left:10px;bottom:96px;width:250px;z-index:2147482000;padding:10px;border:1px solid rgba(120,200,255,.18);border-radius:10px;background:rgba(10,17,28,.96);display:flex;flex-direction:column;gap:6px';
        function item(label, fn) {
          var el = document.createElement('button');
          el.textContent = label;
          el.style.cssText = 'display:block;width:100%;text-align:left;padding:8px 10px;border-radius:8px;border:1px solid rgba(120,200,255,.16);background:rgba(120,200,255,.05);color:#dbe9f7;font-size:12.5px;cursor:pointer';
          el.onclick = fn;
          return el;
        }
        box.appendChild(item('▦  AI 工作台', openWorkbench));
        box.appendChild(item('📱  手机访问', openMobile));
        document.body.appendChild(box);
      }
      var chip = document.getElementById('tc-lic-chip');
      if (chip && (!window.__tcLicAt || Date.now() - window.__tcLicAt > 8000)) {
        fetch('http://127.0.0.1:8800/license/status').then(function (r) { return r.json(); }).then(function (j) {
          window.__tcLicAt = Date.now();
          if (j && j.state === 'active') { window.__tcLicText = '已激活 · 到期 ' + j.exp; chip.textContent = window.__tcLicText; }
          else if (j && j.state) chip.textContent = j.state === 'unactivated' ? '未激活' : j.state;
        }).catch(function () {});
      }
      if (chip) {
        if (window.__tcLicText) chip.textContent = window.__tcLicText;
        chip.style.position = 'static';
        chip.style.margin = '8px 0 0';
        chip.style.display = 'inline-block';
        var panel = document.getElementById('tc-side-panel');
        if (panel && chip.parentElement !== panel) panel.appendChild(chip);
      }
      var terms = document.getElementById('tc-terms-link');
      if (!terms) {
        terms = document.createElement('a');
        terms.id = 'tc-terms-link';
        terms.href = 'https://dl.wedao.org.cn/site/v2/terms.html';
        terms.target = '_blank';
        terms.textContent = '服务条款与隐私说明';
        terms.style.cssText = 'display:block;font-size:11.5px;color:#7c8ba6;text-decoration:none;padding:2px 4px';
      }
      var panel2 = document.getElementById('tc-side-panel');
      if (panel2 && terms.parentElement !== panel2) panel2.appendChild(terms);
    }
    function boot() { tick(); setInterval(tick, 1500); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  } catch (e) {}
})();

/* tc-hide-native：隐藏底部重复的 工作台/手机访问，仅保留侧栏面板 */
(function(){try{function h(){Array.from(document.querySelectorAll('button.dsh-mcp-footer-action')).forEach(function(b){if(/AI 工作台|手机访问/.test(b.textContent||''))b.style.display='none';});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',h);else h();setInterval(h,2000);}catch(e){}})();


/* tc-hide-fast v2：CSS 先行隐藏，观察器再放行非目标按钮（防闪动） */
(function(){try{
  var st=document.createElement('style');
  st.textContent='.dsh-mcp-footer-action{visibility:hidden!important}';
  (document.head||document.documentElement).appendChild(st);
  function fix(root){
    Array.from((root||document).querySelectorAll('button.dsh-mcp-footer-action')).forEach(function(b){
      if(/AI 工作台|手机访问/.test(b.textContent||'')){ b.style.display='none'; }
      else { b.style.visibility='visible'; }
    });
  }
  function boot(){
    fix(document);
    new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType===1) fix(n); }); }); })
      .observe(document.body,{childList:true,subtree:true});
    setInterval(function(){ fix(document); },1500);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
}catch(e){}})();
