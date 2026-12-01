(function () {
  const SESSION_KEY = "arpiares_chat_session";
  const LOCAL_HISTORY_KEY = "arpiares_chat_history";

  const MASCOT_STATES = {
    welcome:    { img: "images/arpibot/welcome.png",    label: "Welcome" },
    helping:    { img: "images/arpibot/helping.png",    label: "Helping" },
    thinking:   { img: "images/arpibot/thinking.png",   label: "Thinking" },
    explaining: { img: "images/arpibot/explaining.png", label: "Explaining" },
    happy:      { img: "images/arpibot/happy.png",      label: "Happy" },
    excited:    { img: "images/arpibot/excited.png",    label: "Excited" },
    winking:    { img: "images/arpibot/winking.png",    label: "Pro Tip" },
    working:    { img: "images/arpibot/working.png",    label: "Working" },
    confused:   { img: "images/arpibot/confused.png",   label: "Clarify" },
    sorry:      { img: "images/arpibot/sorry.png",      label: "Sorry" },
    sad:        { img: "images/arpibot/sad.png",        label: "Support" },
    bye:        { img: "images/arpibot/bye.png",        label: "Bye" }
  };

  let cachedCatalog = null;
  let cachedCategories = null;
  let isStreaming = false;
  let currentMood = "welcome";

  function getSessionId() {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = "chat_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  }

  function resetSessionId() {
    const id = "chat_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    localStorage.setItem(SESSION_KEY, id);
    localStorage.removeItem(LOCAL_HISTORY_KEY);
    return id;
  }

  function getLocalHistory() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_HISTORY_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveLocalHistory(messages) {
    try {
      localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(messages.slice(-30)));
    } catch {}
  }

  function escapeChatHTML(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBotText(value) {
    return escapeChatHTML(value)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  function setCareMood(moodKey) {
    const key = MASCOT_STATES[moodKey] ? moodKey : "welcome";
    currentMood = key;
    const state = MASCOT_STATES[key];
    const headerImg = document.getElementById("care-mascot-img");
    const toggleImg = document.getElementById("care-toggle-mascot");
    const moodBadge = document.getElementById("care-mood-label");
    if (headerImg) {
      headerImg.src = state.img;
      headerImg.alt = "ArpiBot " + state.label;
    }
    if (toggleImg) {
      toggleImg.src = state.img;
    }
    if (moodBadge) {
      moodBadge.textContent = "✦ " + state.label + " · Generative AI";
    }
  }

  async function ensureCatalogLoaded() {
    if (window.ARPIARES_STORE?.getProducts) {
      const prods = window.ARPIARES_STORE.getProducts();
      if (Array.isArray(prods) && prods.length) {
        cachedCatalog = prods;
        cachedCategories = window.ARPIARES_STORE.getCategories?.() || [];
        return { products: cachedCatalog, categories: cachedCategories };
      }
    }
    if (Array.isArray(cachedCatalog) && cachedCatalog.length) {
      return { products: cachedCatalog, categories: cachedCategories || [] };
    }
    try {
      const [pRes, cRes] = await Promise.all([
        typeof apiRequest === "function" ? apiRequest("/api/products?limit=100") : fetch("/api/products?limit=100").then(r => r.json()),
        typeof apiRequest === "function" ? apiRequest("/api/categories") : fetch("/api/categories").then(r => r.json())
      ]);
      cachedCatalog = pRes.products || [];
      cachedCategories = cRes.categories || [];
    } catch {
      cachedCatalog = cachedCatalog || [];
      cachedCategories = cachedCategories || [];
    }
    return { products: cachedCatalog, categories: cachedCategories };
  }

  function makeCareMovable(toggleBtn, drawer, onTapToggle) {
    let dragged = false;
    let activeEl = null;
    let activeHandle = null;
    let activePointerId = null;
    let captured = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    function clampPosition(elNode, left, top) {
      const w = elNode.offsetWidth > 20 ? elNode.offsetWidth : (elNode.id === "chat-widget-drawer" ? 390 : 220);
      const maxLeft = Math.max(8, window.innerWidth - w - 12);
      const h = elNode.offsetHeight > 20 ? elNode.offsetHeight : (elNode.id === "chat-widget-drawer" ? 500 : 56);
      const maxTop = Math.max(8, window.innerHeight - h - 12);
      return {
        left: Math.min(Math.max(8, left), maxLeft),
        top: Math.min(Math.max(8, top), maxTop)
      };
    }

    function restoreSaved(elNode, key) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return;
        const pos = JSON.parse(raw);
        if (typeof pos.left === "number" && typeof pos.top === "number") {
          const c = clampPosition(elNode, pos.left, pos.top);
          elNode.style.right = "auto";
          elNode.style.bottom = "auto";
          elNode.style.left = c.left + "px";
          elNode.style.top = c.top + "px";
        }
      } catch {}
    }

    function attachDrag(handle, target, storageKey, isToggle) {
      if (!handle || !target) return;
      handle.style.touchAction = "none";
      handle.style.cursor = "grab";

      handle.addEventListener("pointerdown", e => {
        if (e.button !== undefined && e.button !== 0) return;
        if (e.target.closest("button.chat-header-btn")) return;
        activeEl = target;
        activeHandle = handle;
        activePointerId = e.pointerId;
        dragged = false;
        captured = false;
        const rect = target.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
        target.dataset.careStorageKey = storageKey;
      });

      handle.addEventListener("pointermove", e => {
        if (!activeEl || activeEl !== target) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!dragged && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
          dragged = true;
          target.style.right = "auto";
          target.style.bottom = "auto";
          target.style.left = origLeft + "px";
          target.style.top = origTop + "px";
          if (!captured && activeHandle.setPointerCapture) {
            try {
              activeHandle.setPointerCapture(activePointerId);
              captured = true;
            } catch {}
          }
        }
        if (!dragged) return;
        const c = clampPosition(target, origLeft + dx, origTop + dy);
        target.style.left = c.left + "px";
        target.style.top = c.top + "px";
      });

      function finishPointer() {
        if (activeEl !== target) return;
        const wasDrag = dragged;
        if (captured && activeHandle.releasePointerCapture) {
          try { activeHandle.releasePointerCapture(activePointerId); } catch {}
        }
        if (wasDrag && target.dataset.careStorageKey) {
          try {
            localStorage.setItem(target.dataset.careStorageKey, JSON.stringify({
              left: parseFloat(target.style.left),
              top: parseFloat(target.style.top)
            }));
          } catch {}
        } else if (!wasDrag && isToggle && typeof onTapToggle === "function") {
          onTapToggle();
        }
        activeEl = null;
        activeHandle = null;
        captured = false;
        setTimeout(() => { dragged = false; }, 40);
      }

      handle.addEventListener("pointerup", finishPointer);
      handle.addEventListener("pointercancel", finishPointer);
    }

    restoreSaved(toggleBtn, "arpiares_care_toggle_pos_v1");
    restoreSaved(drawer, "arpiares_care_drawer_pos_v1");
    attachDrag(toggleBtn, toggleBtn, "arpiares_care_toggle_pos_v1", true);
    const header = drawer.querySelector(".chat-drawer-header");
    attachDrag(header, drawer, "arpiares_care_drawer_pos_v1", false);
  }

  function ensureWidgetDOM() {
    let toggleBtn = document.getElementById("chat-widget-toggle");
    if (!toggleBtn) {
      toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.id = "chat-widget-toggle";
      toggleBtn.className = "concierge-dock";
      toggleBtn.innerHTML =
        '<img id="care-toggle-mascot" src="images/arpibot/welcome.png" alt="ArpiBot" style="width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:center top;border:1.5px solid #e5c17b;flex-shrink:0;">' +
        '<span class="concierge-text"><b>ARPIARES Care AI</b><small>Drag or tap · Live Mascot</small></span>';
      document.body.appendChild(toggleBtn);
    }

    let drawer = document.getElementById("chat-widget-drawer");
    if (!drawer || !document.getElementById("care-mascot-img")) {
      if (drawer) drawer.remove();
      drawer = document.createElement("aside");
      drawer.id = "chat-widget-drawer";
      drawer.className = "chat-drawer";
      drawer.setAttribute("aria-hidden", "true");
      drawer.innerHTML =
        '<div class="chat-drawer-header" title="Drag to move ARPIARES Care">' +
          '<div style="display:flex;align-items:center;gap:10px;min-width:0;">' +
            '<img id="care-mascot-img" src="images/arpibot/welcome.png" alt="ArpiBot" style="width:46px;height:46px;border-radius:14px;object-fit:cover;object-position:center top;border:2px solid #e5c17b;background:#041912;flex-shrink:0;">' +
            '<div style="min-width:0;">' +
              '<strong>ARPIARES Care · AI</strong>' +
              '<small id="care-mood-label">✦ Welcome · Generative AI</small>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;align-items:center;">' +
            '<button type="button" class="chat-header-btn" id="chat-open-review" title="Leave a product or website review">★ Review</button>' +
            '<button type="button" class="chat-header-btn" id="chat-widget-new">New</button>' +
            '<button type="button" class="chat-header-btn" id="chat-widget-close">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="chat-review-panel hidden" id="chat-review-panel">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><b style="font-size:12px;color:var(--green);">Share Product or Website Review ✨</b><button type="button" class="text-button small" id="chat-close-review">Close</button></div>' +
          '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<select id="care-fb-category" style="flex:1;padding:6px 8px;border:1px solid var(--line);border-radius:8px;font-size:11.5px;background:#fff;"><option value="Product">Product Review</option><option value="Website">Website Experience</option><option value="Delivery">Delivery Service</option><option value="Support">Customer Support</option></select>' +
            '<select id="care-fb-rating" style="width:92px;padding:6px 8px;border:1px solid var(--line);border-radius:8px;font-size:11.5px;background:#fff;"><option value="5">★★★★★ (5)</option><option value="4">★★★★☆ (4)</option><option value="3">★★★☆☆ (3)</option><option value="2">★★☆☆☆ (2)</option><option value="1">★☆☆☆☆ (1)</option></select>' +
          '</div>' +
          '<textarea id="care-fb-comment" rows="2" placeholder="Tell us what you loved or how we can improve…" style="width:100%;padding:7px 9px;border:1px solid var(--line);border-radius:8px;font-size:12px;background:#fff;margin-bottom:6px;"></textarea>' +
          '<button type="button" class="add-button" id="care-fb-submit" style="width:100%;padding:7px;">Submit Review →</button>' +
          '<p id="care-fb-status" style="font-size:11px;margin:4px 0 0;color:var(--green);"></p>' +
        '</div>' +
        '<div class="chat-drawer-body" id="chat-widget-messages"></div>' +
        '<form class="chat-drawer-form" id="chat-widget-form"><input type="text" id="chat-widget-input" placeholder="Chat with ArpiBot AI (drag header to move)…" required autocomplete="off"><button type="submit" id="chat-widget-send">Send</button></form>';
      document.body.appendChild(drawer);
    }
  }

  function renderProductCards(products) {
    if (!Array.isArray(products) || !products.length) return "";
    return (
      '<div class="chat-products" style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">' +
      products.slice(0, 3).map(p => {
        const name = escapeChatHTML(p.name || p.title || "ARPIARES Item");
        const price = p.price != null ? "₹" + Number(p.price).toLocaleString("en-IN") : "";
        const category = p.category ? " · " + escapeChatHTML(p.category) : "";
        const pid = p._id ? String(p._id) : "";
        const actions = pid
          ? '<div style="display:flex;gap:6px;margin-top:6px;">' +
              '<button type="button" class="add-button" style="padding:4px 9px;font-size:10.5px;" data-add="' + escapeChatHTML(pid) + '">＋ Add to Bag</button>' +
              '<button type="button" class="add-button" style="padding:4px 9px;font-size:10.5px;background:#06271d;color:#edd19a;" data-open-3d="' + escapeChatHTML(pid) + '">✦ 3D View</button>' +
            '</div>'
          : "";
        return (
          '<div style="padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:#fafaf8;font-size:12px;">' +
            '<div style="font-weight:600;color:#1f2937;">' + name + '</div>' +
            '<div style="color:var(--green);font-weight:600;margin-top:2px;">' + price + '<span style="color:#6b7280;font-weight:400;">' + category + '</span></div>' +
            actions +
          '</div>'
        );
      }).join("") +
      '</div>'
    );
  }

  function renderMessages(messages) {
    const body = document.getElementById("chat-widget-messages");
    if (!body) return;

    const welcomeCard =
      '<div class="chat-msg bot">' +
        '<p>✨ Hi! I\'m your <b>ARPIARES Care AI</b> mascot—my expressions react to our chat! Ask me for gifts under your budget, 3D Showroom picks, order tracking, or policies.</p>' +
        '<div class="quick-chips">' +
          '<button type="button" class="quick-chip" data-quick-ask="Suggest a luxury gift under ₹2000">Gifts under ₹2000</button>' +
          '<button type="button" class="quick-chip" data-quick-ask="What are your top trending pieces?">Trending Picks</button>' +
          '<button type="button" class="quick-chip" data-quick-ask="What are your shipping and delivery times?">Delivery Time</button>' +
          '<button type="button" class="quick-chip" data-quick-ask="What is your 7-day return and warranty policy?">Returns &amp; Warranty</button>' +
          '<button type="button" class="quick-chip" id="chip-open-review">★ Leave a Review</button>' +
        '</div>' +
      '</div>';

    if (!messages || !messages.length) {
      body.innerHTML = welcomeCard;
      return;
    }

    body.innerHTML = welcomeCard + messages.map((m, idx) => {
      const roleClass = m.role === "user" ? "user" : (m.role === "admin" ? "admin" : "bot");
      let badge = "";
      let feedbackBar = "";
      let closingNote = "";
      let productCards = "";
      let followUps = "";
      let avatarHTML = "";

      if (m.role === "assistant") {
        const mood = MASCOT_STATES[m.mood] ? m.mood : "happy";
        avatarHTML = '<img src="' + MASCOT_STATES[mood].img + '" alt="' + MASCOT_STATES[mood].label + '" style="width:26px;height:26px;border-radius:8px;object-fit:cover;object-position:center top;border:1px solid #cfa55b;vertical-align:middle;margin-right:6px;">';
        const intentLabel = m.intent ? escapeChatHTML(m.intent.replace(/_/g, " ")) : MASCOT_STATES[mood].label;
        badge = '<span class="chat-badge grounded">' + avatarHTML + '✨ ' + intentLabel + '</span>';
        productCards = renderProductCards(m.products);

        if (Array.isArray(m.followUps) && m.followUps.length && idx === messages.length - 1) {
          followUps =
            '<div class="quick-chips" style="margin-top:8px;">' +
              m.followUps.map(q => '<button type="button" class="quick-chip" data-quick-ask="' + escapeChatHTML(q) + '">' + escapeChatHTML(q) + '</button>').join("") +
            '</div>';
        }

        const upActive = m.feedback === "up" ? "active" : "";
        const downActive = m.feedback === "down" ? "active" : "";
        feedbackBar =
          '<div class="chat-feedback-bar">' +
            '<span>Helpful?</span>' +
            '<button type="button" class="fb-btn ' + upActive + '" data-chat-fb="up" data-msg-idx="' + idx + '">👍</button>' +
            '<button type="button" class="fb-btn ' + downActive + '" data-chat-fb="down" data-msg-idx="' + idx + '">👎</button>' +
          '</div>';
        closingNote = '<small class="chat-closing">ARPIARES Care AI · <a href="care.html" class="chat-feedback-page-link">Care Policies →</a></small>';
      } else if (m.role === "admin") {
        badge = '<span class="chat-badge human">Human Agent Reply</span>';
        closingNote = '<small class="chat-closing">🌿 Warm regards, ARPIARES Care Team ✨</small>';
      }

      return (
        '<div class="chat-msg ' + roleClass + '">' +
          badge +
          '<p>' + (m.role === "user" ? escapeChatHTML(m.text) : formatBotText(m.text)) + '</p>' +
          productCards +
          followUps +
          closingNote +
          feedbackBar +
        '</div>'
      );
    }).join("");

    body.scrollTop = body.scrollHeight;
  }

  /* =========================================================================
     GENERATIVE AUTO-AI + MASCOT EXPRESSION ENGINE
     ========================================================================= */
  function detectMoodFromText(text) {
    const l = String(text || "").toLowerCase().trim();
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

  async function generateAutoReply(query, user) {
    const q = query.toLowerCase().trim();
    const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : "";
    const greeting = firstName ? firstName + ", " : "";
    const { products, categories } = await ensureCatalogLoaded();

    // Try live Gemini RAG backend first
    try {
      const data = await (typeof apiRequest === "function"
        ? apiRequest("/api/support/chat", {
            method: "POST",
            body: JSON.stringify({
              sessionId: getSessionId(),
              message: query,
              customerName: user?.name || "Guest Shopper",
              customerEmail: user?.email || ""
            })
          })
        : fetch("/api/support/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: getSessionId(),
              message: query,
              customerName: user?.name || "Guest Shopper",
              customerEmail: user?.email || ""
            })
          }).then(r => r.json()));

      if (data && data.reply && !data.escalated) {
        const mood = detectMoodFromText(query) || "explaining";
        return {
          text: data.reply,
          mood,
          intent: mood,
          products: [],
          followUps: ["Show trending picks", "Free delivery details", "7-day return policy"]
        };
      }
    } catch {}

    // 3. Goodbye -> bye
    if (/\b(bye|goodbye|see you|see ya|cya|good night|tata|ttyl)\b/.test(q)) {
      return {
        text: `Bye for now${firstName ? ", " + firstName : ""}! 👋 Your saved collection will be right here whenever you're ready for a little everyday luxury.`,
        mood: "bye",
        intent: "bye",
        products: [],
        followUps: []
      };
    }

    // 1. Greetings -> welcome
    if (/\b(hi|hello|hey|namaste|yo|good morning|good evening|hii+|welcome)\b/.test(q)) {
      return {
        text: `Hey ${firstName || "there"}! ✨ So good to see you at **ARPIARES**. Want me to find a signature gift, open the **3D Showroom**, or check shipping & orders?`,
        mood: "welcome",
        intent: "welcome",
        products: [],
        followUps: ["Trending picks", "Gifts under ₹2000", "Explore 3D Showroom"]
      };
    }

    // 2. Gratitude / praise -> happy
    if (/\b(happy|thank|thanks|thx|awesome|love|great|amazing|cool|nice|perfect|glad)\b/.test(q) && q.split(/\s+/).length <= 7) {
      return {
        text: `Aww, ${greeting}you just made my day! 💛 Let me know whenever you want more curated picks or help with your bag.`,
        mood: "happy",
        intent: "happy",
        products: [],
        followUps: ["Show trending picks", "Explore 3D Showroom"]
      };
    }

    // 4. Secret / 3D / Pro Tip -> winking
    if (/(3d|showroom|virtual|turntable|tip|deal|secret|discount|free)/.test(q) && !/free delivery/.test(q)) {
      return {
        text:
          `Psst… here's a pro tip${firstName ? ", " + firstName : ""}! 😉 Click **✦ 3D Showroom** in the top bar to walk through our 360° virtual boutique, orbit around illuminated pedestals, and switch lighting moods.\n\nAlso, every cart above **₹999** unlocks complimentary delivery automatically!`,
        mood: "winking",
        intent: "pro_tip",
        products: products.slice(0, 2).map(p => ({ _id: p._id, name: p.name, price: p.price, category: p.categoryId?.name || "Featured" })),
        followUps: ["Gifts under ₹1500", "Delivery times"]
      };
    }

    // 5. Orders / Account -> working
    if (/(track|order|status|account|login|profile|address|cart|bag)/.test(q)) {
      return {
        text:
          `I'm on it! Checking your **ARPIARES** order & account flow:\n\n` +
          `• **Live 4-Stage Tracking:** Pending → Confirmed → Shipped → Delivered inside **My Orders & Tracking**.\n` +
          `• **Saved Addresses:** Automatically pre-filled at checkout from your profile.`,
        mood: "working",
        intent: "order_tracking",
        products: [],
        followUps: ["Delivery times", "7-day return policy"]
      };
    }

    // 6. Shipping / Payments / Warranty / Returns -> explaining
    if (/(ship|deliver|dispatch|fast|express|free delivery|pay|upi|cod|cash on delivery|card|net banking|warranty|guarantee)/.test(q)) {
      return {
        text:
          `Here is how **ARPIARES Care** works${firstName ? " for you, " + firstName : ""}:\n\n` +
          `• **Shipping:** Free above **₹999** (₹79 below). Metro delivery in **1–3 days**, pan-India in **3–5 days**.\n` +
          `• **Payments:** UPI (GPay/PhonePe/Paytm), Cards, Net Banking, and **COD**.\n` +
          `• **Warranty:** 1-year manufacturer coverage on watches & electronics.`,
        mood: "explaining",
        intent: "store_policy",
        products: [],
        followUps: ["7-day return policy", "Show trending picks"]
      };
    }

    // 7. Returns / Damage / Apology -> sorry
    if (/(return|refund|exchange|damage|broken|wrong|cancel)/.test(q)) {
      return {
        text:
          `I'm sorry if anything wasn't quite right! 🌿 Our **7-Day Easy Return** policy has you covered:\n\n` +
          `• Request a return or exchange within **7 days** of delivery in original packaging.\n` +
          `• Prepaid refunds are credited in **3–5 business days** after pickup.`,
        mood: "sorry",
        intent: "returns_care",
        products: [],
        followUps: ["Contact human support", "Show trending picks"]
      };
    }

    // 8. Support / Complaint / Sad -> sad
    if (/(problem|issue|help|support|contact|human|agent|complaint|unhappy|bad|worst)/.test(q)) {
      return {
        text:
          `I'm always here for you${firstName ? ", " + firstName : ""}. 💙 You can reach our human Care team directly at **+91 8438358104** or **arpitagigabyte@gmail.com** (Mon–Sat, 10 AM–7 PM IST) and we'll resolve it right away.`,
        mood: "sad",
        intent: "human_support",
        products: [],
        followUps: ["7-day return policy", "Track my order"]
      };
    }

    // 9. Unclear / gibberish -> confused
    if (q.length < 3 || /^[^a-z0-9]+$/i.test(q)) {
      return {
        text: `Hmm, I didn't quite catch that! Could you tell me what you're looking for—like **"gifts under ₹1500"**, **"watches"**, **"delivery"**, or **"3D Showroom"**?`,
        mood: "confused",
        intent: "clarify",
        products: [],
        followUps: ["Gifts under ₹1500", "Trending picks", "Delivery times"]
      };
    }

    // 10. Budget / Catalog Search -> excited / helping
    const budgetMatch = q.match(/(?:under|below|less than|within|upto|up to|₹|rs\.?)\s*(\d{3,6})/);
    const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;
    const stopWords = new Set(["show", "me", "the", "a", "an", "for", "under", "below", "with", "best", "top", "nice", "good", "luxury", "gift", "gifts", "ideas", "suggest", "recommend", "find", "looking", "want", "need", "some", "any", "products", "items", "pieces", "what", "are", "your", "do", "you", "have", "in", "of", "to"]);
    const keywords = q.replace(/[^\w\s]/g, " ").split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w) && !/^\d+$/.test(w));

    let matched = products.filter(p => {
      if (maxBudget !== null && Number(p.price) > maxBudget) return false;
      if (!keywords.length) return true;
      const hay = `${p.name} ${p.description || ""} ${p.categoryId?.name || ""}`.toLowerCase();
      return keywords.some(kw => hay.includes(kw));
    });

    if (!matched.length && maxBudget !== null) {
      return {
        text: `I couldn't find an item under **₹${maxBudget.toLocaleString("en-IN")}** right now—sorry about that! Try a slightly higher budget or explore our full collection.`,
        mood: "sorry",
        intent: "no_budget_match",
        products: [],
        followUps: ["Gifts under ₹2500", "Show trending picks"]
      };
    }

    if (keywords.length && !matched.length) {
      return {
        text: `Hmm, I'm not sure I spotted an exact match for **"${keywords.join(" ")}"**—here are some of our most-loved pieces instead!`,
        mood: "confused",
        intent: "clarify_catalog",
        products: products.slice(0, 3).map(p => ({ _id: p._id, name: p.name, price: p.price, category: p.categoryId?.name || "Curated" })),
        followUps: ["Explore 3D Showroom", "Gifts under ₹2000"]
      };
    }

    const finalPool = matched.length ? matched : products;
    const topPicks = finalPool.slice(0, 3).map(p => ({
      _id: p._id,
      name: p.name,
      price: p.price,
      category: p.categoryId?.name || "Curated"
    }));

    const catNames = categories.map(c => c.name).filter(Boolean).slice(0, 5).join(", ");
    if (maxBudget !== null && topPicks.length) {
      return {
        text: `${greeting}I found **${topPicks.length} standout pieces under ₹${maxBudget.toLocaleString("en-IN")}**! ✨`,
        mood: "excited",
        intent: "budget_curator",
        products: topPicks,
        followUps: ["Explore 3D Showroom", "Delivery times"]
      };
    }

    if (keywords.length && topPicks.length) {
      return {
        text: `${greeting}here are the best **ARPIARES** matches for **${keywords.join(", ")}**:`,
        mood: "excited",
        intent: "product_match",
        products: topPicks,
        followUps: ["Explore 3D Showroom", "Free delivery details"]
      };
    }

    return {
      text: `${greeting}${catNames ? "our boutique features **" + catNames + "** and more. " : ""}Here are our top curated picks ready to ship today:`,
      mood: "helping",
      intent: "helping_curator",
      products: topPicks,
      followUps: ["Gifts under ₹1500", "Explore 3D Showroom", "Returns & Warranty"]
    };
  }

  async function streamAssistantMessage(replyObj) {
    const body = document.getElementById("chat-widget-messages");
    if (!body) return;

    const mood = MASCOT_STATES[replyObj.mood] ? replyObj.mood : "happy";
    setCareMood(mood);
    isStreaming = true;

    const streamDiv = document.createElement("div");
    streamDiv.className = "chat-msg bot";
    streamDiv.id = "chat-streaming-msg";
    streamDiv.innerHTML =
      '<span class="chat-badge grounded">' +
        '<img src="' + MASCOT_STATES[mood].img + '" alt="" style="width:24px;height:24px;border-radius:7px;object-fit:cover;object-position:center top;vertical-align:middle;margin-right:6px;">' +
        '✨ ' + escapeChatHTML(MASCOT_STATES[mood].label) +
      '</span>' +
      '<p id="chat-stream-text"></p>';
    body.appendChild(streamDiv);
    body.scrollTop = body.scrollHeight;

    const textEl = document.getElementById("chat-stream-text");
    const tokens = replyObj.text.split(/(\s+)/);
    let built = "";

    for (let i = 0; i < tokens.length; i++) {
      built += tokens[i];
      if (textEl) {
        textEl.innerHTML = formatBotText(built) + '<span style="opacity:0.65;">▋</span>';
      }
      body.scrollTop = body.scrollHeight;
      if (i % 2 === 0) {
        await new Promise(r => setTimeout(r, 16));
      }
    }

    streamDiv.remove();
    isStreaming = false;
  }

  async function sendChatMessage(text) {
    if (isStreaming) return;
    const input = document.getElementById("chat-widget-input");
    const sendBtn = document.getElementById("chat-widget-send");
    const body = document.getElementById("chat-widget-messages");
    const user = typeof getUser === "function" ? getUser() : null;

    if (input) input.value = "";
    if (sendBtn) sendBtn.disabled = true;

    const history = getLocalHistory();
    history.push({ role: "user", text });
    saveLocalHistory(history);
    renderMessages(history);

    setCareMood("thinking");
    const typingEl = document.createElement("div");
    typingEl.id = "chat-typing";
    typingEl.className = "chat-msg bot";
    typingEl.innerHTML =
      '<span class="chat-badge grounded">' +
        '<img src="' + MASCOT_STATES.thinking.img + '" alt="Thinking" style="width:24px;height:24px;border-radius:7px;object-fit:cover;object-position:center top;vertical-align:middle;margin-right:6px;">' +
        '✨ Thinking…' +
      '</span><p>Checking live catalog &amp; care details…</p>';
    body.appendChild(typingEl);
    body.scrollTop = body.scrollHeight;

    try {
      const replyObj = await generateAutoReply(text, user);
      document.getElementById("chat-typing")?.remove();

      await streamAssistantMessage(replyObj);

      history.push({
        role: "assistant",
        text: replyObj.text,
        mood: replyObj.mood,
        intent: replyObj.intent,
        products: replyObj.products || [],
        followUps: replyObj.followUps || []
      });
      saveLocalHistory(history);
      renderMessages(history);
    } catch (err) {
      document.getElementById("chat-typing")?.remove();
      setCareMood("sorry");
      history.push({
        role: "assistant",
        text: err.message || "ARPIARES Care AI encountered a brief hiccup—please ask again!",
        mood: "sorry",
        intent: "sorry"
      });
      saveLocalHistory(history);
      renderMessages(history);
    } finally {
      if (sendBtn) sendBtn.disabled = false;
      input?.focus();
    }
  }

  function initCareWidget() {
    ensureWidgetDOM();
    const toggleBtn = document.getElementById("chat-widget-toggle");
    const headerBtn = document.getElementById("header-support-btn");
    const drawer = document.getElementById("chat-widget-drawer");
    const closeBtn = document.getElementById("chat-widget-close");
    const newChatBtn = document.getElementById("chat-widget-new");
    const form = document.getElementById("chat-widget-form");
    const input = document.getElementById("chat-widget-input");

    async function openDrawer() {
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      setCareMood("welcome");
      renderMessages(getLocalHistory());
      input?.focus();
    }

    makeCareMovable(toggleBtn, drawer, async () => {
      if (drawer.classList.contains("open")) {
        setCareMood("bye");
        setTimeout(() => {
          drawer.classList.remove("open");
          drawer.setAttribute("aria-hidden", "true");
        }, 280);
      } else {
        await openDrawer();
      }
    });

    headerBtn?.addEventListener("click", openDrawer);
    document.querySelectorAll("[data-footer-care]").forEach(el => {
      el.addEventListener("click", e => {
        e.preventDefault();
        openDrawer();
      });
    });

    closeBtn?.addEventListener("click", () => {
      setCareMood("bye");
      setTimeout(() => {
        drawer.classList.remove("open");
        drawer.setAttribute("aria-hidden", "true");
      }, 320);
    });

    newChatBtn?.addEventListener("click", () => {
      resetSessionId();
      setCareMood("welcome");
      renderMessages([]);
      input?.focus();
    });

    input?.addEventListener("input", () => {
      if (input.value.trim().length > 0 && currentMood !== "thinking") {
        setCareMood("thinking");
      }
    });

    form?.addEventListener("submit", async e => {
      e.preventDefault();
      const text = input.value.trim();
      if (text) await sendChatMessage(text);
    });

    document.addEventListener("click", async e => {
      const chip = e.target.closest("[data-quick-ask]");
      if (chip) await sendChatMessage(chip.dataset.quickAsk);

      if (e.target.closest("#chat-open-review") || e.target.closest("#chip-open-review")) {
        setCareMood("happy");
        document.getElementById("chat-review-panel")?.classList.remove("hidden");
      }
      if (e.target.closest("#chat-close-review")) {
        document.getElementById("chat-review-panel")?.classList.add("hidden");
      }
      if (e.target.closest("#care-fb-submit")) {
        const comment = document.getElementById("care-fb-comment")?.value.trim();
        const category = document.getElementById("care-fb-category")?.value || "Website";
        const rating = Number(document.getElementById("care-fb-rating")?.value || 5);
        const statusEl = document.getElementById("care-fb-status");
        const user = typeof getUser === "function" ? getUser() : null;
        if (!comment) {
          if (statusEl) statusEl.textContent = "Please write a quick comment first.";
          return;
        }
        try {
          const res = await apiRequest("/api/support/feedback", {
            method: "POST",
            body: JSON.stringify({
              customerName: user?.name || "Guest Shopper",
              customerEmail: user?.email || "",
              category,
              rating,
              comment
            })
          });
          setCareMood("happy");
          if (statusEl) statusEl.textContent = res.message || "Thank you for your review!";
          document.getElementById("care-fb-comment").value = "";
          setTimeout(() => document.getElementById("chat-review-panel")?.classList.add("hidden"), 1400);
        } catch (err) {
          setCareMood("sorry");
          if (statusEl) statusEl.textContent = err.message;
        }
      }

      const fbBtn = e.target.closest("[data-chat-fb]");
      if (fbBtn) {
        const idx = Number(fbBtn.dataset.msgIdx);
        const feedback = fbBtn.dataset.chatFb;
        const history = getLocalHistory();
        if (history[idx]) {
          history[idx].feedback = feedback;
          saveLocalHistory(history);
          renderMessages(history);
        }
        setCareMood(feedback === "up" ? "happy" : "sorry");
        try {
          await apiRequest("/api/support/chat/feedback", {
            method: "POST",
            body: JSON.stringify({
              sessionId: getSessionId(),
              messageIndex: idx,
              feedback
            })
          });
        } catch {}
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCareWidget);
  } else {
    initCareWidget();
  }
})();
