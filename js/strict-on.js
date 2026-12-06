(function () {
  "use strict";

  console.group("=== СТРОГИЙ РЕЖИМ (strict-on.js) ===");

  const check = (label, fn) => {
    try {
      console.log(`${label} →`, fn());
    } catch (error) {
      console.log(`${label} → ${error.name}: ${error.message}`);
    }
  };

  // Ситуації під час виконання
  check("1. Присвоєння неоголошеній змінній", () => {
    strictLeakedVar = 42;
    return strictLeakedVar;
  });

  check("2. this у функції, викликаній без об'єкта", function () {
    return this === undefined ? "undefined" : String(this);
  });

  const frozenObj = Object.freeze({ port: 8080 });
  check("3. Запис у властивість замороженого об'єкта", () => {
    frozenObj.port = 3000;
    return frozenObj.port;
  });

  const readOnlyObj = {};
  Object.defineProperty(readOnlyObj, "version", {
    value: 1,
    writable: false,
    configurable: false,
  });
  check("4. Запис у властивість лише для читання", () => {
    readOnlyObj.version = 2;
    return readOnlyObj.version;
  });

  // Помилки розбору через new Function (усередині try...catch)
  check("5. Помилка розбору: інструкція with", () => {
    const fn = new Function('"use strict"; with (Math) { return PI; }');
    return fn();
  });

  check("6. Помилка розбору: вісімковий літерал 010", () => {
    const fn = new Function('"use strict"; return 010;');
    return fn();
  });

  console.groupEnd();
})();