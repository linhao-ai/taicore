/* 为道 WeDAO 顶部菜单（B 方案）：自包含，挂在会话头部操作区 */
window.__ModuleLoader__.load({
  id: "taicore-menu",
  factory: (require) => {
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

    const btn = {
      display: "inline-flex", alignItems: "center", gap: 4, height: 28, padding: "0 10px",
      borderRadius: 8, border: "1px solid rgba(120,200,255,.30)", background: "rgba(120,200,255,.10)",
      color: "#dff6ff", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
    };
    const mask = {
      position: "fixed", inset: 0, background: "rgba(0,0,0,.62)", zIndex: 2147483006,
      display: "flex", alignItems: "center", justifyContent: "center",
    };
    const card = { width: "min(94vw,760px)", maxHeight: "86vh", background: "#0c1420", border: "1px solid rgba(120,200,255,.25)", borderRadius: 14, overflow: "hidden" };
    const hd = { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderBottom: "1px solid rgba(120,200,255,.14)", color: "#dbe9f7" };
    const bd = { padding: 14, overflow: "auto", maxHeight: "calc(86vh - 52px)" };
    const closeBtn = { background: "#1a2940", color: "#dbe9f7", border: 0, borderRadius: 8, padding: "6px 14px", cursor: "pointer" };
    const toolBtn = {
      display: "block", width: "100%", textAlign: "left", margin: "8px 0", padding: "12px 14px",
      borderRadius: 10, border: "1px solid rgba(120,200,255,.18)", background: "rgba(120,200,255,.06)",
      color: "#dbe9f7", cursor: "pointer", fontSize: 14,
    };

    function Overlay(props) {
      if (!props.open) return null;
      return h("div", { style: mask, onClick: function (e) { if (e.target === e.currentTarget) props.onClose(); } },
        h("div", { style: card },
          h("div", { style: hd }, h("b", null, props.title), h("button", { style: closeBtn, onClick: props.onClose }, "关闭")),
          h("div", { style: bd }, props.children)));
    }

    function Workbench(props) {
      var s = React.useState(null); var tool = s[0], setTool = s[1];
      return h(Overlay, { open: props.open, title: tool ? tool[0] : "AI 工作台 · 九个工具", onClose: props.onClose },
        tool
          ? h("iframe", { src: tool[1], style: { width: "100%", height: "68vh", border: 0, background: "#fff", borderRadius: 8 } })
          : TOOLS.map(function (t) {
              return h("button", { key: t[1], style: toolBtn, onClick: function () { setTool(t); } },
                t[0], " ", h("span", { style: { color: "#5c6b85", fontSize: 12 } }, "打开"));
            }));
    }

    function Mobile(props) {
      var qrRef = React.useRef(null);
      var msgS = React.useState(""); var msg = msgS[0], setMsg = msgS[1];
      React.useEffect(function () {
        if (!props.open) return;
        function render() {
          try {
            var q = window.qrcode(0, "M");
            q.addData("http://192.168.2.65:3082");
            q.make();
            if (qrRef.current) qrRef.current.innerHTML = q.createImgTag(6, 8);
          } catch (e) {}
        }
        if (window.qrcode) render();
        else {
          var s = document.createElement("script");
          s.src = "https://dl.wedao.org.cn/site/qrcode.js";
          s.onload = render;
          document.head.appendChild(s);
          setTimeout(render, 1200);
        }
      }, [props.open]);
      function tunnel() {
        setMsg("正在生成，约 10-20 秒…");
        fetch("http://127.0.0.1:8898/start", { method: "POST" }).catch(function () {});
        var n = 0;
        var t = setInterval(function () {
          n++;
          fetch("http://127.0.0.1:8898/status").then(function (r) { return r.json(); }).then(function (j) {
            if (j && j.url) { clearInterval(t); setMsg("外网地址：" + j.url); }
            else if (n > 12) { clearInterval(t); setMsg("外网通道暂不可用，请稍后重试；同一 WiFi 可扫码。"); }
          }).catch(function () {});
        }, 1000);
      }
      return h(Overlay, { open: props.open, title: "手机访问", onClose: props.onClose },
        h("div", { style: { background: "#fff", color: "#0b101c", borderRadius: 8, padding: 20, textAlign: "center" } },
          h("div", { ref: qrRef, style: { display: "flex", justifyContent: "center", marginBottom: 8 } }),
          h("p", null, "手机和电脑连同一个 WiFi，扫码打开"),
          h("p", { style: { color: "#2a6df5" } }, "http://192.168.2.65:3082"),
          h("div", { style: { marginTop: 14, borderTop: "1px solid #e5e9f0", paddingTop: 12 } },
            h("p", null, "手机不在同一 WiFi？"),
            h("button", { style: { background: "#2a6df5", color: "#fff", border: 0, borderRadius: 8, padding: "8px 16px", cursor: "pointer" }, onClick: tunnel }, "生成外网地址"),
            h("p", { style: { fontSize: 12, color: "#5c6b85" } }, msg))));
    }

    function HeaderActions() {
      var a = React.useState(false), wb = a[0], setWb = a[1];
      var b = React.useState(false), mb = b[0], setMb = b[1];
      var chipRef = React.useRef(null);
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
      return h("div", { style: { display: "inline-flex", alignItems: "center", gap: 6, marginLeft: 8 } },
        h("button", { type: "button", style: btn, onClick: function () { setWb(true); } }, "▦ 工作台"),
        h("button", { type: "button", style: btn, onClick: function () { setMb(true); } }, "📱 手机"),
        h("span", { ref: chipRef, style: { fontSize: 11, color: "#8fb7d8", whiteSpace: "nowrap" } }, "授权同步中…"),
        h(Workbench, { open: wb, onClose: function () { setWb(false); } }),
        h(Mobile, { open: mb, onClose: function () { setMb(false); } }));
    }

    function apply(ctx) {
      try {
        ctx.slots.inject("conversation.session.header.actions", function () {
          return ctx.slots.register({ name: "conversation.session.header.actions", id: "wedao-menu", order: 5 }, HeaderActions);
        });
      } catch (e) {
        console.error("taicore-menu inject failed", e);
      }
    }

    return { apply: apply, inject: ["slots"] };
  },
});
