/* Mahavir Sarees — website sales assistant (rule-based, runs in the browser).
   No AI API, no cookies. It answers store/policy questions from approved facts,
   qualifies the buyer, saves the finished enquiry to the Lead Tracker (same
   backend as the WhatsApp bot) and hands it to WhatsApp 9920753269 pre-typed.
   It never quotes prices: rates are shared by the team on WhatsApp. */
(function () {
  'use strict';
  if (window.__msChatAgent) return;
  window.__msChatAgent = true;

  var WA = '919920753269';
  var LEAD_URL = 'https://mahavir-wa-bot.mahavirsarees-official.workers.dev/web-lead';
  var FACTS = {
    address: 'Mahavir Chowk, Bajaja Bazaar, in front of Hanuman Mandir, Rewari, Haryana 123401',
    hours: 'Mon–Sat 9:30 AM – 8:00 PM · Sunday 10:30 AM – 6:00 PM',
    quiet: 'Shanti se dekhna ho to subah 9:30 se 12 baje tak aaiye.',
    maps: 'https://www.google.com/maps/dir/?api=1&destination=Mahavir+Sarees+Rewari&destination_place_id=ChIJH-zm0-JbDTkRDstd5M6Uox0',
    phone: '+919920753269',
    phone2: '+919354827020'
  };

  /* ---------- styles (namespaced, brand colours) ---------- */
  var css = [
    '.msc-root{--m:#7A1020;--md:#5A0B17;--g:#B8862D;--gl:#F0D79A;--iv:#F7F0E5;--ink:#1A1A1A;--grey:#6B6B6B;font-family:Poppins,system-ui,sans-serif;position:fixed;right:18px;bottom:var(--msc-bottom,22px);z-index:80;line-height:1.45}',
    '.msc-fab{width:60px;height:60px;border-radius:50%;border:2px solid var(--g);background:var(--m);color:var(--gl);display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 28px -8px rgba(90,11,23,.55);transition:transform .25s ease}',
    '.msc-fab:hover{transform:translateY(-2px)}.msc-fab svg{width:28px;height:28px;fill:currentColor}',
    '.msc-nudge{position:absolute;right:0;bottom:72px;width:max-content;max-width:230px;background:#fff;color:var(--ink);border:1px solid rgba(184,134,45,.45);border-radius:14px 14px 4px 14px;padding:10px 30px 10px 12px;font-size:.86rem;box-shadow:0 12px 30px -14px rgba(0,0,0,.35);opacity:0;transform:translateY(6px);transition:.35s ease;pointer-events:none}',
    '.msc-nudge.show{opacity:1;transform:none;pointer-events:auto;cursor:pointer}',
    '.msc-nudge button{position:absolute;top:4px;right:6px;border:0;background:none;color:var(--grey);font-size:1rem;cursor:pointer;padding:2px 4px}',
    '.msc-panel{position:absolute;right:0;bottom:74px;width:min(370px,calc(100vw - 24px));height:min(560px,calc(100dvh - var(--msc-bottom,22px) - 100px));background:var(--iv);border:1px solid rgba(184,134,45,.55);border-radius:20px;box-shadow:0 26px 60px -20px rgba(43,26,20,.55);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(10px) scale(.98);transform-origin:bottom right;visibility:hidden;transition:.25s ease}',
    '.msc-root.open .msc-panel{opacity:1;transform:none;visibility:visible}',
    '.msc-head{background:var(--m);color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px;border-bottom:2px solid var(--g)}',
    '.msc-ava{width:38px;height:38px;border-radius:50%;background:var(--iv);border:1.5px solid var(--g);display:grid;place-items:center;color:var(--m);font-weight:700;font-size:.9rem;flex:none}',
    '.msc-head b{display:block;font-weight:600;font-size:.98rem}.msc-head small{color:var(--gl);font-size:.74rem}',
    '.msc-x{margin-left:auto;background:none;border:0;color:#fff;font-size:1.5rem;line-height:1;cursor:pointer;padding:4px 6px;border-radius:8px}',
    '.msc-log{flex:1;overflow-y:auto;padding:14px 12px 6px;display:flex;flex-direction:column;gap:8px;scroll-behavior:smooth}',
    '.msc-b{max-width:86%;padding:9px 12px;border-radius:16px;font-size:.9rem;white-space:pre-line;word-wrap:break-word}',
    '.msc-bot{align-self:flex-start;background:#fff;color:var(--ink);border:1px solid rgba(184,134,45,.28);border-bottom-left-radius:4px}',
    '.msc-me{align-self:flex-end;background:var(--m);color:#fff;border-bottom-right-radius:4px}',
    '.msc-b a{color:var(--m);font-weight:600}',
    '.msc-opts{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 4px}',
    '.msc-opt{border:1.5px solid var(--m);background:#fff;color:var(--m);border-radius:999px;padding:7px 12px;font:500 .83rem Poppins,system-ui,sans-serif;cursor:pointer;min-height:36px;text-align:left}',
    '.msc-opt:hover,.msc-opt:focus-visible{background:var(--m);color:#fff}',
    '.msc-wa{display:flex;align-items:center;justify-content:center;gap:8px;background:#1f8f4e;color:#fff!important;text-decoration:none;border-radius:12px;padding:11px 14px;font-weight:600;font-size:.92rem;margin-top:2px}',
    '.msc-wa svg{width:20px;height:20px;fill:#fff}',
    '.msc-form{display:flex;gap:6px;padding:10px;border-top:1px solid rgba(184,134,45,.35);background:#fff}',
    '.msc-form input{flex:1;border:1px solid rgba(107,107,107,.4);border-radius:12px;padding:10px 12px;font:400 .9rem Poppins,system-ui,sans-serif;min-width:0;color:var(--ink);background:#fff}',
    '.msc-form button{background:var(--m);color:#fff;border:0;border-radius:12px;padding:0 14px;font:600 .88rem Poppins,system-ui,sans-serif;cursor:pointer}',
    '.msc-foot{font-size:.68rem;color:var(--grey);text-align:center;padding:0 10px 8px;background:#fff}',
    '.msc-typing{align-self:flex-start;background:#fff;border:1px solid rgba(184,134,45,.28);border-radius:16px;padding:10px 14px;display:flex;gap:4px}',
    '.msc-typing i{width:6px;height:6px;border-radius:50%;background:var(--g);animation:mscdot 1s infinite}',
    '.msc-typing i:nth-child(2){animation-delay:.15s}.msc-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes mscdot{0%,80%,100%{opacity:.25}40%{opacity:1}}',
    '.msc-root :focus-visible{outline:3px solid var(--g);outline-offset:2px}',
    '@media (prefers-reduced-motion:reduce){.msc-root *{transition:none!important;animation:none!important}}',
    '@media (max-width:480px){.msc-root{right:12px}.msc-panel{right:-2px}}'
  ].join('');

  var ICON_CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 6.5a1.5 1.5 0 1 0 0 .01zm5 0a1.5 1.5 0 1 0 0 .01zm5 0a1.5 1.5 0 1 0 0 .01z"/></svg>';
  var ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3z"/></svg>';

  /* ---------- helpers ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
    try { if (typeof window.clarity === 'function') window.clarity('event', name); } catch (e) {}
  }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  // wa.me turns emoji into "�" on some phones, so pre-typed messages are kept emoji-free.
  function waLink(text) {
    var clean = String(text).replace(/[\uD800-\uDFFF]/g, '').replace(/[ \t]+(\n|$)/g, '$1');
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(clean);
  }

  /* ---------- state ---------- */
  var lead = {};
  var root, panel, log, input, fab, nudge, opened = false, started = false;

  function scrollDown() { log.scrollTop = log.scrollHeight; }
  function say(html, delay) {
    return new Promise(function (resolve) {
      var t = el('div', 'msc-typing', '<i></i><i></i><i></i>');
      log.appendChild(t); scrollDown();
      setTimeout(function () { t.remove(); log.appendChild(el('div', 'msc-b msc-bot', html)); scrollDown(); resolve(); }, delay == null ? 450 : delay);
    });
  }
  function me(text) { log.appendChild(el('div', 'msc-b msc-me', esc(text))); scrollDown(); }
  function options(list) {
    var wrap = el('div', 'msc-opts');
    list.forEach(function (o) {
      var b = el('button', 'msc-opt', esc(o.label)); b.type = 'button';
      b.addEventListener('click', function () { wrap.remove(); me(o.label); o.go(); });
      wrap.appendChild(b);
    });
    log.appendChild(wrap); scrollDown();
    var first = wrap.querySelector('button'); if (first && opened) first.focus({ preventScroll: true });
  }
  function waButton(text, label, kind) {
    var a = el('a', 'msc-wa', ICON_WA + '<span>' + esc(label || 'WhatsApp par bhejein') + '</span>');
    a.href = waLink(text); a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', function () { track('chat_lead', { lead_type: kind || 'general', page_path: location.pathname }); });
    var wrap = el('div', 'msc-opts'); wrap.style.display = 'block'; wrap.appendChild(a);
    log.appendChild(wrap); scrollDown();
  }
  // Save the finished enquiry to the Lead Tracker. Fire-and-forget: the chat never waits on it.
  function sendLead() {
    try {
      var body = JSON.stringify({
        type: lead.type, product: lead.product, occasion: lead.occasion, budget: lead.budget, mode: lead.mode,
        buyer: lead.buyer, city: lead.city, qty: lead.qty, name: lead.name, phone: lead.phone, page: location.pathname
      });
      fetch(LEAD_URL, { method: 'POST', mode: 'cors', keepalive: true, headers: { 'content-type': 'text/plain' }, body: body }).catch(function () {});
    } catch (e) {}
  }
  // Required WhatsApp number, so every website enquiry reaches the Lead Tracker with a way to contact
  // the visitor, even if they never tap the WhatsApp button.
  function askPhone(done, retry) {
    say(retry ? 'Ye number sahi nahi laga. Apna 10 digit ka mobile number likhiye (jaise 98xxxxxx10).'
              : 'Aapka WhatsApp number likhiye 📱\nIsi number par hamari team aapko photos aur price bhejegi.').then(function () {
      input.setAttribute('inputmode', 'tel');
      askText('10 digit mobile number…', function (v) {
        var d = String(v).replace(/[^0-9]/g, '');
        if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
        if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
        if (!/^[6-9][0-9]{9}$/.test(d)) return askPhone(done, true);
        input.removeAttribute('inputmode');
        lead.phone = d; done();
      });
    });
  }
  var pendingText = null;
  function askText(placeholder, cb) { pendingText = cb; input.placeholder = placeholder; input.focus(); }

  /* ---------- conversation ---------- */
  function menu(intro) {
    lead = {};
    (intro === ' ' ? Promise.resolve() : say(intro || 'Aur kis cheez mein madad karun?')).then(function () {
      options([
        { label: '🛍️ Apne liye shopping', go: retailStart },
        { label: '🏬 Wholesale / Shop owner', go: wholesaleStart },
        { label: '📍 Store address & timing', go: storeInfo },
        { label: '🚚 Delivery, COD & exchange', go: policies },
        { label: '💬 Seedha WhatsApp par baat', go: directWA }
      ]);
    });
  }

  function retailStart() {
    lead = { type: 'Retail' };
    say('Bahut badhiya! Aap kya dekh rahe hain?').then(function () {
      options([
        { label: 'Saree', go: function () { lead.product = 'Saree'; occasion(); } },
        { label: 'Designer Kanjivaram saree', go: function () { lead.product = 'Designer Kanjivaram saree'; occasion(); } },
        { label: 'Lehenga', go: function () { lead.product = 'Lehenga'; occasion(); } },
        { label: 'Suit / dress material', go: function () { lead.product = 'Suit / dress material'; occasion(); } }
      ]);
    });
  }
  function occasion() {
    say('Kis mauke ke liye chahiye?').then(function () {
      options(['Shaadi / Bridal', 'Party / Festival', 'Daily / Office', 'Gift dena hai'].map(function (x) {
        return { label: x, go: function () { lead.occasion = x; budget(); } };
      }));
    });
  }
  function budget() {
    say('Aapka approx budget kitna hai? (Isse hum sahi options dikha paayenge)').then(function () {
      options(['₹2,000 se kam', '₹2,000 – ₹5,000', '₹5,000 – ₹10,000', '₹10,000 se upar', 'Abhi pakka nahi'].map(function (x) {
        return { label: x, go: function () { lead.budget = x; buyMode(); } };
      }));
    });
  }
  function buyMode() {
    say('Aap kaise lena pasand karenge?').then(function () {
      options([
        { label: '🏬 Rewari store aakar', go: function () { lead.mode = 'Store visit'; askName(); } },
        { label: '🚚 Ghar par delivery (India)', go: function () { lead.mode = 'Home delivery'; askName(); } },
        { label: '📸 Pehle WhatsApp par photos', go: function () { lead.mode = 'Photos on WhatsApp first'; askName(); } }
      ]);
    });
  }
  function askName() {
    say('Aapka naam? (Optional — skip bhi kar sakte hain)').then(function () {
      options([{ label: 'Skip', go: function () { askPhone(retailDone); } }]);
      askText('Apna naam likhiye…', function (v) { lead.name = v; askPhone(retailDone); });
    });
  }
  function retailDone() {
    pendingText = null; input.placeholder = 'Kuch bhi puchiye…';
    var msg = 'Namaste Mahavir Sarees 🙏' + (lead.name ? '\nMera naam ' + lead.name + ' hai.' : '') +
      '\nMujhe ' + lead.product + ' chahiye.' +
      '\nMauka: ' + lead.occasion +
      '\nBudget: ' + lead.budget +
      '\nKaise lenge: ' + lead.mode +
      '\nKripya options aur price bhejiye.\n(Website chat se)';
    track('chat_qualified', { lead_type: 'retail', product: lead.product });
    sendLead();
    var extra = lead.mode === 'Store visit' ? '\n\nStore: ' + FACTS.hours + '. ' + FACTS.quiet : '';
    say('Perfect! Aapki requirement tayyar hai 👇\nNiche button dabaiye — WhatsApp khulega aur message pehle se likha hoga. Hamari team aapko ' + esc(lead.product.toLowerCase()) + ' ke options aur price wahin bhejegi.' + extra).then(function () {
      waButton(msg, 'WhatsApp par options mangaiye', 'retail');
      setTimeout(function () { options([{ label: '↩︎ Main menu', go: function () { menu(); } }]); }, 300);
    });
  }

  function wholesaleStart() {
    lead = { type: 'Wholesale' };
    say('Swagat hai! Mahavir Sarees 2011 se Rewari mein saree aur lehenga ka wholesale karta hai.\nAap kaun hain?').then(function () {
      options(['Retail shop owner', 'Boutique', 'Online reseller', 'Kuch aur'].map(function (x) {
        return { label: x, go: function () { lead.buyer = x; wsProduct(); } };
      }));
    });
  }
  function wsProduct() {
    say('Kis range mein interest hai?').then(function () {
      options(['Fancy sarees', 'Designer Kanjivaram sarees', 'Lehenga', 'Suit / dress material', 'Sab kuch dekhna hai'].map(function (x) {
        return { label: x, go: function () { lead.product = x; wsCity(); } };
      }));
    });
  }
  function wsCity() {
    say('Aapki dukaan kis shahar mein hai?').then(function () {
      askText('Shahar ka naam likhiye…', function (v) { lead.city = v; wsQty(); });
    });
  }
  function wsQty() {
    say('Ek order mein lagbhag kitne piece?').then(function () {
      options(['10 – 25', '25 – 50', '50 – 100', '100+', 'Pehle sample dekhna hai'].map(function (x) {
        return { label: x, go: function () { lead.qty = x; askPhone(wsDone); } };
      }));
    });
  }
  function wsDone() {
    pendingText = null; input.placeholder = 'Kuch bhi puchiye…';
    var msg = 'Namaste Mahavir Sarees 🙏\nBuyer: ' + lead.buyer + ', ' + lead.city +
      '\nWholesale enquiry: ' + lead.product +
      '\nQuantity per order: ' + lead.qty +
      '\nKripya latest designs aur wholesale rates bhejiye.\n(Website chat se)';
    track('chat_qualified', { lead_type: 'wholesale', product: lead.product });
    sendLead();
    say('Shukriya! Wholesale rates sirf WhatsApp par private share kiye jaate hain.\nNiche button dabaiye — aapki details pehle se likhi hongi, hamari team latest designs aur rates bhejegi.').then(function () {
      waButton(msg, 'WhatsApp par wholesale rates mangaiye', 'wholesale');
      setTimeout(function () { options([{ label: '↩︎ Main menu', go: function () { menu(); } }]); }, 300);
    });
  }

  function storeInfo() {
    say('📍 <b>Mahavir Sarees</b>\n' + esc(FACTS.address) +
      '\n\n🕘 ' + esc(FACTS.hours) + '\n' + esc(FACTS.quiet) +
      '\n\n<a href="' + FACTS.maps + '" target="_blank" rel="noopener">Google Maps par raasta dekhiye →</a>' +
      '\n📞 <a href="tel:' + FACTS.phone + '">99207 53269</a> · <a href="tel:' + FACTS.phone2 + '">93548 27020</a>').then(function () {
      options([
        { label: '🛍️ Visit se pehle options dekhne hain', go: retailStart },
        { label: '↩︎ Main menu', go: function () { menu(); } }
      ]);
    });
  }
  function policies() {
    say('🚚 Poore India mein <b>free shipping</b>. Delivery 5–7 din mein.\n💵 <b>COD</b> available — bas ₹250 advance, baaki delivery par.\n🔁 <b>Exchange only</b>, delivery ke 7 din ke andar (tag laga hona chahiye). Refund nahi hota; wapas bhejne ka courier aapka.\n🌏 Abhi sirf India ke andar delivery.').then(function () {
      options([
        { label: '🛍️ Order karna hai', go: retailStart },
        { label: '↩︎ Main menu', go: function () { menu(); } }
      ]);
    });
  }
  function directWA() {
    say('Zaroor! Niche button dabaiye, seedha hamari team se baat hogi.').then(function () {
      waButton('Namaste Mahavir Sarees 🙏 Mujhe kuch puchna hai.\n(Website chat se)', 'WhatsApp kholiye', 'direct');
      setTimeout(function () { options([{ label: '↩︎ Main menu', go: function () { menu(); } }]); }, 300);
    });
  }

  /* free text → intent (Hinglish / Hindi / English keywords) */
  function route(text) {
    var t = text.toLowerCase();
    if (/dupatt|दुपट्ट/.test(t)) return say('Hum dupatte alag se nahi bechte. Sarees, designer Kanjivaram sarees, lehenga aur suit / dress material hamari range hai.').then(function () { menu(' '); });
    if (/wholesale|bulk|dukaan|shop owner|retailer|boutique|reseller|thok|थोक|होलसेल/.test(t)) return wholesaleStart();
    if (/price|rate|kitne ka|kitna|cost|daam|दाम|कीमत|रेट|discount|offer|छूट/.test(t)) return say('Prices design ke hisaab se alag hote hain, isliye hamari team WhatsApp par photos ke saath sahi price bhejti hai. 2 sawaal batayiye, main aapki requirement tayyar kar deta hoon.').then(retailStart);
    if (/address|kaha|kahan|where|location|map|direction|timing|time|khula|open|band|पता|कहाँ|समय/.test(t)) return storeInfo();
    if (/deliver|shipping|courier|cod|cash|exchange|return|refund|badal|डिलीवरी|रिटर्न|बदल/.test(t)) return policies();
    if (/kanjivaram|kanchipuram|कांजीवरम/.test(t)) { lead = { type: 'Retail', product: 'Designer Kanjivaram saree' }; return occasion(); }
    if (/lehenga|lehnga|लहंगा/.test(t)) { lead = { type: 'Retail', product: 'Lehenga' }; return occasion(); }
    if (/suit|dress material|सूट/.test(t)) { lead = { type: 'Retail', product: 'Suit / dress material' }; return occasion(); }
    if (/saree|sari|साड़ी|bridal|dulhan|shaadi|wedding|शादी/.test(t)) { lead = { type: 'Retail', product: 'Saree' }; return occasion(); }
    if (/^(hi|hello|hey|namaste|namaskar|नमस्ते)\b/.test(t)) return menu('Namaste! 🙏 Batayiye, kya dekhna chahenge?');
    if (/human|staff|call|baat|insaan|person|team/.test(t)) return directWA();
    return say('Ye main abhi theek se nahi samjha. Hamari team WhatsApp par turant madad karegi 👇').then(function () {
      waButton('Namaste Mahavir Sarees 🙏 ' + text + '\n(Website chat se)', 'Ye sawaal WhatsApp par bhejein', 'unmatched');
      setTimeout(function () { menu(' '); }, 300);
    });
  }

  /* ---------- open / close ---------- */
  function setOpen(v) {
    opened = v;
    root.classList.toggle('open', v);
    fab.setAttribute('aria-expanded', String(v));
    fab.setAttribute('aria-label', v ? 'Chat band karein' : 'Mahavir Sarees se chat karein');
    hideNudge();
    if (v) {
      track('chat_open', { page_path: location.pathname });
      if (!started) {
        started = true;
        say('Namaste 🙏 Main Mahavir Sarees ka assistant hoon.\nSarees, Kanjivaram, lehenga ya suit — bataiye kya dhundh rahe hain?', 300).then(function () { menu(' '); });
      }
      setTimeout(function () { var b = panel.querySelector('.msc-opt'); (b || input).focus({ preventScroll: true }); }, 280);
    } else { fab.focus({ preventScroll: true }); }
  }
  function hideNudge() { if (nudge) nudge.classList.remove('show'); }

  function placeAboveMobileBar() {
    var bar = document.querySelector('.mobile-bar');
    var h = 0;
    if (bar) { var cs = getComputedStyle(bar); if (cs.display !== 'none' && cs.position === 'fixed') h = bar.getBoundingClientRect().height; }
    root.style.setProperty('--msc-bottom', (h ? h + 14 : 22) + 'px');
  }

  function build() {
    var style = el('style'); style.textContent = css; document.head.appendChild(style);
    root = el('div', 'msc-root');
    panel = el('div', 'msc-panel');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Mahavir Sarees chat assistant');
    var head = el('div', 'msc-head', '<div class="msc-ava">MS</div><div><b>Mahavir Sarees</b><small>Kare Rishton Ki Shuruwat</small></div>');
    var x = el('button', 'msc-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Chat band karein');
    x.addEventListener('click', function () { setOpen(false); });
    head.appendChild(x);
    log = el('div', 'msc-log'); log.setAttribute('aria-live', 'polite');
    var form = el('form', 'msc-form');
    input = el('input'); input.type = 'text'; input.maxLength = 120; input.placeholder = 'Kuch bhi puchiye…'; input.setAttribute('aria-label', 'Apna sawaal likhiye'); input.autocomplete = 'off';
    var send = el('button', null, 'Bhejein'); send.type = 'submit';
    form.appendChild(input); form.appendChild(send);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.replace(/\s+/g, ' ').trim(); if (!v) return;
      input.value = '';
      var opts = log.querySelectorAll('.msc-opts'); var lastOpt = opts[opts.length - 1];
      if (lastOpt && lastOpt.querySelector('.msc-opt') && lastOpt === log.lastElementChild) lastOpt.remove();
      me(v);
      if (pendingText) { var cb = pendingText; pendingText = null; input.placeholder = 'Kuch bhi puchiye…'; cb(v); }
      else route(v);
    });
    var foot = el('div', 'msc-foot', 'Automatic assistant · prices &amp; orders WhatsApp par confirm hote hain');
    panel.appendChild(head); panel.appendChild(log); panel.appendChild(form); panel.appendChild(foot);

    fab = el('button', 'msc-fab', ICON_CHAT); fab.type = 'button';
    fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-label', 'Mahavir Sarees se chat karein');
    fab.addEventListener('click', function () { setOpen(!opened); });

    nudge = el('div', 'msc-nudge', 'Shaadi ki shopping? Puchiye, main madad karta hoon 👋');
    var nx = el('button', null, '×'); nx.type = 'button'; nx.setAttribute('aria-label', 'Hide');
    nx.addEventListener('click', function (e) { e.stopPropagation(); hideNudge(); store('msc_nudged', '1'); });
    nudge.appendChild(nx);
    nudge.addEventListener('click', function () { store('msc_nudged', '1'); setOpen(true); });

    root.appendChild(panel); root.appendChild(nudge); root.appendChild(fab);
    document.body.appendChild(root);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && opened) setOpen(false); });
    placeAboveMobileBar();
    window.addEventListener('resize', placeAboveMobileBar);
    if (!store('msc_nudged')) setTimeout(function () { if (!opened) { nudge.classList.add('show'); store('msc_nudged', '1'); } }, 12000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
