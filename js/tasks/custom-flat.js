(function () {
  "use strict";

  // Custom flat(depth)
  const customFlat = (arr, depth = 1) => {
    const result = [];
    const currentDepth = Number(depth);

    const flatten = (source, remainingDepth) => {
      for (let i = 0; i < source.length; i++) {
        const element = source[i];
        if (Array.isArray(element) && remainingDepth > 0) {
          flatten(element, remainingDepth - 1);
        } else {
          result.push(element);
        }
      }
    };

    flatten(arr, currentDepth);
    return result;
  };

  const nested = [1, [2, 3], [4, [5, [6]]]];
  const snapshot = JSON.stringify(nested);

  console.assert(
    JSON.stringify(customFlat(nested, 1)) === JSON.stringify(nested.flat(1)),
    "customFlat: не збігається з flat(1)"
  );
  console.assert(
    JSON.stringify(customFlat(nested, 2)) === JSON.stringify(nested.flat(2)),
    "customFlat: не збігається з flat(2)"
  );
  console.assert(
    JSON.stringify(customFlat(nested, Infinity)) === JSON.stringify(nested.flat(Infinity)),
    "customFlat: не збігається з flat(Infinity)"
  );
  console.assert(
    JSON.stringify(nested) === snapshot,
    "customFlat: вихідний масив було змінено"
  );
})();