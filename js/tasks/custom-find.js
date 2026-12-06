(function () {
  "use strict";

  // Custom find
  const customFind = (arr, fn) => {
    for (let i = 0; i < arr.length; i++) {
      if (fn(arr[i], i, arr)) {
        return arr[i];
      }
    }
    return undefined;
  };

  const items = [
    { id: 1, title: "Миша", price: 500 },
    { id: 2, title: "Клавіатура", price: 1500 },
    { id: 3, title: "Монітор", price: 7000 },
  ];

  const predicateFound = (item) => item.price > 1000;
  const predicateMissing = (item) => item.price > 50000;

  const builtIn01 = items.find(predicateFound);
  const custom01 = customFind(items, predicateFound);

  console.assert(
    builtIn01 === custom01,
    "customFind: має повертати перший відповідний елемент, як Array.prototype.find"
  );
  console.assert(
    customFind(items, predicateMissing) === undefined,
    "customFind: має повертати undefined, якщо збігів немає"
  );
  console.assert(
    customFind([], predicateFound) === undefined,
    "customFind: має повертати undefined для порожнього масиву"
  );
  console.assert(
    JSON.stringify(items) === JSON.stringify([
      { id: 1, title: "Миша", price: 500 },
      { id: 2, title: "Клавіатура", price: 1500 },
      { id: 3, title: "Монітор", price: 7000 },
    ]),
    "customFind: вхідний масив було змінено"
  );
})();