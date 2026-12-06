(function () {
  "use strict";

  // Custom map
  const customMap = (arr, fn) => {
    const result = [];
    for (let i = 0; i < arr.length; i++) {
      result.push(fn(arr[i], i, arr));
    }
    return result;
  };

  const arr = [10, 20, 30];
  const double = (val) => val * 2;
  const withIndex = (val, idx) => `${idx}:${val}`;

  const builtIn01 = arr.map(double);
  const custom01 = customMap(arr, double);

  console.assert(
    JSON.stringify(builtIn01) === JSON.stringify(custom01),
    "customMap: результат не збігається з Array.prototype.map"
  );
  console.assert(
    custom01 !== arr && custom01.length === arr.length,
    "customMap: має повертати новий масив тієї самої довжини"
  );
  console.assert(
    JSON.stringify(customMap([], double)) === JSON.stringify([]),
    "customMap: некоректна робота з порожнім масивом"
  );
  console.assert(
    JSON.stringify(customMap(arr, withIndex)) === JSON.stringify(["0:10", "1:20", "2:30"]),
    "customMap: індекс елемента не передається у callback"
  );
  console.assert(
    JSON.stringify(arr) === JSON.stringify([10, 20, 30]),
    "customMap: вхідний масив було змінено"
  );
})();