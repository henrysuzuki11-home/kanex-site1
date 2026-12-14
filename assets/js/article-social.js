/* KANEX article social: SNS share + article feedback + GA4 events
 * Self-contained. No external SDK. Works without GA4 loaded.
 * 2026-12-14
 */
(function () {
  "use strict";
  if (window.__kxArticleSocial) return;
  window.__kxArticleSocial = true;

  document.addEventListener("DOMContentLoaded", function () {
    var wrap = document.querySelector(".article-wrap");
    if (!wrap) return;

    var isEn = (document.documentElement.lang || "ja").toLowerCase().indexOf("en") === 0;

    // Canonical URL preferred; strip tracking params defensively.
    var canon = document.querySelector('link[rel="canonical"]');
    var pageUrl = (canon && canon.href) ? canon.href : location.href.split("#")[0];
    try {
      var u = new URL(pageUrl);
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid"].forEach(function (p) {
        u.searchParams.delete(p);
      });
      pageUrl = u.toString();
    } catch (e) {}

    var ogt = document.querySelector('meta[property="og:title"]');
    var pageTitle = (ogt && ogt.content) ? ogt.content : document.title;

    // article id = file name without extension
    var slug = location.pathname.split("/").pop().replace(/\.html?$/i, "") || "article";

    var encU = encodeURIComponent(pageUrl);
    var encT = encodeURIComponent(pageTitle);

    var T = isEn ? {
      shareHeading: "Share this article",
      copy: "Copy link", copied: "Link copied.", copyFail: "Copy failed — please select the URL below.",
      email: "Email", nativeShare: "Share",
      fbHeading: "Was this article helpful?",
      helpful: "Helpful", improve: "Needs improvement", thanks: "Thank you for your feedback."
    } : {
      shareHeading: "この記事をシェア",
      copy: "リンクをコピー", copied: "リンクをコピーしました", copyFail: "コピーできませんでした。下のURLを選択してください。",
      email: "メールで送る", nativeShare: "共有",
      fbHeading: "この記事は役に立ちましたか？",
      helpful: "役に立った", improve: "改善してほしい", thanks: "ご評価ありがとうございます。"
    };

    // ---- GA4 helper (safe if gtag absent) ----
    function ga(name, params) {
      try { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); } catch (e) {}
    }

    // ---- inject styles once ----
    if (!document.getElementById("kx-social-style")) {
      var st = document.createElement("style");
      st.id = "kx-social-style";
      st.textContent = [
        ".kx-social{margin:36px 0 8px;padding-top:4px}",
        ".kx-social__ttl{font-size:13px;font-weight:700;color:var(--navy,#0D1F3C);margin:0 0 10px;letter-spacing:.02em}",
        ".kx-share__row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
        ".kx-sbtn{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 13px;border-radius:8px;border:1px solid var(--gray-200,#E5E7EB);background:#fff;color:var(--gray-700,#374151);font-size:13px;font-weight:600;line-height:1;cursor:pointer;text-decoration:none;transition:background .15s,border-color .15s}",
        ".kx-sbtn:hover{background:var(--gray-50,#F9FAFB);border-color:#CBD5E1}",
        ".kx-sbtn:focus-visible{outline:2px solid var(--blue,#2563EB);outline-offset:2px}",
        ".kx-sbtn svg{width:16px;height:16px;flex:0 0 auto}",
        ".kx-sbtn--x:hover{border-color:#111}",
        ".kx-sbtn--copied{background:var(--blue-light,#EFF6FF);border-color:#BFD4FB;color:var(--blue,#2563EB)}",
        ".kx-copyurl{margin:8px 0 0;font-size:12px;color:var(--gray-500,#6B7280);word-break:break-all;display:none}",
        ".kx-fb{margin:26px 0 4px;padding:18px 20px;background:var(--gray-50,#F9FAFB);border:1px solid var(--gray-200,#E5E7EB);border-radius:12px}",
        ".kx-fb__ttl{font-size:14px;font-weight:700;color:var(--navy,#0D1F3C);margin:0 0 12px}",
        ".kx-fb__row{display:flex;flex-wrap:wrap;gap:10px}",
        ".kx-fbtn{display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 18px;border-radius:999px;border:1px solid var(--gray-200,#E5E7EB);background:#fff;color:var(--gray-700,#374151);font-size:13.5px;font-weight:600;cursor:pointer;transition:background .15s,border-color .15s}",
        ".kx-fbtn:hover{background:#fff;border-color:var(--orange,#E86D2B);color:var(--orange,#E86D2B)}",
        ".kx-fbtn:focus-visible{outline:2px solid var(--blue,#2563EB);outline-offset:2px}",
        ".kx-fbtn[aria-pressed=\"true\"]{background:var(--orange,#E86D2B);border-color:var(--orange,#E86D2B);color:#fff}",
        ".kx-fb__thanks{margin:0;font-size:13.5px;font-weight:600;color:var(--navy,#0D1F3C)}",
        ".kx-fb[data-done=\"1\"] .kx-fb__row{display:none}"
      ].join("");
      document.head.appendChild(st);
    }

    function svg(path) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">' + path + "</svg>";
    }
    var IC = {
      x: svg('<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.657l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>'),
      li: svg('<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/>'),
      fb: svg('<path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.08 24 18.09 24 12.07z"/>'),
      line: svg('<path d="M24 10.3C24 4.93 18.62.57 12 .57S0 4.93 0 10.3c0 4.81 4.27 8.84 10.03 9.6.39.08.92.26 1.06.59.12.3.08.77.04 1.08l-.17 1.03c-.05.3-.24 1.19 1.04.65 1.28-.54 6.91-4.07 9.43-6.97C22.98 14.37 24 12.46 24 10.3zM7.77 13.1H5.4a.63.63 0 0 1-.63-.63V7.72a.63.63 0 0 1 1.26 0v4.12h1.74a.63.63 0 0 1 0 1.26zm2.48-.63a.63.63 0 0 1-1.26 0V7.72a.63.63 0 0 1 1.26 0zm5.74 0c0 .27-.17.51-.43.6a.65.65 0 0 1-.2.03.63.63 0 0 1-.51-.25l-2.43-3.3v2.92a.63.63 0 0 1-1.26 0V7.72a.63.63 0 0 1 .43-.6.63.63 0 0 1 .71.22l2.43 3.31V7.72a.63.63 0 0 1 1.26 0zm3.9-3.01a.63.63 0 0 1 0 1.26h-1.74v1.12h1.74a.63.63 0 0 1 0 1.26H17.6a.63.63 0 0 1-.63-.63V7.72a.63.63 0 0 1 .63-.63h2.37a.63.63 0 0 1 0 1.26h-1.74v1.11z"/>'),
      mail: svg('<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.1 8-5.1H4zM4 8.2V18h16V8.2l-8 5.1z"/>'),
      copy: svg('<path d="M9 2h9a2 2 0 0 1 2 2v12h-2V4H9zM5 6h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm0 2v12h9V8z"/>'),
      share: svg('<path d="M18 16.08a2.9 2.9 0 0 0-1.96.77l-7.13-4.15c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.36.33.83.53 1.36.53a2.92 2.92 0 1 0-2.92-2.92c0 .24.04.47.09.7L7.51 8.6a2.92 2.92 0 1 0 0 4.8l7.12 4.16c-.05.21-.08.43-.08.65A2.84 2.84 0 1 0 18 16.08z"/>')
    };

    // ---- build share block ----
    var share = document.createElement("div");
    share.className = "kx-social kx-share";
    var row =
      '<div class="kx-social__ttl">' + T.shareHeading + "</div>" +
      '<div class="kx-share__row">' +
      '<a class="kx-sbtn kx-sbtn--x" data-m="x" target="_blank" rel="noopener noreferrer" href="https://twitter.com/intent/tweet?text=' + encT + "&url=" + encU + '" aria-label="X">' + IC.x + "X</a>" +
      '<a class="kx-sbtn" data-m="linkedin" target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/sharing/share-offsite/?url=' + encU + '" aria-label="LinkedIn">' + IC.li + "LinkedIn</a>" +
      '<a class="kx-sbtn" data-m="facebook" target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/sharer/sharer.php?u=' + encU + '" aria-label="Facebook">' + IC.fb + "Facebook</a>" +
      '<a class="kx-sbtn" data-m="line" target="_blank" rel="noopener noreferrer" href="https://social-plugins.line.me/lineit/share?url=' + encU + '" aria-label="LINE">' + IC.line + "LINE</a>" +
      '<a class="kx-sbtn" data-m="email" href="mailto:?subject=' + encT + "&body=" + encT + "%0D%0A" + encU + '" aria-label="' + T.email + '">' + IC.mail + T.email + "</a>" +
      '<button type="button" class="kx-sbtn" data-m="copy" aria-label="' + T.copy + '">' + IC.copy + '<span class="kx-copytext">' + T.copy + "</span></button>" +
      (navigator.share ? '<button type="button" class="kx-sbtn" data-m="native" aria-label="' + T.nativeShare + '">' + IC.share + T.nativeShare + "</button>" : "") +
      "</div>" +
      '<p class="kx-copyurl">' + pageUrl + "</p>";
    share.innerHTML = row;

    // ---- build feedback block ----
    var fb = document.createElement("div");
    fb.className = "kx-fb";
    fb.innerHTML =
      '<p class="kx-fb__ttl">' + T.fbHeading + "</p>" +
      '<div class="kx-fb__row">' +
      '<button type="button" class="kx-fbtn" data-fb="helpful" aria-pressed="false">👍 ' + T.helpful + "</button>" +
      '<button type="button" class="kx-fbtn" data-fb="needs_improvement" aria-pressed="false">🙏 ' + T.improve + "</button>" +
      "</div>" +
      '<p class="kx-fb__thanks" style="display:none">' + T.thanks + "</p>";

    // insert share before a trailing "related articles" box when present, else at end
    var related = null;
    var kids = wrap.children;
    for (var i = kids.length - 1; i >= 0 && i >= kids.length - 4; i--) {
      if (/関連記事|Related articles/i.test(kids[i].textContent || "")) { related = kids[i]; break; }
    }
    if (related) wrap.insertBefore(share, related); else wrap.appendChild(share);
    wrap.appendChild(fb);

    // ---- share interactions ----
    share.addEventListener("click", function (ev) {
      var el = ev.target.closest("[data-m]");
      if (!el) return;
      var m = el.getAttribute("data-m");
      if (m === "copy") {
        ev.preventDefault();
        doCopy(el);
        return;
      }
      if (m === "native") {
        ev.preventDefault();
        if (navigator.share) {
          navigator.share({ title: pageTitle, url: pageUrl }).then(function () {
            ga("share", { method: "web_share", content_type: "article", item_id: slug });
          }).catch(function () {});
        }
        return;
      }
      // anchor-based shares (x/linkedin/facebook/line/email)
      ga("share", { method: m, content_type: "article", item_id: slug });
    });

    function doCopy(btn) {
      function ok() {
        ga("article_link_copy", { article_id: slug });
        var label = btn.querySelector(".kx-copytext");
        btn.classList.add("kx-sbtn--copied");
        if (label) label.textContent = T.copied;
        setTimeout(function () {
          btn.classList.remove("kx-sbtn--copied");
          if (label) label.textContent = T.copy;
        }, 2200);
      }
      function fail() {
        var p = share.querySelector(".kx-copyurl");
        if (p) { p.style.display = "block"; }
        var label = btn.querySelector(".kx-copytext");
        if (label) label.textContent = T.copyFail;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pageUrl).then(ok).catch(fail);
      } else {
        try {
          var ta = document.createElement("textarea");
          ta.value = pageUrl; ta.setAttribute("readonly", "");
          ta.style.position = "absolute"; ta.style.left = "-9999px";
          document.body.appendChild(ta); ta.select();
          var done = document.execCommand("copy");
          document.body.removeChild(ta);
          done ? ok() : fail();
        } catch (e) { fail(); }
      }
    }

    // ---- feedback interactions (localStorage dedupe) ----
    var FBKEY = "kx_fb_" + slug;
    var stored = null;
    try { stored = window.localStorage ? localStorage.getItem(FBKEY) : null; } catch (e) {}
    if (stored) markDone();

    fb.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-fb]");
      if (!b || fb.getAttribute("data-done") === "1") return;
      var v = b.getAttribute("data-fb");
      b.setAttribute("aria-pressed", "true");
      try { if (window.localStorage) localStorage.setItem(FBKEY, v); } catch (e) {}
      ga("article_feedback", { article_id: slug, feedback: v });
      markDone();
    });

    function markDone() {
      fb.setAttribute("data-done", "1");
      var t = fb.querySelector(".kx-fb__thanks");
      if (t) t.style.display = "block";
    }

    // ---- contact CTA click tracking (delegated, whole page) ----
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest('a[href*="contact.html"]');
      if (!a) return;
      var pos = a.hasAttribute("data-kanex-cta") ? "cta_section"
        : (a.closest(".article-wrap") ? "article_body"
        : (a.closest(".site-footer") ? "footer" : "other"));
      ga("article_contact_click", { article_id: slug, cta_position: pos });
    });
  });
})();
