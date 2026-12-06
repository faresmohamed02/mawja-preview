/* Mawja preview
   Paste the Discord invite here, for example "https://discord.gg/yourcode".
   It replaces every #discord-join link and hides the preview tooltips.
   الصق رابط دعوة ديسكورد هنا ليحل محل كل أزرار الانضمام. */
(() => {
  const DISCORD_INVITE = "";

  const D = document;
  const H = D.documentElement;
  const $$ = (s) => [...D.querySelectorAll(s)];
  const nodes = $$("[data-en]");
  const labels = $$("[data-al-en]");
  const meta = D.querySelector('meta[name="description"]');
  nodes.forEach((e) => { e.dataset.ar = e.textContent.trim(); });
  labels.forEach((e) => { e.dataset.alAr = e.getAttribute("aria-label") || ""; });

  const copy = {
    ar: { t: D.title, m: meta ? meta.content : "" },
    en: {
      t: D.body.dataset.titleEn || D.title,
      m: D.body.dataset.descEn || (meta ? meta.content : "")
    }
  };

  function shareUrl(lang) {
    const u = new URL(location.href);
    u.searchParams.set("lang", lang);
    u.hash = "";
    return u.toString();
  }

  function set(l) {
    H.lang = l;
    H.dir = l === "ar" ? "rtl" : "ltr";
    nodes.forEach((e) => { e.textContent = l === "en" ? e.dataset.en : e.dataset.ar; });
    labels.forEach((e) => e.setAttribute("aria-label", l === "en" ? e.dataset.alEn : e.dataset.alAr));
    D.title = copy[l].t;
    if (meta) meta.content = copy[l].m;
    const ogt = D.querySelector('meta[property="og:title"]');
    const ogd = D.querySelector('meta[property="og:description"]');
    if (ogt) ogt.content = copy[l].t;
    if (ogd) ogd.content = copy[l].m;
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
    $$("a[data-href]").forEach((a) => {
      const raw = a.dataset.href;
      const i = raw.indexOf("#");
      const hash = i >= 0 ? raw.slice(i) : "";
      const path = (i >= 0 ? raw.slice(0, i) : raw) || "index.html";
      a.href = path + "?lang=" + l + hash;
    });
    const shown = D.getElementById("shareUrl");
    if (shown) shown.textContent = shareUrl(l);
    try { localStorage.setItem("mawja-lang", l); } catch (_) {}
    try {
      const u = new URL(location.href);
      if (u.searchParams.get("lang") !== l) {
        u.searchParams.set("lang", l);
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      }
    } catch (_) {}
  }

  function go(l) {
    if (l === H.lang) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { set(l); return; }
    D.body.classList.add("sw");
    setTimeout(() => { set(l); D.body.classList.remove("sw"); }, 160);
  }

  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => go(b.dataset.lang)));

  let saved = new URLSearchParams(location.search).get("lang");
  if (!saved) try { saved = localStorage.getItem("mawja-lang"); } catch (_) {}
  set(saved === "en" ? "en" : "ar");

  if (DISCORD_INVITE) {
    $$('a[href="#discord-join"]').forEach((a) => {
      a.href = DISCORD_INVITE;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
    $$(".tip").forEach((e) => { e.hidden = true; });
  }

  function legacyCopy(url) {
    const ta = D.createElement("textarea");
    ta.value = url;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.insetInlineStart = "0";
    ta.style.top = "0";
    ta.style.opacity = "0";
    D.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try { ok = D.execCommand("copy"); } catch (_) {}
    ta.remove();
    return ok;
  }

  const copyBtn = D.getElementById("copyLink");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const url = shareUrl(H.lang || "ar");
      const okMsg = D.getElementById("copyMsg");
      const failMsg = D.getElementById("copyFail");
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await Promise.race([
            navigator.clipboard.writeText(url),
            new Promise((_, reject) => setTimeout(() => reject(new Error("slow")), 800))
          ]);
          ok = true;
        }
      } catch (_) {}
      if (!ok) ok = legacyCopy(url);
      if (okMsg) okMsg.hidden = !ok;
      if (failMsg) failMsg.hidden = ok;
      const shown = D.getElementById("shareUrl");
      if (!ok && shown) {
        const range = D.createRange();
        range.selectNodeContents(shown);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      clearTimeout(copyBtn._t);
      copyBtn._t = setTimeout(() => {
        if (okMsg) okMsg.hidden = true;
        if (failMsg) failMsg.hidden = true;
      }, 2400);
    });
  }
})();
