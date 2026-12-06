(function () {
  "use strict";

  // Custom filter
  const customFilter = (arr, fn) => {
    const result = [];
    for (let i = 0; i < arr.length; i++) {
      if (fn(arr[i], i, arr)) {
        result.push(arr[i]);
      }
    }
    return result;
  };

  const arr = [1, 2, 3, 4, 5, 6];
  const isEven = (n) => n % 2 === 0;
  const isGreaterThan100 = (n) => n > 100;
  const isPositive = (n) => n > 0;

  const builtIn01 = arr.filter(isEven);
  const custom01 = customFilter(arr, isEven);

  console.assert(
    JSON.stringify(builtIn01) === JSON.stringify(custom01),
    "customFilter: результат не збігається з Array.prototype.filter"
  );
  console.assert(
    custom01 !== arr,
    "customFilter: має повертати новий масив"
  );
  console.assert(
    JSON.stringify(customFilter(arr, isGreaterThan100)) === JSON.stringify([]),
    "customFilter: очікується порожній масив, коли жоден елемент не підходить"
  );
  console.assert(
    JSON.stringify(customFilter(arr, isPositive)) === JSON.stringify(arr),
    "customFilter: очікуються всі елементи, коли підходять усі"
  );
  console.assert(
    JSON.stringify(arr) === JSON.stringify([1, 2, 3, 4, 5, 6]),
    "customFilter: вхідний масив було змінено"
  );
})();