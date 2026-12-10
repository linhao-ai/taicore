/* 为道 WeDAO 顶部菜单（B 方案）：会话头部操作区 */
window.__ModuleLoader__.load({
  id: "taicore-menu",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const React = require("react");
    const h = React.createElement;

    const TOOLS = [
      ["AI 一键出图", "http://127.0.0.1:8793/"],
      ["主图设计器", "http://127.0.0.1:8793/designer.html"],
      ["AI 员工团队", "http://127.0.0.1:8796/"],
      ["视频工坊", "http://127.0.0.1:8790/"],
      ["获客助手", "http://127.0.0.1:8792/"],
      ["获客设置", "http://127.0.0.1:8792/profile"],
      ["客服助手", "http://127.0.0.1:8792/profile#cs"],
      ["账号中心", "http://127.0.0.1:8800/"],
      ["用量中心", "http://127.0.0.1:8791/"],
    ];

    const BTN = {
      display: "inline-flex", alignItems: "center", gap: 4, height: 28, padding: "0 10px",
      borderRadius: 8, border: "1px solid rgba(120,200,255,.30)", background: "rgba(120,200,255,.10)",
      color: "#dff6ff", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
    };
    const MASK = { position: "fixed", inset: 0, background: "rgba(0,0,0,.62)", zIndex: 2147483006, display: "flex", alignItems: "center", justifyContent: "center" };
    const CARD = { width: "min(94vw,760px)", maxHeight: "86vh", background: "#0c1420", border: "1px solid rgba(120,200,255,.25)", borderRadius: 14, overflow: "hidden" };

    function WedaoMenu() {
      const [wb, setWb] = React.useState(false);
      const [mb, setMb] = React.useState(false);
      const [tool, setTool] = React.useState(null);
      const chipRef = React.useRef(null);

      React.useEffect(function () {
        var alive = true;
        function pull() {
          fetch("http://127.0.0.1:8800/license/status").then(function (r) { return r.json(); }).then(function (j) {
            if (!alive || !chipRef.current) return;
            if (j && j.state === "active") chipRef.current.textContent = "已激活 · 至 " + j.exp;
            else if (j && j.state) chipRef.current.textContent = j.state === "unactivated" ? "未激活" : j.state;
          }).catch(function () {});
        }
        pull();
        var t = setInterval(pull, 15000);
        return function () { alive = false; clearInterval(t); };
      }, []);

      function overlay(title, body, onClose) {
        return h("div", { style: MASK, onClick: function (e) { if (e.target === e.currentTarget) onClose(); } },
          h("div", { style: CARD },
            h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderBottom: "1px solid rgba(120,200,255,.14)", color: "#dbe9f7" } },
              h("b", null, title),
              h("button", { style: { background: "#1a2940", color: "#dbe9f7", border: 0, borderRadius: 8, padding: "6px 14px", cursor: "pointer" }, onClick: onClose }, "关闭")),
            h("div", { style: { padding: 14, overflow: "auto", maxHeight: "calc(86vh - 52px)" } }, body)));
      }

      return h("div", { style: { display: "inline-flex", alignItems: "center", gap: 6, marginLeft: 8 } },
        h("button", { type: "button", style: BTN, onClick: function () { setWb(true); } }, "▦ 工作台"),
        h("button", { type: "button", style: BTN, onClick: function () { setMb(true); } }, "📱 手机"),
        h("span", { ref: chipRef, style: { fontSize: 11, color: "#8fb7d8", whiteSpace: "nowrap" } }, "授权同步中…"),
        wb ? overlay(tool ? tool[0] : "AI 工作台 · 九个工具",
          tool ? h("iframe", { src: tool[1], style: { width: "100%", height: "68vh", border: 0, background: "#fff", borderRadius: 8 } })
            : TOOLS.map(function (t) {
                return h("button", { key: t[1], style: { display: "block", width: "100%", textAlign: "left", margin: "8px 0", padding: "12px 14px", borderRadius: 10, border: "1px solid rgba(120,200,255,.18)", background: "rgba(120,200,255,.06)", color: "#dbe9f7", cursor: "pointer", fontSize: 14 }, onClick: function () { setTool(t); } },
                  t[0], " ", h("span", { style: { color: "#5c6b85", fontSize: 12 } }, "打开"));
              }),
          function () { setWb(false); setTool(null); }) : null,
        mb ? overlay("手机访问",
          h("div", { style: { background: "#fff", color: "#0b101c", borderRadius: 8, padding: 20, textAlign: "center" } },
            h("p", null, "手机和电脑连同一个 WiFi，扫码打开"),
            h("p", { style: { color: "#2a6df5" } }, "http://192.168.2.65:3082"),
            h("p", { style: { fontSize: 12, color: "#5c6b85" } }, "扫码后在手机浏览器打开，添加到桌面即可")),
          function () { setMb(false); }) : null);
    }

    function apply(ctx) {
      try {
        ctx.slots.inject("conversation.session.header.actions", function () {
          return ctx.slots.register(
            { name: "conversation.session.header.actions", id: "wedao-menu", order: 5 },
            WedaoMenu
          );
        });
      } catch (e) {
        console.error("taicore-menu inject failed", e);
      }
    }

    exports.apply = apply;
    exports.inject = ["slots"];
    return module.exports;
  },
});
