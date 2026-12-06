(function (App) {
  "use strict";

  const items = App.storage.load();
  App.events.bind(items);
})(window.App);