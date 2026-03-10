(function () {
  var body = document.body;
  if (!body) {
    return;
  }
  body.dataset.fmBlocksControls = "booting";

  var config = window.fradelmedCheckoutBlocks || {};
  var cartEndpoint = config.cartEndpoint || "";

  var storeNonce =
    config.nonce ||
    (window.wcSettings && window.wcSettings.storeApiNonce) ||
    (window.wc && window.wc.wcSettings && window.wc.wcSettings.storeApiNonce) ||
    "";

  var isUpdating = false;
  var cartCache = null;
  var cartCacheAt = 0;
  var cartCacheTtl = 4000;

  function getRows() {
    return Array.prototype.slice.call(
      document.querySelectorAll(
        ".wc-block-components-order-summary-item, .wc-block-cart-item"
      )
    );
  }

  function getQty(row) {
    var qtyEl = row.querySelector(
      ".wc-block-components-order-summary-item__quantity, .wc-block-cart-item__quantity, [class*='quantity']"
    );
    var qty = qtyEl ? parseInt((qtyEl.textContent || "").trim(), 10) : 1;
    return Number.isFinite(qty) && qty > 0 ? qty : 1;
  }

  function getKeyFromRow(row, index, items) {
    var keyedNode = row.querySelector("[data-cart-item-key], [data-item-key], [data-key]");
    var key =
      row.getAttribute("data-cart-item-key") ||
      row.getAttribute("data-item-key") ||
      row.getAttribute("data-key") ||
      (keyedNode && (keyedNode.getAttribute("data-cart-item-key") || keyedNode.getAttribute("data-item-key") || keyedNode.getAttribute("data-key"))) ||
      "";

    if (!key && items[index] && items[index].key) {
      key = items[index].key;
    }

    return key;
  }

  function headers() {
    var out = { "Content-Type": "application/json" };
    if (storeNonce) {
      out.Nonce = storeNonce;
    }
    return out;
  }

  async function getCart(force) {
    if (!cartEndpoint) {
      throw new Error("Endpoint do carrinho indisponivel.");
    }
    var now = Date.now();
    if (!force && cartCache && now - cartCacheAt < cartCacheTtl) {
      return cartCache;
    }

    var response = await fetch(cartEndpoint, {
      credentials: "same-origin",
      headers: headers(),
    });

    if (!response.ok) {
      throw new Error("Falha ao carregar carrinho.");
    }

    cartCache = await response.json();
    cartCacheAt = Date.now();
    return cartCache;
  }

  async function postCart(endpoint, payload) {
    if (!cartEndpoint) {
      throw new Error("Endpoint do carrinho indisponivel.");
    }
    var response = await fetch(cartEndpoint.replace(/\/$/, "") + "/" + endpoint, {
      method: "POST",
      credentials: "same-origin",
      headers: headers(),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Falha ao atualizar carrinho.");
    }

    try {
      cartCache = await response.json();
      cartCacheAt = Date.now();
    } catch (e) {
      cartCache = null;
      cartCacheAt = 0;
    }
  }

  async function applyUpdate(row, index, action) {
    if (isUpdating) {
      return;
    }

    isUpdating = true;
    body.classList.add("fm-checkout-blocks-updating");

    try {
      var cart = await getCart(true);
      var items = (cart && cart.items) || [];
      var key = getKeyFromRow(row, index, items);
      if (!key) {
        throw new Error("Item do carrinho nao encontrado.");
      }

      if (action.type === "remove") {
        await postCart("remove-item", { key: key });
      } else {
        await postCart("update-item", {
          key: key,
          quantity: action.quantity,
        });
      }

      window.location.reload();
    } catch (error) {
      console.error(error);
      window.location.reload();
    }
  }

  function buildControls(row, index) {
    if (row.querySelector(".fm-blocks-qty")) {
      return;
    }

    var quantity = getQty(row);
    row.classList.add("fm-item-bootstrapped");
    row.classList.toggle("fm-item-single", quantity <= 1);

    var imageWrap = row.querySelector(
      ".wc-block-components-order-summary-item__image, .wc-block-cart-item__image"
    );
    if (imageWrap && !row.querySelector(".fm-blocks-remove")) {
      var removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "fm-blocks-remove";
      removeButton.setAttribute("aria-label", "Remover item");
      removeButton.innerHTML = '<span aria-hidden="true">&#128465;</span>';
      removeButton.addEventListener("click", function () {
        applyUpdate(row, index, { type: "remove" });
      });
      row.insertBefore(removeButton, imageWrap);
    } else if (!row.querySelector(".fm-blocks-remove")) {
      var fallbackRemoveButton = document.createElement("button");
      fallbackRemoveButton.type = "button";
      fallbackRemoveButton.className = "fm-blocks-remove";
      fallbackRemoveButton.setAttribute("aria-label", "Remover item");
      fallbackRemoveButton.innerHTML = '<span aria-hidden="true">&#128465;</span>';
      fallbackRemoveButton.addEventListener("click", function () {
        applyUpdate(row, index, { type: "remove" });
      });
      row.insertBefore(fallbackRemoveButton, row.firstChild);
    }

    var controls = document.createElement("div");
    controls.className = "fm-blocks-qty";
    controls.innerHTML =
      '<button type="button" class="fm-blocks-qty__btn fm-blocks-qty__btn--minus" aria-label="Diminuir quantidade">-</button>' +
      '<span class="fm-blocks-qty__value" aria-live="polite">' +
      quantity +
      "</span>" +
      '<button type="button" class="fm-blocks-qty__btn fm-blocks-qty__btn--plus" aria-label="Aumentar quantidade">+</button>';

    var minusButton = controls.querySelector(".fm-blocks-qty__btn--minus");
    var plusButton = controls.querySelector(".fm-blocks-qty__btn--plus");

    if (minusButton) {
      minusButton.disabled = quantity <= 1;
      minusButton.addEventListener("click", function () {
        if (quantity <= 1) {
          return;
        }
        applyUpdate(row, index, { type: "update", quantity: quantity - 1 });
      });
    }

    if (plusButton) {
      plusButton.addEventListener("click", function () {
        applyUpdate(row, index, { type: "update", quantity: quantity + 1 });
      });
    }

    row.appendChild(controls);
  }

  function mount() {
    var rows = getRows();
    if (!rows.length) {
      body.dataset.fmBlocksControls = "waiting";
      return;
    }

    rows.forEach(function (row, index) {
      buildControls(row, index);
    });
    body.dataset.fmBlocksControls = "ready";
  }

  var observer = new MutationObserver(function () {
    mount();
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
  mount();
})();
