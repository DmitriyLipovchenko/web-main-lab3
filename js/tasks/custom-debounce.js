(function () {
  "use strict";

  // Custom debounce
  const customDebounce = (fn, delay) => {
    let timerId;
    return function (...args) {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        fn.apply(this, args);
      }, delay);
    };
  };

  let callsCount = 0;
  let lastQuery = "";

  const debouncedSearch = customDebounce((query) => {
    callsCount += 1;
    lastQuery = query;
  }, 150);

  debouncedSearch("n");
  debouncedSearch("no");
  debouncedSearch("not");
  debouncedSearch("notebook");

  console.assert(
    callsCount === 0,
    "customDebounce: обробник не має викликатися миттєво до завершення затримки"
  );

  setTimeout(() => {
    console.assert(callsCount === 1, "customDebounce: на серію швидких викликів має припадати 1 виклик");
    console.assert(lastQuery === "notebook", "customDebounce: має передатися аргумент останнього виклику");
  }, 220);
})();