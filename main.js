(() => {
  const LS_ALIGN_1 = "alignBlock1Right";
  const LS_ALIGN_2 = "alignBlock2Right";
  const LS_LIST = "ulListData";
  const CK_DIV = "divisorsData";

  const els = {
    t1: document.getElementById("text1"),
    t2: document.getElementById("text2"),
    block1: document.getElementById("block1"),
    block2: document.getElementById("block2"),
    block3: document.getElementById("block3"),
    block3Original: document.getElementById("block3Original"),
    ovalOut: document.getElementById("ovalOut"),
    divForm: document.getElementById("divForm"),
    nInput: document.getElementById("nInput"),
    cookieNote: document.getElementById("cookieNote"),
    align1: document.getElementById("align1"),
    align2: document.getElementById("align2"),
    showListUiLink: document.getElementById("showListUiLink"),
    listArea: document.getElementById("listArea"),
    ulView: document.getElementById("ulView"),
    listUi1: document.getElementById("listUi1"),
    listUi2: document.getElementById("listUi2"),
    listUi4: document.getElementById("listUi4"),
    listUi5: document.getElementById("listUi5"),
    listItemInput: document.getElementById("listItemInput"),
    addListBtn: document.getElementById("addListBtn"),
    saveListBtn: document.getElementById("saveListBtn"),
    deleteListBtn: document.getElementById("deleteListBtn")
  };

  swapTexts1and2();
  renderOvalArea();
  initDivisorsCookiesFlow();
  initAlignRightFeature();
  initUlListFeature();

  function swapTexts1and2() {
    const a = (els.t1?.textContent || "").trim();
    const b = (els.t2?.textContent || "").trim();
    if (!a || !b) return;
    els.t1.textContent = b;
    els.t2.textContent = a;
  }

  function ovalArea(a, b) {
    return Math.PI * a * b;
  }

  function renderOvalArea() {
    const semiAxisA = 12;
    const semiAxisB = 7.5;
    const area = ovalArea(semiAxisA, semiAxisB);
    const text = `Площа овала (a=${semiAxisA}, b=${semiAxisB}): ${area.toFixed(2)}`;
    els.ovalOut.textContent = text;

    const out = document.createElement("div");
    out.className = "card";
    out.innerHTML = `<div class="card-title">Результат обчислення площі овала</div><div class="result">${escapeHtml(text)}</div>`;
    els.block3.appendChild(out);
  }

  function initDivisorsCookiesFlow() {
    const cookie = getCookie(CK_DIV);
    if (cookie) {
      els.divForm.hidden = true;
      els.cookieNote.textContent = "Форма прихована, оскільки є збережені дані в cookies.";

      const decoded = safeJsonParse(decodeURIComponent(cookie));
      const info = decoded
        ? `З cookies: N=${decoded.n}, подія #${decoded.eventNo}, час=${decoded.savedAt}, дільники=[${decoded.divisors.join(", ")}]`
        : `З cookies: ${cookie}`;

      const shouldDelete = confirm(`${info}\n\nВидалити дані із cookies?`);
      if (shouldDelete) {
        deleteCookie(CK_DIV);
        location.reload();
        return;
      }

      alert("Cookies присутні. Для повернення до форми потрібно перезавантажити веб-сторінку.");
      return;
    }

    els.cookieNote.textContent = "Після знаходження дільників результат буде показаний в діалозі та збережений в cookies.";

    els.divForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = Number(els.nInput.value);
      if (!Number.isInteger(n) || n < 1) {
        alert("Введіть натуральне число (ціле N ≥ 1).");
        return;
      }

      const divisors = getDivisors(n);
      const localTime = new Date().toLocaleString();
      const serverLikeTime = new Date().toISOString();

      const eventNo = nextEventNo();
      const payload = {
        eventNo,
        n,
        divisors,
        savedAt: serverLikeTime,
        localTime
      };

      alert(`Дільники числа ${n}:\n${divisors.join(", ")}\n\nЛокальний час ПК: ${localTime}\nЧас збереження (ISO): ${serverLikeTime}`);
      setCookie(CK_DIV, encodeURIComponent(JSON.stringify(payload)), 7);
      els.divForm.reset();
    });
  }

  function getDivisors(n) {
    const small = [];
    const large = [];
    const limit = Math.floor(Math.sqrt(n));
    for (let i = 1; i <= limit; i++) {
      if (n % i === 0) {
        small.push(i);
        const pair = n / i;
        if (pair !== i) large.push(pair);
      }
    }
    large.reverse();
    return small.concat(large);
  }

  function nextEventNo() {
    const key = "divisorsEventNo";
    const current = Number(localStorage.getItem(key) || "0");
    const next = current + 1;
    localStorage.setItem(key, String(next));
    return next;
  }

  function initAlignRightFeature() {
    const s1 = localStorage.getItem(LS_ALIGN_1) === "true";
    const s2 = localStorage.getItem(LS_ALIGN_2) === "true";

    els.align1.checked = s1;
    els.align2.checked = s2;

    applyAlignState(1, s1);
    applyAlignState(2, s2);

    const handler = () => {
      const v1 = !!els.align1.checked;
      const v2 = !!els.align2.checked;

      applyAlignState(1, v1);
      applyAlignState(2, v2);

      localStorage.setItem(LS_ALIGN_1, String(v1));
      localStorage.setItem(LS_ALIGN_2, String(v2));
    };

    els.align1.addEventListener("change", handler);
    els.align2.addEventListener("change", handler);

    const onOver1 = () => handler();
    const onOver2 = () => handler();

    els.block1.addEventListener("mouseover", onOver1);
    els.block2.addEventListener("mouseover", onOver2);

    els.block1.addEventListener("pointerenter", onOver1);
    els.block2.addEventListener("pointerenter", onOver2);

    els.block1.addEventListener("touchstart", onOver1, { passive: true });
    els.block2.addEventListener("touchstart", onOver2, { passive: true });
  }

  function applyAlignState(blockNo, isRight) {
    const el = blockNo === 1 ? els.block1 : els.block2;
    if (!el) return;
    el.classList.toggle("align-right", isRight);
  }

  function initUlListFeature() {
    const stored = safeJsonParse(localStorage.getItem(LS_LIST) || "");
    if (stored && Array.isArray(stored.items) && stored.items.length > 0) {
      showSavedList(stored.items);
      showListUi(true);
    }

    els.showListUiLink.addEventListener("click", (e) => {
      e.preventDefault();
      showListUi(true);
      if (!els.listArea.hidden) {
        els.listItemInput.focus();
      }
    });

    const addItem = () => {
      const text = (els.listItemInput.value || "").trim();
      if (!text) {
        alert("Введіть текст пункту списку.");
        return;
      }

      const items = currentListItems();
      items.push(text);
      renderList(items);

      els.listItemInput.value = "";
      els.listItemInput.focus();
    };

    els.addListBtn.addEventListener("click", addItem);
    els.listItemInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") addItem();
    });

    els.saveListBtn.addEventListener("click", () => {
      const items = currentListItems();
      if (items.length === 0) {
        alert("Список порожній. Додайте хоча б один пункт.");
        return;
      }
      const payload = { items, savedAt: new Date().toISOString() };
      localStorage.setItem(LS_LIST, JSON.stringify(payload));
      showSavedList(items);
      alert("Список збережено в LocalStorage.");
    });

    els.deleteListBtn.addEventListener("click", () => {
      localStorage.removeItem(LS_LIST);
      els.listArea.hidden = true;
      els.ulView.innerHTML = "";
      els.block3Original.hidden = false;
      alert("Дані списку видалено з LocalStorage.");
      location.reload();
    });
  }

  function showListUi(show) {
    els.listUi1.hidden = !show;
    els.listUi2.hidden = !show;
    els.listUi4.hidden = !show;
    els.listUi5.hidden = !show;
  }

  function showSavedList(items) {
    els.block3Original.hidden = true;
    renderList(items);
    els.listArea.hidden = false;
  }

  function renderList(items) {
    els.ulView.innerHTML = "";
    for (const item of items) {
      const li = document.createElement("li");
      li.textContent = item;
      els.ulView.appendChild(li);
    }
    els.listArea.hidden = false;
  }

  function currentListItems() {
    return Array.from(els.ulView.querySelectorAll("li")).map(li => (li.textContent || "").trim()).filter(Boolean);
  }

  function setCookie(name, value, days) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
  }

  function getCookie(name) {
    const parts = document.cookie.split("; ").map(x => x.split("="));
    for (const [k, v] of parts) {
      if (k === name) return v ?? "";
    }
    return "";
  }

  function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
  }

  function safeJsonParse(s) {
    try {
      if (!s) return null;
      return JSON.parse(s);
    } catch {
      return null;
    }
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
})();
