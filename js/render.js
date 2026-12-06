(function (App) {
  "use strict";

  const CATEGORY_LABELS = {
    audio: "Аудіотехніка",
    monitors: "Монітори",
    peripherals: "Периферія",
    accessories: "Аксесуари",
  };

  const formatMoney = (amount) => {
    const num = Number(amount) || 0;
    return `${num.toLocaleString("uk-UA")} грн`;
  };

  const createCardElement = (product, isEditing = false) => {
    const card = document.createElement("article");
    card.className = "product-card";
    if (!product.available) {
      card.classList.add("product-card--unavailable");
    }
    card.dataset.id = String(product.id);

    const media = document.createElement("div");
    media.className = "product-card_media";

    const img = document.createElement("img");
    img.className = "product-card_img";
    img.src =
      product.img ||
      `https://placehold.co/400x260/png?text=${encodeURIComponent(product.title)}`;
    img.alt = product.title;

    img.addEventListener(
      "error",
      () => {
        const svgText = encodeURIComponent(product.title);
        img.src = `data:image/svg+xml;charset=UTF-8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect width="400" height="260" fill="%23eef2f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%234b5565" font-family="sans-serif" font-size="16">${svgText}</text></svg>`;
      },
      { once: true }
    );

    media.append(img);

    const body = document.createElement("div");
    body.className = "product-card_body";

    const metaRow = document.createElement("div");
    metaRow.className = "product-card_meta";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "product-card_badge";
    categoryBadge.textContent = CATEGORY_LABELS[product.category] || product.category;

    const statusBadge = document.createElement("span");
    statusBadge.className = "product-card_status";
    statusBadge.textContent = product.available ? "В наявності" : "Немає в наявності";

    metaRow.append(categoryBadge, statusBadge);

    if (product.discount) {
      const discountBadge = document.createElement("span");
      discountBadge.className = "product-card_badge product-card_badge--discount";
      discountBadge.textContent = "Знижка";
      metaRow.append(discountBadge);
    }

    const title = document.createElement("h2");
    title.className = "product-card_title";
    title.textContent = product.title;

    const desc = document.createElement("p");
    desc.className = "product-card_desc";
    desc.textContent = product.desc || "Опис відсутній.";

    body.append(metaRow, title, desc);

    if (isEditing) {
      const editBox = document.createElement("div");
      editBox.className = "product-card_edit";

      const priceLabel = document.createElement("label");
      priceLabel.className = "edit_label";
      priceLabel.textContent = "Ціна (грн):";

      const priceInput = document.createElement("input");
      priceInput.type = "number";
      priceInput.step = "0.01";
      priceInput.min = "1";
      priceInput.className = "edit_input edit_price";
      priceInput.value = String(product.price);
      priceLabel.append(priceInput);

      const qtyLabel = document.createElement("label");
      qtyLabel.className = "edit_label";
      qtyLabel.textContent = "Кількість (шт):";

      const qtyInput = document.createElement("input");
      qtyInput.type = "number";
      qtyInput.step = "1";
      qtyInput.min = "0";
      qtyInput.className = "edit_input edit_qty";
      qtyInput.value = String(product.qty);
      qtyLabel.append(qtyInput);

      const editActions = document.createElement("div");
      editActions.className = "product-card_actions";

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "card-btn card-btn--save";
      saveBtn.textContent = "Зберегти";

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "card-btn card-btn--cancel";
      cancelBtn.textContent = "Скасувати";

      editActions.append(saveBtn, cancelBtn);
      editBox.append(priceLabel, qtyLabel, editActions);
      body.append(editBox);
    } else {
      const infoRow = document.createElement("div");
      infoRow.className = "product-card_info";

      const priceEl = document.createElement("span");
      priceEl.className = "product-card_price";
      priceEl.textContent = formatMoney(product.price);

      const qtyEl = document.createElement("span");
      qtyEl.className = "product-card_qty";
      qtyEl.textContent = `Залишок: ${product.qty} шт`;

      infoRow.append(priceEl, qtyEl);

      const sumEl = document.createElement("p");
      sumEl.className = "product-card_sum";
      sumEl.textContent = `Сума позиції: ${formatMoney(product.price * product.qty)}`;

      const actions = document.createElement("div");
      actions.className = "product-card_actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "card-btn card-btn--edit";
      editBtn.textContent = "Редагувати";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "card-btn card-btn--toggle";
      toggleBtn.textContent = product.available ? "Зняти з наявності" : "Повернути в наявність";

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "card-btn card-btn--delete";
      deleteBtn.textContent = "Видалити";

      actions.append(editBtn, toggleBtn, deleteBtn);
      body.append(infoRow, sumEl, actions);
    }

    card.append(media, body);
    return card;
  };

  const renderSummary = (visibleItems, allItems) => {
    const countEl = document.querySelector("#catalogCount");
    const totalEl = document.querySelector("#catalogTotal");

    if (countEl) {
      countEl.textContent = `Показано: ${visibleItems.length} з ${allItems.length}`;
    }

    if (totalEl) {
      const totalValue = visibleItems.reduce(
        (acc, item) => acc + Number(item.price || 0) * Number(item.qty || 0),
        0
      );
      totalEl.textContent = `Загальна вартість: ${formatMoney(totalValue)}`;
    }
  };

  const renderCatalog = (visibleItems, allItems, editingId = null) => {
    const grid = document.querySelector("#catalogGrid");
    if (!grid) return;

    grid.replaceChildren();

    if (visibleItems.length === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "catalog_empty";
      emptyMsg.textContent = "Товарів за заданими умовами не знайдено.";
      grid.append(emptyMsg);
    } else {
      const fragment = document.createDocumentFragment();
      visibleItems.map((product) => {
        const card = createCardElement(product, product.id === editingId);
        fragment.append(card);
        return card;
      });
      grid.append(fragment);
    }

    renderSummary(visibleItems, allItems);
  };

  App.render = { catalog: renderCatalog, summary: renderSummary };
})(window.App = window.App || {});