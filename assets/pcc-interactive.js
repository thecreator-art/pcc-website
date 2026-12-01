(function(){
  // 0. Google Analytics 4, loaded after page load or first interaction so it never slows the page
  var GA_ID = "G-EYFGRZJ6CP";
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);
  var gaLoaded = false;
  function loadGA(){
    if (gaLoaded) return; gaLoaded = true;
    var s = document.createElement("script"); s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }
  ["pointerdown","keydown","scroll","touchstart"].forEach(function(ev){ window.addEventListener(ev, loadGA, { once: true, passive: true }); });
  window.addEventListener("load", function(){ setTimeout(loadGA, 3500); });
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("a[href^='tel:']");
    if (a) window.gtag("event", "phone_call_click", { link_url: a.getAttribute("href"), page_path: location.pathname, transport_type: "beacon" });
  }, true);
  function ensurePricingLinks(){
    var nav = document.querySelector(".nav-links");
    if (nav && !nav.querySelector('a[href="/pricing"]')) {
      var item = document.createElement("div");
      item.className = "nav-item";
      item.innerHTML = '<a href="/pricing">Pricing</a>';
      var faq = nav.querySelector(':scope > .nav-item > a[href="/faq"]');
      var anchor = faq ? faq.parentElement.nextSibling : nav.querySelector(".nav-phone");
      if (anchor) nav.insertBefore(item, anchor);
      else nav.appendChild(item);
    }
    document.querySelectorAll("footer h4").forEach(function(heading){
      if (heading.textContent.trim() !== "Quick Links") return;
      var list = heading.nextElementSibling;
      if (!list || list.querySelector('a[href="/pricing"]')) return;
      var li = document.createElement("li");
      li.innerHTML = '<a href="/pricing">Pricing</a>';
      var faq = list.querySelector('a[href="/faq"]');
      if (faq && faq.parentElement.nextSibling) list.insertBefore(li, faq.parentElement.nextSibling);
      else if (faq) faq.parentElement.after(li);
      else list.appendChild(li);
    });
  }
  function initPCC(){
    ensurePricingLinks();
    // 1. Mobile drawer. A modal keeps focus and touch input inside the menu.
    var ham = document.querySelector(".hamburger-mob");
    var navLinks = document.querySelector(".nav-links");
    if (ham && navLinks && !ham.dataset.bound) {
      ham.dataset.bound = "1";
      ham.setAttribute("aria-label", "Open menu");
      ham.setAttribute("aria-expanded", "false");
      ham.setAttribute("aria-controls", "pcc-mobile-menu");
      var menu = document.createElement("dialog");
      menu.id = "pcc-mobile-menu";
      menu.className = "pcc-menu";
      menu.setAttribute("aria-label", "Mobile navigation");
      menu.innerHTML = '<div class="pcc-menu-head"><a href="/" aria-label="Post Construction Cleaners home"><img src="/pcc-logo.png" alt="Post Construction Cleaners" width="160" height="80"></a><button class="pcc-menu-close" type="button" aria-label="Close menu" autofocus>×</button></div><nav class="pcc-menu-links" aria-label="Main navigation"></nav><div class="pcc-menu-foot"><a class="pcc-menu-quote" href="/#quote">Get a Free Quote <span aria-hidden="true">↗</span></a><a class="pcc-menu-phone" href="tel:2133103848">(213) 310-3848</a><p>Los Angeles &amp; surrounding communities</p></div>';
      var mobileLinks = menu.querySelector(".pcc-menu-links");
      navLinks.querySelectorAll(":scope > .nav-item").forEach(function(item){
        var submenu = item.querySelector(".dropdown");
        if (submenu) {
          var group = document.createElement("details");
          var summary = document.createElement("summary");
          summary.textContent = item.querySelector("span").textContent.trim();
          group.appendChild(summary);
          var sub = document.createElement("div");
          sub.className = "pcc-menu-sub";
          submenu.querySelectorAll("a").forEach(function(link){ sub.appendChild(link.cloneNode(true)); });
          group.appendChild(sub);
          mobileLinks.appendChild(group);
        } else {
          var link = item.querySelector("a");
          if (link) mobileLinks.appendChild(link.cloneNode(true));
        }
      });
      menu.querySelectorAll("a").forEach(function(link){
        if (link.pathname.replace(/\/$/, "") === location.pathname.replace(/\/$/, "") && !link.hash && link.protocol !== "tel:") link.setAttribute("aria-current", "page");
      });
      document.body.appendChild(menu);
      var scrollY = 0;
      var closeTimer;
      var closing = false;
      var savedBodyStyle;
      function finishClose(){
        clearTimeout(closeTimer);
        menu.close();
        Object.keys(savedBodyStyle).forEach(function(key){ document.body.style[key] = savedBodyStyle[key]; });
        document.documentElement.classList.remove("pcc-menu-active");
        window.scrollTo({top: scrollY, behavior: "instant"});
        ham.setAttribute("aria-expanded", "false");
        ham.focus({preventScroll: true});
        closing = false;
      }
      function closeMenu(immediate){
        if (!menu.open || closing) return;
        closing = true;
        menu.classList.remove("is-open");
        if (immediate || matchMedia("(prefers-reduced-motion: reduce)").matches) finishClose();
        else closeTimer = setTimeout(finishClose, 320);
      }
      ham.addEventListener("click", function(){
        if (menu.open) return;
        scrollY = window.scrollY;
        savedBodyStyle = {position: document.body.style.position, top: document.body.style.top, width: document.body.style.width, overflow: document.body.style.overflow};
        document.body.style.position = "fixed";
        document.body.style.top = -scrollY + "px";
        document.body.style.width = "100%";
        document.body.style.overflow = "hidden";
        document.documentElement.classList.add("pcc-menu-active");
        ham.setAttribute("aria-expanded", "true");
        menu.showModal();
        menu.scrollTop = 0;
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ if (menu.open && !closing) menu.classList.add("is-open"); }); });
      });
      menu.querySelector(".pcc-menu-close").addEventListener("click", function(){ closeMenu(false); });
      menu.addEventListener("cancel", function(event){ event.preventDefault(); closeMenu(false); });
      menu.addEventListener("click", function(event){
        if (event.target === menu) {
          var rect = menu.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right) closeMenu(false);
        }
        if (event.target.closest("a")) closeMenu(true);
      });
      matchMedia("(min-width: 1101px)").addEventListener("change", function(event){ if (event.matches) closeMenu(true); });
      window.addEventListener("pagehide", function(){ closeMenu(true); });
    }
    // 2. Sticky Quote Toggle
    var sqBtn = document.querySelector(".sticky-quote-toggle");
    var sqPanel = document.querySelector(".sticky-quote-panel");
    if (sqBtn && sqPanel && !sqBtn.dataset.bound) {
      sqBtn.dataset.bound = "1";
      var isOpen = false;
      sqBtn.addEventListener("click", function(){
        isOpen = !isOpen;
        sqPanel.style.right = isOpen ? "0px" : "-340px";
        sqBtn.style.right = isOpen ? "340px" : "0px";
      });
    }
    // 3. Lead forms -> Web3Forms (with lead attribution)
    var W3F_KEY = "218f2ccc-9105-4387-8647-606c3af13b97";
    var ss = function(k, v){ try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (_) { return null; } };
    var qs = new URLSearchParams(location.search);
    if (!ss("pcc_landing")) {
      ss("pcc_landing", location.href);
      ss("pcc_referrer", document.referrer || "(direct)");
    }
    ["utm_source","utm_medium","utm_campaign","utm_term","utm_content","gclid","gbraid","wbraid","fbclid","msclkid"].forEach(function(k){
      if (qs.get(k)) ss("pcc_" + k, qs.get(k));
    });
    var pages = []; try { pages = JSON.parse(ss("pcc_pages") || "[]"); } catch (_) {}
    if (pages[pages.length - 1] !== location.pathname) { pages.push(location.pathname); ss("pcc_pages", JSON.stringify(pages.slice(-30))); }
    function leadSource(){
      var src = ss("pcc_utm_source"), med = ss("pcc_utm_medium");
      if (ss("pcc_gclid") || ss("pcc_gbraid") || ss("pcc_wbraid")) return "Google Ads";
      if (ss("pcc_fbclid") && !src) return "Facebook / Instagram";
      if (src) return src + (med ? " / " + med : "");
      var ref = ss("pcc_referrer") || "";
      if (ref === "(direct)") return "Direct";
      if (/google\./.test(ref)) return "Google organic";
      if (/bing\.|duckduckgo|yahoo\./.test(ref)) return "Search organic";
      if (/chatgpt|openai|perplexity|gemini|copilot|claude/.test(ref)) return "AI search";
      if (/facebook|instagram|yelp|nextdoor/.test(ref)) return "Social / directory";
      return "Referral";
    }
    function device(){
      var w = window.innerWidth || 0;
      return (w < 768 ? "Mobile" : w < 1100 ? "Tablet" : "Desktop") + " (" + w + "px) " + navigator.userAgent;
    }
    document.querySelectorAll("form").forEach(function(form, idx){
      if (form.dataset.bound) return;
      form.dataset.bound = "1";
      var hp = document.createElement("input");
      hp.type = "checkbox"; hp.name = "botcheck"; hp.tabIndex = -1; hp.autocomplete = "off";
      hp.setAttribute("aria-hidden", "true"); hp.style.display = "none";
      form.appendChild(hp);
      form.addEventListener("submit", function(e){
        e.preventDefault();
        if (hp.checked) return;
        var btn = form.querySelector("button[type='submit']");
        var btnText = btn ? btn.textContent : "";
        if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
        var fd = new FormData(form);
        var name = ((fd.get("firstName") || "") + " " + (fd.get("lastName") || "")).trim();
        var src = leadSource();
        var formUsed = form.closest(".sticky-quote-panel") ? "Sticky quote panel" : (form.getAttribute("style") ? "Hero quote form" : "Page quote form #" + (idx + 1));
        var clickId = ["gclid","gbraid","wbraid","fbclid","msclkid"].map(function(k){ var v = ss("pcc_" + k); return v ? k + "=" + v : ""; }).filter(Boolean).join(", ");
        var payload = {
          access_key: W3F_KEY,
          subject: "New Lead: Post Construction Cleaners (" + src + ")",
          from_name: "Vaultio",
          name: name,
          first_name: fd.get("firstName") || "",
          last_name: fd.get("lastName") || "",
          phone: fd.get("phone") || "",
          email: fd.get("email") || "",
          address: fd.get("address") || "",
          service: fd.get("service") || "",
          lead_source: src,
          landing_page: ss("pcc_landing") || location.href,
          submitted_from: location.href,
          referrer: ss("pcc_referrer") || document.referrer || "(direct)",
          utm_source: ss("pcc_utm_source") || "",
          utm_medium: ss("pcc_utm_medium") || "",
          utm_campaign: ss("pcc_utm_campaign") || "",
          utm_term: ss("pcc_utm_term") || "",
          utm_content: ss("pcc_utm_content") || "",
          ad_click_id: clickId,
          pages_viewed: (function(){ try { return JSON.parse(ss("pcc_pages") || "[]").join(" > "); } catch (_) { return location.pathname; } })(),
          form_used: formUsed,
          device: device()
        };
        if (payload.email) payload.replyto = payload.email;
        fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload)
        }).then(function(r){ return r.json(); }).then(function(res){
          if (!res || !res.success) throw new Error((res && res.message) || "send failed");
          if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { form_used: formUsed, lead_source: src });
          form.innerHTML = "<div style='padding:28px 16px;text-align:center'><h3 style='font-size:20px;font-weight:900;margin-bottom:8px'>Quote Request Received!</h3><p style='font-size:14px;opacity:0.85'>Thank you! Hanniel and the Post Construction Cleaners dispatch team will contact you within 2 hours, or call us now at (213) 310-3848.</p></div>";
        }).catch(function(){
          if (btn) { btn.disabled = false; btn.textContent = btnText; }
          var msg = form.querySelector(".pcc-form-error");
          if (!msg) { msg = document.createElement("p"); msg.className = "pcc-form-error"; msg.setAttribute("role", "alert"); msg.style.cssText = "font-size:14px;font-weight:700;color:#b00020;margin:6px 0 0"; form.appendChild(msg); }
          msg.innerHTML = "Sorry, that didn't send. Please call <a href='tel:2133103848'>(213) 310-3848</a> or try again.";
        });
      });
    });
    // 4. Table data-label helper
    document.querySelectorAll("table").forEach(function(t){
      var h = [].map.call(t.querySelectorAll("thead th, tr:first-child th"), function(x){ return x.textContent.trim(); });
      if (!h.length) return;
      t.querySelectorAll("tbody tr").forEach(function(r){
        [].forEach.call(r.children, function(c, i){
          if (c.tagName === "TD" && !c.hasAttribute("data-label") && h[i]) c.setAttribute("data-label", h[i]);
        });
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPCC);
  else initPCC();
})();
