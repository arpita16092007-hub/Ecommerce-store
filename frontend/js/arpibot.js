(function () {
  var STATES = {
    welcome:    { img: "images/arpibot/welcome.png",    pill: "Online • Ready to help",       label: "Welcome",    glow: "#e5c17b", line: "Welcome to ARPIARES! Ready to discover something extraordinary?" },
    helping:    { img: "images/arpibot/helping.png",    pill: "Searching • Store catalog",    label: "Helping",    glow: "#34d399", line: "I'm right here to help you find the perfect piece or gift!" },
    thinking:   { img: "images/arpibot/thinking.png",   pill: "Thinking • Checking details",  label: "Thinking",   glow: "#fbbf24", line: "Hmm, let me check our curated collection for you…" },
    explaining: { img: "images/arpibot/explaining.png", pill: "Guide • Store & care info",    label: "Explaining", glow: "#60a5fa", line: "Here's everything you need to know—simple and transparent." },
    happy:      { img: "images/arpibot/happy.png",      pill: "Happy • Glad to assist",       label: "Happy",      glow: "#e5c17b", line: "So glad I could brighten your shopping experience! ✨" },
    excited:    { img: "images/arpibot/excited.png",    pill: "Found • Best picks for you",   label: "Excited",    glow: "#f59e0b", line: "Ooh! Wait until you see these handpicked gems!" },
    winking:    { img: "images/arpibot/winking.png",    pill: "Pro Tip • Smart shopping",     label: "Pro Tip",    glow: "#f472b6", line: "Psst… orders above ₹999 unlock complimentary delivery automatically! 😉" },
    working:    { img: "images/arpibot/working.png",    pill: "Working • Orders & account",   label: "Working",    glow: "#2dd4bf", line: "On it! Checking your orders and live delivery status." },
    confused:   { img: "images/arpibot/confused.png",   pill: "Clarify • Tell me more",       label: "Clarify",    glow: "#a78bfa", line: "Could you share a little more detail—like your budget or category?" },
    sorry:      { img: "images/arpibot/sorry.png",      pill: "Care • Easy returns & help",   label: "Sorry",      glow: "#fb7185", line: "I'm sorry for any trouble—our 7-day easy return policy has you covered." },
    sad:        { img: "images/arpibot/sad.png",        pill: "Support • Here for you",       label: "Support",    glow: "#94a3b8", line: "I'm always here for you. Let's sort this out right away." },
    bye:        { img: "images/arpibot/bye.png",        pill: "Goodbye • Come back soon!",    label: "Bye",        glow: "#e5c17b", line: "See you soon! Come back anytime for a little everyday luxury. 👋" }
  };

  var MOODS = ["welcome", "helping", "thinking", "explaining", "happy", "excited", "winking", "working", "confused", "sorry", "sad", "bye"];

  var HELP_TILES = [
    { label: "🛍️ Top Products",    q: "Show me your top products" },
    { label: "📂 All Categories",  q: "What categories do you have?" },
    { label: "💰 Under ₹1500",     q: "Show products under 1500" },
    { label: "📦 Track My Order",  q: "How do I track my order?" },
    { label: "🚚 Shipping & COD",  q: "Tell me about shipping, delivery, and COD payment" },
    { label: "🔄 Returns & Care",  q: "What is your return, refund, and warranty policy?" }
  ];

  var PROMPTS = [
    { label: "💳 Payment & COD",   q: "What payment methods and COD options do you accept?" },
    { label: "🎁 Gift Ideas",      q: "Suggest nice gift ideas" },
    { label: "✦ 3D Showroom",      q: "Tell me about the 3D Showroom" },
    { label: "👤 Account & Login", q: "How do I sign up, login, or check my profile?" },
    { label: "📝 Give Feedback",   q: "Where can I submit a product review or feedback?" },
    { label: "📞 Contact Support", q: "How can I contact customer support?" }
  ];

  var INLINE_CSS = [
    "@keyframes arpMascotFloat{0%,100%{transform:translateY(0) scale(1);}50%{transform:translateY(-4px) scale(1.02);}}",
    "@keyframes arpMoodPop{0%{transform:scale(0.84) rotate(-4deg);opacity:0.7;}60%{transform:scale(1.06) rotate(2deg);opacity:1;}100%{transform:scale(1) rotate(0deg);opacity:1;}}",
    "#arpBotDock,#arpBotDock *,#arpUniversalDrawer,#arpUniversalDrawer *{box-sizing:border-box!important;letter-spacing:normal;}",
    "#arpBotDock{position:fixed!important;bottom:22px!important;right:22px!important;left:auto!important;top:auto!important;z-index:2147483646!important;display:flex!important;flex-direction:row!important;align-items:flex-end!important;gap:12px!important;width:auto!important;height:auto!important;margin:0!important;padding:0!important;background:transparent!important;border:none!important;box-shadow:none!important;user-select:none!important;touch-action:none!important;}",
    "#arpChatBubbleTip{position:relative!important;display:block!important;width:236px!important;background:linear-gradient(160deg,#fffdf9 0%,#f5e9d0 100%)!important;color:#142820!important;border:1.5px solid #cfa55b!important;border-radius:20px 20px 4px 20px!important;padding:12px 30px 12px 15px!important;box-shadow:0 14px 32px rgba(4,25,18,.24)!important;font:400 12.5px/1.45 'DM Sans',sans-serif!important;cursor:pointer!important;text-align:left!important;}",
    "#arpChatBubbleTip .arp-tip-eyebrow{display:flex!important;align-items:center!important;gap:6px!important;font:700 9.5px/1.2 'DM Sans',sans-serif!important;letter-spacing:.1em!important;text-transform:uppercase!important;color:#8f6520!important;margin:0 0 5px 0!important;}",
    "#arpChatBubbleTip strong{display:block!important;font:700 15.5px/1.25 'Playfair Display',Georgia,serif!important;color:#07261c!important;margin:0 0 3px 0!important;}",
    "#arpTipDismiss{position:absolute!important;top:7px!important;right:7px!important;width:20px!important;height:20px!important;min-width:20px!important;min-height:20px!important;border-radius:50%!important;border:none!important;background:rgba(7,38,28,.1)!important;color:#07261c!important;font:700 13px/1 sans-serif!important;padding:0!important;margin:0!important;cursor:pointer!important;display:grid!important;place-items:center!important;}",
    "#arpTipDismiss:hover{background:#07261c!important;color:#edd19a!important;}",
    "#arpUniversalOrb{position:relative!important;width:78px!important;height:78px!important;min-width:78px!important;min-height:78px!important;max-width:78px!important;max-height:78px!important;border-radius:50%!important;padding:0!important;margin:0!important;border:2.5px solid #e2be79!important;background:radial-gradient(circle at 30% 25%,#154c39,#062118)!important;box-shadow:0 14px 34px rgba(4,25,18,.48),0 0 0 4px rgba(226,190,121,.28)!important;cursor:grab!important;overflow:hidden!important;display:flex!important;align-items:center!important;justify-content:center!important;flex-shrink:0!important;animation:arpMascotFloat 3.4s ease-in-out infinite!important;}",
    "#arpUniversalOrb img{width:74px!important;height:74px!important;min-width:74px!important;min-height:74px!important;max-width:74px!important;max-height:74px!important;object-fit:cover!important;object-position:center top!important;display:block!important;pointer-events:none!important;border-radius:50%!important;margin:0!important;padding:0!important;}",
    "#arpUniversalDrawer{position:fixed!important;bottom:108px!important;right:22px!important;left:auto!important;top:auto!important;z-index:2147483647!important;width:430px!important;max-width:calc(100vw - 24px)!important;height:auto!important;border-radius:26px!important;background:#fbf7ef!important;border:2px solid #cfa55b!important;box-shadow:0 28px 68px rgba(4,25,18,.44)!important;overflow:hidden!important;display:none!important;flex-direction:column!important;margin:0!important;padding:0!important;text-align:left!important;}",
    "#arpUniversalDrawer.is-open{display:flex!important;}",
    ".arp-ab-head{position:relative!important;width:100%!important;background:radial-gradient(circle at 85% 15%,#1b5944 0%,#062118 78%)!important;color:#fff8eb!important;padding:14px 16px!important;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;border-bottom:1.5px solid rgba(226,190,121,.45)!important;cursor:grab!important;user-select:none!important;touch-action:none!important;margin:0!important;}",
    ".arp-ab-stage{display:flex!important;flex-direction:row!important;align-items:center!important;gap:14px!important;flex:1!important;min-width:0!important;margin:0!important;padding:0!important;}",
    ".arp-ab-ring{position:relative!important;width:96px!important;height:96px!important;min-width:96px!important;min-height:96px!important;max-width:96px!important;max-height:96px!important;border-radius:24px!important;border:2.5px solid #edd19a!important;background:radial-gradient(circle at 35% 20%,#1b5e46,#041912)!important;box-shadow:0 10px 28px rgba(0,0,0,.38),0 0 24px var(--arp-glow,rgba(237,209,154,.45))!important;overflow:hidden!important;flex-shrink:0!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;padding:0!important;animation:arpMascotFloat 3.6s ease-in-out infinite!important;}",
    "#arpStageImg{width:92px!important;height:92px!important;min-width:92px!important;min-height:92px!important;max-width:92px!important;max-height:92px!important;object-fit:cover!important;object-position:center top!important;display:block!important;pointer-events:none!important;border-radius:21px!important;margin:0!important;padding:0!important;}",
    "#arpStageImg.arp-pop{animation:arpMoodPop 0.42s cubic-bezier(0.22,1,0.36,1)!important;}",
    ".arp-ab-meta{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:4px!important;min-width:0!important;flex:1!important;margin:0!important;padding:0!important;}",
    ".arp-ab-eyebrow{display:block!important;font:700 9.5px/1.2 'DM Sans',sans-serif!important;letter-spacing:.12em!important;text-transform:uppercase!important;color:#d8b373!important;margin:0!important;padding:0!important;}",
    ".arp-ab-title{display:block!important;font:700 20px/1.15 'Playfair Display',Georgia,serif!important;color:#fff8eb!important;margin:0!important;padding:0!important;}",
    ".arp-ab-pill{display:inline-flex!important;align-items:center!important;gap:6px!important;margin:2px 0 0 0!important;padding:4px 10px!important;border-radius:999px!important;background:rgba(6,33,24,.92)!important;border:1px solid rgba(226,190,121,.6)!important;font:600 10.5px/1.2 'DM Sans',sans-serif!important;color:#f4dca8!important;white-space:nowrap!important;}",
    ".arp-ab-pill::before{content:''!important;width:6px!important;height:6px!important;border-radius:50%!important;background:#4ade80!important;display:inline-block!important;flex-shrink:0!important;}",
    ".arp-ab-close{width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;max-width:32px!important;max-height:32px!important;border-radius:50%!important;border:1px solid rgba(237,209,154,.45)!important;background:rgba(255,255,255,.1)!important;color:#edd19a!important;cursor:pointer!important;font:700 18px/1 sans-serif!important;padding:0!important;margin:0!important;display:grid!important;place-items:center!important;flex-shrink:0!important;align-self:flex-start!important;}",
    ".arp-ab-close:hover{background:#edd19a!important;color:#07261c!important;}",
    ".arp-ab-bar{display:flex!important;flex-direction:row!important;align-items:center!important;gap:7px!important;width:100%!important;padding:9px 12px!important;background:#0a3024!important;border-bottom:1px solid rgba(216,179,115,.28)!important;overflow-x:auto!important;margin:0!important;}",
    ".arp-ab-btn{display:inline-flex!important;flex-direction:column!important;align-items:center!important;gap:3px!important;padding:5px 8px!important;border-radius:12px!important;border:1px solid rgba(237,209,154,.28)!important;background:rgba(255,255,255,.06)!important;color:#f7e7c4!important;font:600 9.5px/1.1 'DM Sans',sans-serif!important;cursor:pointer!important;white-space:nowrap!important;flex-shrink:0!important;margin:0!important;width:auto!important;height:auto!important;transition:transform .18s ease,background .18s ease!important;}",
    ".arp-ab-btn img{width:30px!important;height:30px!important;border-radius:50%!important;object-fit:cover!important;object-position:center top!important;border:1.5px solid rgba(237,209,154,.5)!important;display:block!important;pointer-events:none!important;}",
    ".arp-ab-btn:hover{transform:translateY(-2px)!important;background:rgba(237,209,154,.18)!important;}",
    ".arp-ab-btn.active{background:#edd19a!important;color:#062118!important;border-color:#edd19a!important;transform:translateY(-1px)!important;}",
    ".arp-ab-btn.active img{border-color:#062118!important;}",
    ".arp-u-feed{width:100%!important;padding:14px!important;height:275px!important;max-height:275px!important;overflow-y:auto!important;display:flex!important;flex-direction:column!important;gap:11px!important;background:#faf5eb!important;font:400 13px/1.55 'DM Sans',sans-serif!important;color:#142820!important;margin:0!important;}",
    ".arp-welcome-card{background:linear-gradient(155deg,#fffdf8 0%,#f6ead2 100%)!important;border:1.5px solid #d8b373!important;border-radius:18px!important;padding:14px!important;color:#142820!important;margin:0!important;}",
    ".arp-wc-kicker{display:block!important;font:700 9.5px/1.2 'DM Sans',sans-serif!important;letter-spacing:.12em!important;text-transform:uppercase!important;color:#8f6520!important;margin:0 0 4px 0!important;}",
    ".arp-welcome-card h4{margin:0 0 6px 0!important;font:700 17.5px/1.25 'Playfair Display',Georgia,serif!important;color:#07261c!important;}",
    ".arp-welcome-card p{margin:0 0 11px 0!important;font:400 12.5px/1.5 'DM Sans',sans-serif!important;color:#263c33!important;}",
    ".arp-help-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;width:100%!important;margin:0!important;padding:0!important;}",
    ".arp-help-tile{display:flex!important;align-items:center!important;gap:6px!important;width:100%!important;padding:7px 9px!important;margin:0!important;border-radius:11px!important;border:1px solid rgba(200,157,92,.6)!important;background:#ffffff!important;color:#07261c!important;font:600 11px/1.25 'DM Sans',sans-serif!important;text-align:left!important;cursor:pointer!important;}",
    ".arp-help-tile:hover{background:#07261c!important;color:#f4dca8!important;}",
    ".arp-speech-row{display:flex!important;align-items:flex-end!important;gap:8px!important;width:100%!important;margin:0!important;}",
    ".arp-msg-avatar{width:36px!important;height:36px!important;min-width:36px!important;border-radius:12px!important;border:1.5px solid #cfa55b!important;object-fit:cover!important;object-position:center top!important;background:#07261c!important;box-shadow:0 4px 10px rgba(6,33,24,.18)!important;flex-shrink:0!important;}",
    ".arp-speech{flex:1!important;min-width:0!important;background:#fffcf5!important;border:1px solid #dec089!important;border-left:3.5px solid #cfa55b!important;border-radius:16px 16px 16px 4px!important;padding:11px 13px!important;color:#142820!important;font:400 13px/1.55 'DM Sans',sans-serif!important;margin:0!important;}",
    ".arp-speech p{margin:0 0 6px 0!important;font:400 13px/1.5 'DM Sans',sans-serif!important;color:#142820!important;}",
    ".arp-speech p:last-child{margin-bottom:0!important;}",
    ".arp-speech ul{margin:4px 0 0 0!important;padding:0 0 0 16px!important;display:flex!important;flex-direction:column!important;gap:4px!important;}",
    ".arp-speech li{font:400 12.5px/1.45 'DM Sans',sans-serif!important;color:#1a3027!important;}",
    ".arp-speech a{color:#07261c!important;font-weight:700!important;text-decoration:underline!important;}",
    ".arp-speech-tag{display:block!important;font:700 9.5px/1.2 'DM Sans',sans-serif!important;letter-spacing:.11em!important;text-transform:uppercase!important;color:#8f6520!important;margin:0 0 5px 0!important;}",
    ".arp-user{align-self:flex-end!important;max-width:82%!important;background:#07261c!important;color:#fff8eb!important;border:1px solid rgba(216,179,115,.45)!important;border-radius:16px 16px 4px 16px!important;padding:9px 14px!important;font:400 13px/1.45 'DM Sans',sans-serif!important;margin:0!important;}",
    ".arp-product-hit{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;padding:8px 11px!important;margin-top:7px!important;border-radius:11px!important;background:#ffffff!important;border:1px solid rgba(200,157,92,.55)!important;text-decoration:none!important;color:#142820!important;font:400 12.5px/1.35 'DM Sans',sans-serif!important;}",
    ".arp-chips{display:flex!important;flex-direction:row!important;align-items:center!important;gap:6px!important;width:100%!important;padding:8px 12px 6px!important;background:#f8f1e3!important;border-top:1px solid rgba(207,165,91,.28)!important;overflow-x:auto!important;margin:0!important;}",
    ".arp-chips button{padding:5px 11px!important;border-radius:999px!important;border:1px solid rgba(200,157,92,.65)!important;background:#fffdf9!important;color:#07261c!important;font:600 11px/1.2 'DM Sans',sans-serif!important;cursor:pointer!important;white-space:nowrap!important;flex-shrink:0!important;margin:0!important;width:auto!important;height:auto!important;}",
    ".arp-chips button:hover{background:#07261c!important;color:#f3dca8!important;}",
    ".arp-form{display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important;width:100%!important;padding:10px 12px 12px!important;background:#fffdf9!important;border-top:1px solid rgba(200,157,92,.35)!important;margin:0!important;}",
    ".arp-form input{flex:1!important;min-width:0!important;width:auto!important;border-radius:999px!important;border:1.5px solid rgba(7,38,28,.2)!important;background:#faf5eb!important;padding:9px 14px!important;font:400 13px/1.2 'DM Sans',sans-serif!important;color:#07261c!important;margin:0!important;}",
    ".arp-form button{border-radius:999px!important;padding:9px 16px!important;background:linear-gradient(135deg,#f0d59c 0%,#cfa55b 100%)!important;color:#07261c!important;border:1px solid #b5893f!important;font:700 12px/1.2 'DM Sans',sans-serif!important;cursor:pointer!important;flex-shrink:0!important;margin:0!important;width:auto!important;height:auto!important;}"
  ].join("\n");

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "className") node.className = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (children) {
      children.forEach(function (c) {
        if (!c) return;
        if (typeof c === "string") node.appendChild(document.createTextNode(c));
        else node.appendChild(c);
      });
    }
    return node;
  }

  var catalog = null;
  async function getCatalog() {
    if (window.ARPIARES_STORE && typeof window.ARPIARES_STORE.getProducts === "function") {
      var storeList = window.ARPIARES_STORE.getProducts();
      if (Array.isArray(storeList) && storeList.length) {
        catalog = storeList;
        return catalog;
      }
    }
    if (Array.isArray(catalog) && catalog.length) return catalog;
    try {
      var r = await fetch("/api/products?limit=100");
      if (!r.ok) return [];
      var d = await r.json();
      catalog = Array.isArray(d) ? d : (d.products || []);
      return catalog;
    } catch (e) {
      return [];
    }
  }

  function inr(v) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(v || 0));
  }

  function buildProductCard(p) {
    var href = p._id ? "index.html?product=" + encodeURIComponent(p._id) + "#catalog" : "index.html#catalog";
    var stockTxt = typeof p.stock === "number" ? (p.stock > 0 ? "In stock (" + p.stock + ")" : "Out of stock") : "Available";
    var catName = (p.categoryId && p.categoryId.name) || p.category || "ARPIARES";
    var left = el("span", null, [
      el("strong", { text: String(p.name || "Product") }),
      " — " + String(catName) + " (" + stockTxt + ")"
    ]);
    var right = el("strong", { text: inr(p.price) });
    return el("a", { className: "arp-product-hit", href: href }, [left, right]);
  }

  function injectStyles() {
    var existing = document.getElementById("arpibot-inline-css");
    if (existing) existing.remove();
    var style = document.createElement("style");
    style.id = "arpibot-inline-css";
    style.textContent = INLINE_CSS;
    document.head.appendChild(style);
  }

  function makeMovable(dock, drawer, onTapDock) {
    var dragged = false;
    var activeEl = null;
    var activeHandle = null;
    var activePointerId = null;
    var captured = false;
    var startX = 0;
    var startY = 0;
    var origLeft = 0;
    var origTop = 0;

    function clampPosition(elNode, left, top) {
      var w = elNode.offsetWidth > 20 ? elNode.offsetWidth : (elNode.id === "arpUniversalDrawer" ? 430 : 320);
      var maxLeft = Math.max(8, window.innerWidth - w - 16);
      var h = elNode.offsetHeight > 20 ? elNode.offsetHeight : (elNode.id === "arpUniversalDrawer" ? 540 : 84);
      var maxTop = Math.max(8, window.innerHeight - h - 16);
      return {
        left: Math.min(Math.max(8, left), maxLeft),
        top: Math.min(Math.max(8, top), maxTop)
      };
    }

    function restoreSaved(elNode, key) {
      try {
        var raw = localStorage.getItem(key);
        if (!raw) return;
        var pos = JSON.parse(raw);
        if (typeof pos.left === "number" && typeof pos.top === "number") {
          var c = clampPosition(elNode, pos.left, pos.top);
          elNode.style.setProperty("right", "auto", "important");
          elNode.style.setProperty("bottom", "auto", "important");
          elNode.style.setProperty("left", c.left + "px", "important");
          elNode.style.setProperty("top", c.top + "px", "important");
        }
      } catch (e) {}
    }

    function attachDrag(handle, target, storageKey, isDock) {
      if (!handle || !target) return;
      handle.addEventListener("pointerdown", function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        if (e.target && e.target.closest("button.arp-ab-close, button#arpTipDismiss")) return;
        activeEl = target;
        activeHandle = handle;
        activePointerId = e.pointerId;
        dragged = false;
        captured = false;
        var rect = target.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
        target.dataset.storageKey = storageKey;
      });

      handle.addEventListener("pointermove", function (e) {
        if (!activeEl || activeEl !== target) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (!dragged && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
          dragged = true;
          target.style.setProperty("right", "auto", "important");
          target.style.setProperty("bottom", "auto", "important");
          target.style.setProperty("left", origLeft + "px", "important");
          target.style.setProperty("top", origTop + "px", "important");
          if (!captured && activeHandle && activeHandle.setPointerCapture) {
            try {
              activeHandle.setPointerCapture(activePointerId);
              captured = true;
            } catch (err) {}
          }
        }
        if (!dragged) return;
        var c = clampPosition(target, origLeft + dx, origTop + dy);
        target.style.setProperty("left", c.left + "px", "important");
        target.style.setProperty("top", c.top + "px", "important");
      });

      function finishPointer() {
        if (activeEl !== target) return;
        var wasDrag = dragged;
        if (captured && activeHandle && activeHandle.releasePointerCapture) {
          try { activeHandle.releasePointerCapture(activePointerId); } catch (err) {}
        }
        if (wasDrag && target.dataset.storageKey) {
          try {
            localStorage.setItem(target.dataset.storageKey, JSON.stringify({
              left: parseFloat(target.style.left),
              top: parseFloat(target.style.top)
            }));
          } catch (err) {}
        } else if (!wasDrag && isDock && typeof onTapDock === "function") {
          onTapDock();
        }
        activeEl = null;
        activeHandle = null;
        captured = false;
        setTimeout(function () { dragged = false; }, 40);
      }

      handle.addEventListener("pointerup", finishPointer);
      handle.addEventListener("pointercancel", finishPointer);
    }

    restoreSaved(dock, "arpibot_dock_pos_v3");
    restoreSaved(drawer, "arpibot_drawer_pos_v3");
    attachDrag(dock, dock, "arpibot_dock_pos_v3", true);
    var head = drawer.querySelector(".arp-ab-head");
    attachDrag(head, drawer, "arpibot_drawer_pos_v3", false);
  }

  function init() {
    if (document.getElementById("arpBotDock")) return;
    injectStyles();

    var currentMood = "welcome";

    var tipDismiss = el("button", { id: "arpTipDismiss", type: "button", "aria-label": "Dismiss tip", text: "×" });
    var tipEyebrow = el("span", { className: "arp-tip-eyebrow" }, ["✦ ARPIARES Mascot"]);
    var tipTitle = el("strong", { text: "Chat with ArpiBot!" });
    var tipSub = el("span", { text: "Tap to see all live expressions & ask about gifts, 3D views, or orders." });
    var tip = el("div", { id: "arpChatBubbleTip" }, [tipDismiss, tipEyebrow, tipTitle, tipSub]);

    var orbImg = el("img", { src: "images/arpibot/welcome.png", alt: "ArpiBot Mascot" });
    var orb = el("button", { id: "arpUniversalOrb", type: "button", "aria-label": "Open ArpiBot Assistant" }, [orbImg]);
    var dock = el("div", { id: "arpBotDock" }, [tip, orb]);

    var img = el("img", { id: "arpStageImg", src: "images/arpibot/welcome.png", alt: "ArpiBot Expression" });
    var ring = el("div", { className: "arp-ab-ring" }, [img]);
    var eyebrow = el("span", { className: "arp-ab-eyebrow", text: "✦ ARPIARES Live Mascot" });
    var title = el("span", { className: "arp-ab-title", text: "ArpiBot" });
    var pill = el("span", { id: "arpStagePill", className: "arp-ab-pill", text: "Online • Ready to help" });
    var meta = el("div", { className: "arp-ab-meta" }, [eyebrow, title, pill]);
    var stage = el("div", { className: "arp-ab-stage" }, [ring, meta]);
    var closeBtn = el("button", { id: "arpDrawerClose", className: "arp-ab-close", type: "button", "aria-label": "Close ArpiBot", text: "×" });
    var head = el("div", { className: "arp-ab-head" }, [stage, closeBtn]);

    // Visual Expression Gallery Strip with real mini-portraits
    var bar = el("div", { id: "arpMoodBar", className: "arp-ab-bar" }, MOODS.map(function (k) {
      var thumb = el("img", { src: STATES[k].img, alt: STATES[k].label });
      var lbl = el("span", { text: STATES[k].label });
      return el("button", {
        type: "button",
        className: k === "welcome" ? "arp-ab-btn active" : "arp-ab-btn",
        "data-mood": k,
        title: "See ArpiBot " + STATES[k].label + " expression"
      }, [thumb, lbl]);
    }));

    var tilesGrid = el("div", { className: "arp-help-grid" }, HELP_TILES.map(function (t) {
      return el("button", { type: "button", className: "arp-help-tile", "data-q": t.q, text: t.label });
    }));
    var welcomeCard = el("div", { className: "arp-welcome-card" }, [
      el("span", { className: "arp-wc-kicker", text: "✦ Interactive Mascot Concierge" }),
      el("h4", { text: "Hi! I'm ArpiBot — talk to me!" }),
      el("p", { text: "Tap any of my expressions above to see me react, or ask me anything about products, budget gifts, 3D Showroom, COD, or orders:" }),
      tilesGrid
    ]);

    var feed = el("div", { id: "arpFeed", className: "arp-u-feed" }, [welcomeCard]);
    var chips = el("div", { className: "arp-chips" }, PROMPTS.map(function (p) {
      return el("button", { type: "button", "data-q": p.q, text: p.label });
    }));
    var input = el("input", {
      id: "arpInput",
      type: "text",
      placeholder: "Chat with ArpiBot (try 'hi', 'gifts under 1500', '3D')…",
      autocomplete: "off"
    });
    var sendBtn = el("button", { type: "submit", text: "Send" });
    var form = el("form", { id: "arpForm", className: "arp-form" }, [input, sendBtn]);
    var drawer = el("div", {
      id: "arpUniversalDrawer",
      role: "dialog",
      "aria-label": "ArpiBot Store Assistant"
    }, [head, bar, feed, chips, form]);

    document.body.appendChild(dock);
    document.body.appendChild(drawer);

    function syncWelcomeVisibility() {
      var splash = document.getElementById("arp-welcome-splash");
      var splashActive = splash && !splash.classList.contains("fade-out");
      dock.style.setProperty("display", splashActive ? "none" : "flex", "important");
      if (splashActive) drawer.classList.remove("is-open");
    }
    syncWelcomeVisibility();
    new MutationObserver(syncWelcomeVisibility).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"]
    });

    function setMood(k) {
      var key = STATES[k] ? k : "welcome";
      currentMood = key;
      var s = STATES[key];
      img.classList.remove("arp-pop");
      void img.offsetWidth;
      img.src = s.img;
      img.classList.add("arp-pop");
      orbImg.src = s.img;
      pill.textContent = s.pill;
      ring.style.setProperty("--arp-glow", s.glow || "#e5c17b");
      bar.querySelectorAll(".arp-ab-btn").forEach(function (b) {
        b.classList.toggle("active", b.dataset.mood === key);
      });
    }

    function toggle(open) {
      var show = typeof open === "boolean" ? open : !drawer.classList.contains("is-open");
      drawer.classList.toggle("is-open", show);
      if (show) {
        tip.style.setProperty("display", "none", "important");
        setMood("welcome");
        setTimeout(function () { input.focus(); }, 60);
      }
    }

    makeMovable(dock, drawer, function () { toggle(); });

    tipDismiss.addEventListener("click", function (e) {
      e.stopPropagation();
      tip.style.setProperty("display", "none", "important");
    });

    orb.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });

    closeBtn.addEventListener("click", function () {
      setMood("bye");
      setTimeout(function () { drawer.classList.remove("is-open"); }, 420);
    });

    // Live expression reaction while typing
    input.addEventListener("input", function () {
      if (input.value.trim().length > 0 && currentMood !== "thinking") {
        setMood("thinking");
      }
    });

    async function sayStreaming(tag, text, moodKey, extraNodes) {
      var mood = STATES[moodKey] ? moodKey : "happy";
      setMood(mood);

      var avatar = el("img", {
        className: "arp-msg-avatar",
        src: STATES[mood].img,
        alt: STATES[mood].label
      });
      var pNode = el("p");
      var bubble = el("div", { className: "arp-speech" }, [
        el("span", { className: "arp-speech-tag", text: tag }),
        pNode
      ]);
      var row = el("div", { className: "arp-speech-row" }, [avatar, bubble]);
      feed.appendChild(row);
      feed.scrollTop = feed.scrollHeight;

      var words = String(text || "").split(/(\s+)/);
      var built = "";
      for (var w = 0; w < words.length; w++) {
        built += words[w];
        pNode.textContent = built + "▋";
        feed.scrollTop = feed.scrollHeight;
        if (w % 2 === 0) {
          await new Promise(function (res) { setTimeout(res, 18); });
        }
      }
      pNode.textContent = built;

      if (Array.isArray(extraNodes)) {
        extraNodes.forEach(function (n) { bubble.appendChild(n); });
      }
      feed.scrollTop = feed.scrollHeight;
    }

    function say(tag, bodyNodes, moodKey) {
      var mood = STATES[moodKey] ? moodKey : currentMood;
      var avatar = el("img", {
        className: "arp-msg-avatar",
        src: STATES[mood].img,
        alt: STATES[mood].label
      });
      var bubble = el("div", { className: "arp-speech" }, [
        el("span", { className: "arp-speech-tag", text: tag })
      ].concat(bodyNodes));
      var row = el("div", { className: "arp-speech-row" }, [avatar, bubble]);
      feed.appendChild(row);
      feed.scrollTop = feed.scrollHeight;
    }

    // Clicking any expression in the strip shows the mascot + speaks in character
    bar.querySelectorAll(".arp-ab-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = b.dataset.mood;
        setMood(m);
        sayStreaming("ArpiBot • " + STATES[m].label + " Mood", STATES[m].line, m);
      });
    });

    function detectMoodFromText(text) {
      var l = String(text || "").toLowerCase().trim();
      if (/\b(bye|goodbye|see ya|see you|cya|good night|tata|ttyl)\b/.test(l)) return "bye";
      if (/\b(sorry|apologize|return|refund|exchange|damage|damaged|broken|wrong|cancel|mistake)\b/.test(l)) return "sorry";
      if (/\b(sad|unhappy|upset|disappointed|bad|worst|problem|issue|complaint|human|agent|support)\b/.test(l)) return "sad";
      if (/\b(confused|huh|unclear|clarify|dont understand|don't understand)\b/.test(l) || l.length < 2 || /^[^a-z0-9]+$/i.test(l)) return "confused";
      if (/\b(wink|winking|tip|secret|deal|discount|offer|3d|showroom|virtual|turntable)\b/.test(l)) return "winking";
      if (/\b(working|track|order|status|account|login|profile|address|cart|bag|checkout)\b/.test(l)) return "working";
      if (/\b(thinking|think|hmm|compare|which one|decide)\b/.test(l)) return "thinking";
      if (/\b(explaining|explain|policy|policies|ship|shipping|deliver|delivery|pay|payment|upi|cod|warranty|guarantee)\b/.test(l)) return "explaining";
      if (/\b(excited|wow|gift|gifts|under|below|budget|recommend|suggest|best|top|trending|watch|earbuds|perfume|lamp|shoes|speaker|backpack)\b/.test(l)) return "excited";
      if (/\b(helping|help|find|search|show|catalog|categories|browse)\b/.test(l)) return "helping";
      if (/\b(hi|hello|hey|namaste|yo|good morning|good evening|welcome)\b/.test(l)) return "welcome";
      if (/\b(happy|thank|thanks|thx|love|awesome|great|nice|cool|perfect|glad)\b/.test(l)) return "happy";
      return null;
    }

    async function ask(raw) {
      var q = String(raw || "").trim();
      if (!q) return;
      feed.appendChild(el("div", { className: "arp-user", text: q }));
      feed.scrollTop = feed.scrollHeight;
      setMood("thinking");

      var typingRow = el("div", { className: "arp-speech-row" }, [
        el("img", { className: "arp-msg-avatar", src: STATES.thinking.img, alt: "Thinking" }),
        el("div", { className: "arp-speech" }, [
          el("span", { className: "arp-speech-tag", text: "ArpiBot • Thinking…" }),
          el("p", { text: "Checking ARPIARES catalog, policies & live store details…" })
        ])
      ]);
      feed.appendChild(typingRow);
      feed.scrollTop = feed.scrollHeight;

      var INTENT_MOOD = {
        greeting: "welcome",
        welcome: "welcome",
        product_search: "excited",
        recommendation: "excited",
        catalog: "helping",
        store_policy: "explaining",
        policy: "explaining",
        order_tracking: "working",
        order: "working",
        general_question: "winking",
        general_knowledge: "winking",
        general: "helping",
        feedback: "happy",
        review: "happy",
        support: "sad",
        complaint: "sad",
        escalation: "sad",
        out_of_scope: "confused",
        clarify: "confused",
        blocked: "sorry",
        error: "sorry"
      };

      var TRACK_B_HOST = "https://" + ["track-b-ai-architecture", "onrender", "com"].join(".");
      var endpoints = [];
      if (window.location.port === "5055" || window.location.hostname.includes("arpibot")) {
        endpoints.push(window.location.origin + "/api/chat");
      } else {
        endpoints.push("http://localhost:5055/api/chat");
        endpoints.push(TRACK_B_HOST + "/api/chat");
      }

      var token = localStorage.getItem("token") || localStorage.getItem("arpibot_jwt") || "";
      var headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = "Bearer " + token;

      for (var i = 0; i < endpoints.length; i++) {
        try {
          var ctrl = new AbortController();
          var timer = setTimeout(function () { ctrl.abort(); }, 6000);
          var resp = await fetch(endpoints[i], {
            method: "POST",
            headers: headers,
            body: JSON.stringify({ message: q }),
            signal: ctrl.signal
          });
          clearTimeout(timer);
          var data = await resp.json();

          if (resp.ok && data && data.success && data.result) {
            typingRow.remove();
            var intent = data.result.intent || "store_policy";
            var detected = detectMoodFromText(q);
            var rawMood = String(data.result.mood || "").toLowerCase().trim();
            var mood = detected || (STATES[rawMood] && rawMood !== "happy" ? rawMood : (INTENT_MOOD[intent] || rawMood || "happy"));
            var extraNodes = [];

            var sources = Array.isArray(data.retrievedSources) ? data.retrievedSources : [];
            var productHits = sources.filter(function (s) { return s.type === "product" && s.score > 0.35; });
            if (productHits.length && intent === "product_search") {
              productHits.slice(0, 3).forEach(function (src) {
                var meta = src.metadata || {};
                extraNodes.push(buildProductCard({
                  _id: meta._id || src.id || "",
                  name: src.title,
                  category: meta.category || "ARPIARES",
                  price: meta.price_inr || 0,
                  stock: typeof meta.stock === "number" ? meta.stock : 5
                }));
              });
            }

            if (intent === "order_tracking") {
              extraNodes.push(el("p", null, [
                "View full timeline on ",
                el("a", { href: "profile.html", text: "My Orders & Tracking" }),
                "."
              ]));
            }

            if (Array.isArray(data.result.suggested_chips) && data.result.suggested_chips.length) {
              chips.innerHTML = "";
              data.result.suggested_chips.forEach(function (chipText) {
                var b = el("button", { type: "button", "data-q": chipText, text: chipText });
                b.addEventListener("click", function () { ask(chipText); });
                chips.appendChild(b);
              });
            }

            var badge = data.cached ? "ArpiBot AI • Cached" : "ArpiBot AI • Live";
            await sayStreaming(badge, data.result.reply, mood, extraNodes);
            return;
          }
        } catch (err) {
          // Try next endpoint or local generative mascot
        }
      }

      // Expressive Local Generative Mascot Response
      typingRow.remove();
      var l = q.toLowerCase();
      var items = await getCatalog();

      if (/\b(bye|goodbye|see ya|see you|later|cya|good night|tata|ttyl)\b/.test(l)) {
        await sayStreaming("ArpiBot • Goodbye", "Bye for now! Remember, your saved collection will be waiting whenever you're back. 👋✨", "bye");
        return;
      }
      if (/\b(hi|hello|hey|namaste|yo|good morning|good evening|welcome)\b/.test(l)) {
        await sayStreaming("ArpiBot • Welcome", "Hey there! ✨ I'm ArpiBot, your ARPIARES shopping companion. Want me to hunt down a luxury gift, open the 3D Showroom, or check delivery perks?", "welcome");
        return;
      }
      if (/\b(happy|thank|thanks|thx|awesome|love|great|nice|cool|good|perfect|glad)\b/.test(l) && l.split(/\s+/).length <= 7) {
        await sayStreaming("ArpiBot • Happy", "Aww, you just made my day! Let me know anytime you want more curated picks or help with your bag. 💛", "happy");
        return;
      }
      if (/\b(wink|winking|3d|showroom|virtual|turntable|tip|secret|deal|discount)\b/.test(l)) {
        await sayStreaming("ArpiBot • Pro Tip", "Ooh, you'll love this—click ✦ 3D Showroom in the top header to step inside our 360° virtual boutique and orbit around illuminated pedestals!", "winking");
        return;
      }

      var budgetMatch = l.match(/(?:under|below|less than|within|budget)\s*(?:rs.?|inr|₹)?\s*(\d+)/);
      if (budgetMatch) {
        var maxP = Number(budgetMatch[1]);
        var matches = items.filter(function (p) { return Number(p.price || 0) <= maxP; });
        if (matches.length) {
          await sayStreaming(
            "ArpiBot • Excited",
            "Found " + matches.length + " handpicked item(s) under " + inr(maxP) + " for you!",
            "excited",
            matches.slice(0, 3).map(buildProductCard)
          );
        } else {
          await sayStreaming("ArpiBot • Sorry", "No items are currently listed under " + inr(maxP) + ". Try a slightly higher budget or browse all collections on Home!", "sorry");
        }
        return;
      }

      if (/return|refund|exchange|warrant|damage/.test(l)) {
        await sayStreaming("ArpiBot • Explaining", "ARPIARES offers 7-day easy returns & refunds on unused items in original packaging, plus a 1-year warranty against manufacturing defects.", "explaining");
        return;
      }
      if (/ship|deliver|cod|payment|upi/.test(l)) {
        await sayStreaming("ArpiBot • Explaining", "Enjoy complimentary doorstep delivery above ₹999 (₹79 below ₹999). We accept UPI, Cards, Net Banking, and Cash on Delivery (COD) across India!", "explaining");
        return;
      }
      if (/track|order/.test(l)) {
        await sayStreaming("ArpiBot • Working", "You can track your live order across Pending → Confirmed → Shipped → Delivered anytime.", "working", [
          el("p", null, ["Open ", el("a", { href: "profile.html", text: "My Orders & Tracking" }), "."])
        ]);
        return;
      }
      if (/help|support|problem|issue|sad|bad/.test(l)) {
        await sayStreaming("ArpiBot • Support", "I'm right here to help! Reach ARPIARES Care at +91 8438358104 or arpitagigabyte@gmail.com (Mon–Sat, 10 AM–7 PM IST).", "sad");
        return;
      }

      if (l.length < 3 || /^[^a-z0-9]+$/i.test(l)) {
        await sayStreaming("ArpiBot • Clarify", "Hmm, I didn't quite catch that! Could you tell me what you're looking for—like 'gifts under ₹1500', 'watches', or '3D Showroom'?", "confused");
        return;
      }

      // Keyword product search
      var kws = l.replace(/[^\w\s]/g, " ").split(/\s+/).filter(function (w) {
        return w.length > 2 && ["show", "the", "for", "and", "with", "what", "are", "your", "have", "some", "gift", "ideas", "top", "products", "categories"].indexOf(w) === -1;
      });
      var kwHits = kws.length ? items.filter(function (p) {
        var hay = (p.name + " " + (p.description || "") + " " + ((p.categoryId && p.categoryId.name) || "")).toLowerCase();
        return kws.some(function (k) { return hay.indexOf(k) !== -1; });
      }) : [];

      if (kws.length && !kwHits.length) {
        await sayStreaming(
          "ArpiBot • Clarify",
          "Hmm, I didn't spot an exact match for '" + kws.join(" ") + "'—here are some of our favorite pieces instead!",
          "confused",
          items.slice(0, 3).map(buildProductCard)
        );
        return;
      }

      if (kwHits.length) {
        await sayStreaming(
          "ArpiBot • Excited",
          "Here are the best matches I found for you:",
          "excited",
          kwHits.slice(0, 3).map(buildProductCard)
        );
        return;
      }

      if (items.length) {
        await sayStreaming(
          "ArpiBot • Helping",
          "Here are our top ARPIARES picks ready to explore:",
          "helping",
          items.slice(0, 3).map(buildProductCard)
        );
      } else {
        await sayStreaming("ArpiBot • Clarify", "Ask me about gifts under ₹1500, free shipping above ₹999, 3D Showroom, COD, 7-day returns, or order tracking!", "confused");
      }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value;
      input.value = "";
      ask(v);
    });

    drawer.querySelectorAll("[data-q]").forEach(function (c) {
      c.addEventListener("click", function () { ask(c.dataset.q); });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
