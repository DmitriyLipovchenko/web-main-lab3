(function () {
  "use strict";

  // Custom deepClone
  const customDeepClone = (value, seen = new WeakMap()) => {
    if (value === null || typeof value !== "object") {
      return value;
    }

    if (seen.has(value)) {
      return seen.get(value);
    }

    if (value instanceof Date) {
      return new Date(value.getTime());
    }

    if (value instanceof Map) {
      const mapCopy = new Map();
      seen.set(value, mapCopy);
      value.forEach((v, k) => {
        mapCopy.set(customDeepClone(k, seen), customDeepClone(v, seen));
      });
      return mapCopy;
    }

    if (value instanceof Set) {
      const setCopy = new Set();
      seen.set(value, setCopy);
      value.forEach((v) => {
        setCopy.add(customDeepClone(v, seen));
      });
      return setCopy;
    }

    if (Array.isArray(value)) {
      const arrCopy = [];
      seen.set(value, arrCopy);
      for (let i = 0; i < value.length; i++) {
        arrCopy.push(customDeepClone(value[i], seen));
      }
      return arrCopy;
    }

    const objCopy = {};
    seen.set(value, objCopy);
    for (const key of Object.keys(value)) {
      objCopy[key] = customDeepClone(value[key], seen);
    }
    return objCopy;
  };

  const source = {
    title: "Монітор",
    price: 7990,
    nested: { specs: ["IPS", "100Hz"], stock: 5 },
    createdAt: new Date("2026-12-01T10:00:00Z"),
    meta: new Map([["sku", "MON-27"]]),
    tags: new Set(["display", "office"]),
    optionalNote: undefined,
  };
  source.self = source; // циклічне посилання

  const clone = customDeepClone(source);

  console.assert(clone !== source, "deepClone: clone має бути новим об'єктом");
  console.assert(clone.nested !== source.nested, "deepClone: вкладений об'єкт не клоновано глибоко");
  console.assert(clone.nested.specs !== source.nested.specs, "deepClone: вкладений масив не клоновано");

  clone.nested.stock = 99;
  console.assert(source.nested.stock === 5, "deepClone: зміна копії змінила оригінал");

  console.assert(
    clone.createdAt instanceof Date &&
      clone.createdAt !== source.createdAt &&
      clone.createdAt.getTime() === source.createdAt.getTime(),
    "deepClone: Date не збережено коректно"
  );
  console.assert(
    clone.meta instanceof Map &&
      clone.meta !== source.meta &&
      clone.meta.get("sku") === "MON-27",
    "deepClone: Map не збережено коректно"
  );
  console.assert(
    clone.tags instanceof Set &&
      clone.tags !== source.tags &&
      clone.tags.has("display"),
    "deepClone: Set не збережено коректно"
  );
  console.assert(
    "optionalNote" in clone && clone.optionalNote === undefined,
    "deepClone: властивість зі значенням undefined втрачено"
  );
  console.assert(
    clone.self === clone && clone.self !== source,
    "deepClone: циклічне посилання оброблено некоректно"
  );
})();