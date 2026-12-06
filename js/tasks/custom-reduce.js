(function () {
  "use strict";

  // Custom reduce
  const customReduce = (arr, fn, ...rest) => {
    const hasInitial = rest.length > 0;

    if (arr.length === 0 && !hasInitial) {
      throw new TypeError("Reduce of empty array with no initial value");
    }

    let accumulator = hasInitial ? rest[0] : arr[0];
    const startIndex = hasInitial ? 0 : 1;

    for (let i = startIndex; i < arr.length; i++) {
      accumulator = fn(accumulator, arr[i], i, arr);
    }

    return accumulator;
  };

  const arr = [1, 2, 3, 4];
  const sum = (acc, val) => acc + val;

  const builtInWithInit = arr.reduce(sum, 10);
  const customWithInit = customReduce(arr, sum, 10);

  const builtInWithoutInit = arr.reduce(sum);
  const customWithoutInit = customReduce(arr, sum);

  console.assert(
    builtInWithInit === customWithInit,
    "customReduce: не збігається з вбудованим reduce при наявності initialValue"
  );
  console.assert(
    builtInWithoutInit === customWithoutInit,
    "customReduce: не збігається з вбудованим reduce без initialValue"
  );
  console.assert(
    customReduce([], sum, 0) === 0,
    "customReduce: некоректна обробка порожнього масиву з initialValue"
  );

  let threwOnEmpty = false;
  try {
    customReduce([], sum);
  } catch (err) {
    threwOnEmpty = err instanceof TypeError;
  }
  console.assert(
    threwOnEmpty,
    "customReduce: порожній масив без initialValue має викидати TypeError"
  );

  console.assert(
    JSON.stringify(arr) === JSON.stringify([1, 2, 3, 4]),
    "customReduce: вхідний масив було змінено"
  );
})();