(function (App) {
  "use strict";

  const debounce = (fn, delay) => {
    let timerId;
    return function (...args) {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        fn.apply(this, args);
      }, delay);
    };
  };

  const bind = (initialItems) => {
    let items = Array.isArray(initialItems) ? [...initialItems] : [];
    let editingId = null;

    const filtersForm = document.querySelector("#filtersForm");
    const searchInput = document.querySelector("#searchInput");
    const sortSelect = document.querySelector("#sortSelect");
    const catalogGrid = document.querySelector("#catalogGrid");
    const productForm = document.forms.productForm;
    const clearStorageBtn = document.querySelector("#clearStorageBtn");

    const getFilterState = () => {
      if (!filtersForm) {
        return { query: "", sort: "default", categories: [], stock: [] };
      }
      const categories = [...filtersForm.querySelectorAll('input[name="category"]:checked')].map(
        (el) => el.value
      );
      const stock = [...filtersForm.querySelectorAll('input[name="stock"]:checked')].map(
        (el) => el.value
      );
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      const sort = sortSelect ? sortSelect.value : "default";
      return { query, sort, categories, stock };
    };

    const getProcessedItems = () => {
      const { query, sort, categories, stock } = getFilterState();

      const filtered = items.filter((item) => {
        const matchesQuery = !query || item.title.toLowerCase().includes(query);
        const matchesCategory = categories.length === 0 || categories.includes(item.category);

        let matchesStock = true;
        if (stock.length > 0) {
          const checkAvailable = stock.includes("available") && Boolean(item.available);
          const checkDiscount = stock.includes("discount") && Boolean(item.discount);
          matchesStock = checkAvailable || checkDiscount;
        }

        return matchesQuery && matchesCategory && matchesStock;
      });

      const sorted = [...filtered].sort((a, b) => {
        if (sort === "title-asc") return a.title.localeCompare(b.title, "uk");
        if (sort === "price-asc") return Number(a.price) - Number(b.price);
        if (sort === "price-desc") return Number(b.price) - Number(a.price);
        return 0;
      });

      return sorted;
    };

    const syncView = (persist = true) => {
      if (persist) {
        App.storage.save(items);
      }
      const processed = getProcessedItems();
      App.render.catalog(processed, items, editingId);
    };

    if (catalogGrid) {
      catalogGrid.addEventListener("click", (event) => {
        const card = event.target.closest(".product-card");
        if (!card || !catalogGrid.contains(card)) return;

        const id = card.dataset.id;
        if (!id) return;

        if (event.target.matches(".card-btn--delete")) {
          items = items.filter((item) => String(item.id) !== String(id));
          if (editingId === id) editingId = null;
          syncView(true);
          return;
        }

        if (event.target.matches(".card-btn--toggle")) {
          items = items.map((item) =>
            String(item.id) === String(id) ? { ...item, available: !item.available } : item
          );
          syncView(true);
          return;
        }

        if (event.target.matches(".card-btn--edit")) {
          editingId = id;
          syncView(false);
          const priceInput = catalogGrid.querySelector(
            `.product-card[data-id="${id}"] .edit_price`
          );
          if (priceInput) priceInput.focus();
          return;
        }

        if (event.target.matches(".card-btn--cancel")) {
          editingId = null;
          syncView(false);
          return;
        }

        if (event.target.matches(".card-btn--save")) {
          const priceInput = card.querySelector(".edit_price");
          const qtyInput = card.querySelector(".edit_qty");
          const nextPrice = Number(priceInput ? priceInput.value : NaN);
          const nextQty = Number(qtyInput ? qtyInput.value : NaN);

          if (!Number.isFinite(nextPrice) || nextPrice < 1) {
            if (priceInput) {
              priceInput.setAttribute("aria-invalid", "true");
              priceInput.focus();
            }
            return;
          }

          if (!Number.isFinite(nextQty) || nextQty < 0 || !Number.isInteger(nextQty)) {
            if (qtyInput) {
              qtyInput.setAttribute("aria-invalid", "true");
              qtyInput.focus();
            }
            return;
          }

          items = items.map((item) =>
            String(item.id) === String(id)
              ? {
                  ...item,
                  price: nextPrice,
                  qty: nextQty,
                  available: nextQty > 0 ? item.available : false,
                }
              : item
          );
          editingId = null;
          syncView(true);
        }
      });
    }

    if (filtersForm) {
      filtersForm.addEventListener("submit", (event) => {
        event.preventDefault();
        syncView(false);
      });

      filtersForm.addEventListener("reset", () => {
        setTimeout(() => {
          if (searchInput) searchInput.value = "";
          if (sortSelect) sortSelect.value = "default";
          syncView(false);
        }, 0);
      });

      filtersForm.addEventListener("change", (event) => {
        if (event.target !== searchInput) {
          syncView(false);
        }
      });
    }

    if (searchInput) {
      const debouncedFilter = debounce(() => {
        syncView(false);
      }, 250);
      searchInput.addEventListener("input", debouncedFilter);
    }

    if (productForm) {
      const validateField = (input, errorEl, customCheckFn) => {
        if (!input) return true;
        input.setCustomValidity("");

        if (input.validity.valueMissing) {
          input.setCustomValidity("Це поле обов'язкове для заповнення.");
        } else if (input.validity.tooShort) {
          input.setCustomValidity(
            `Мінімальна довжина — ${input.minLength} символи.`
          );
        } else if (input.validity.rangeUnderflow) {
          input.setCustomValidity(`Значення має бути не меншим за ${input.min}.`);
        } else if (typeof customCheckFn === "function") {
          const customMsg = customCheckFn(input.value);
          if (customMsg) {
            input.setCustomValidity(customMsg);
          }
        }

        const isValid = input.checkValidity();
        if (errorEl) {
          errorEl.textContent = isValid ? "" : input.validationMessage;
        }
        if (isValid) {
          input.removeAttribute("aria-invalid");
        } else {
          input.setAttribute("aria-invalid", "true");
        }
        return isValid;
      };

      const titleInput = productForm.elements.title;
      const categoryInput = productForm.elements.category;
      const priceInput = productForm.elements.price;
      const qtyInput = productForm.elements.qty;
      const descInput = productForm.elements.desc;

      const titleError = document.querySelector("#titleError");
      const categoryError = document.querySelector("#categoryError");
      const priceError = document.querySelector("#priceError");
      const qtyError = document.querySelector("#qtyError");
      const descError = document.querySelector("#descError");

      productForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const data = new FormData(productForm);
        const rawTitle = String(data.get("title") || "").trim();
        titleInput.value = rawTitle;

        const checks = [
          {
            valid: validateField(titleInput, titleError, (val) =>
              val.trim().length < 2 ? "Назва має містити щонайменше 2 символи." : ""
            ),
            el: titleInput,
          },
          {
            valid: validateField(categoryInput, categoryError),
            el: categoryInput,
          },
          {
            valid: validateField(priceInput, priceError, (val) =>
              Number(val) <= 0 ? "Ціна має бути більшою за 0." : ""
            ),
            el: priceInput,
          },
          {
            valid: validateField(qtyInput, qtyError, (val) =>
              !Number.isInteger(Number(val)) || Number(val) < 1
                ? "Кількість має бути цілим числом від 1."
                : ""
            ),
            el: qtyInput,
          },
          {
            valid: validateField(descInput, descError),
            el: descInput,
          },
        ];

        const firstInvalid = checks.find((c) => !c.valid);
        if (firstInvalid) {
          firstInvalid.el.focus();
          return;
        }

        const newId =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : String(Date.now());

        const newProduct = {
          id: newId,
          title: rawTitle,
          category: String(data.get("category")),
          price: Number(data.get("price")),
          qty: Number(data.get("qty")),
          available: true,
          discount: Boolean(productForm.elements.discount?.checked),
          desc: String(data.get("desc") || "").trim(),
        };

        items = [newProduct, ...items];
        editingId = null;
        productForm.reset();
        syncView(true);
      });
    }

    if (clearStorageBtn) {
      clearStorageBtn.addEventListener("click", () => {
        items = App.storage.clear();
        editingId = null;
        syncView(true);
      });
    }

    syncView(false);
  };

  App.events = { bind };
})(window.App = window.App || {});