(function (App) {
  "use strict";

  const STORAGE_KEY = "techshop-catalog-v1";

  const DEFAULT_PRODUCTS = [
    {
      id: "1",
      title: "Бездротові навушники Pulse X1",
      category: "audio",
      price: 2890,
      qty: 6,
      available: true,
      discount: true,
      desc: "Накладні навушники з активним шумозаглушенням та автономністю до 35 годин.",
    },
    {
      id: "2",
      title: "Механічна клавіатура KeyCraft 75",
      category: "peripherals",
      price: 3450,
      qty: 4,
      available: true,
      discount: false,
      desc: "Компактний формат 75%, тактильні перемикачі та підсвічування з регулюванням яскравості.",
    },
    {
      id: "3",
      title: "Ергономічна миша GlidePro",
      category: "peripherals",
      price: 1690,
      qty: 10,
      available: true,
      discount: true,
      desc: "Легка бездротова миша з точним сенсором та тихими перемикачами для щоденної роботи.",
    },
    {
      id: "4",
      title: "Монітор VisionView 27 IPS",
      category: "monitors",
      price: 7990,
      qty: 3,
      available: true,
      discount: false,
      desc: "27-дюймовий екран з IPS-матрицею, частотою оновлення 100 Гц і захистом очей.",
    },
    {
      id: "5",
      title: "USB-C хаб MultiDock 7-in-1",
      category: "accessories",
      price: 1420,
      qty: 8,
      available: true,
      discount: false,
      desc: "Алюмінієвий адаптер з HDMI 4K, портами USB 3.2, кардридером і підтримкою Power Delivery.",
    },
    {
      id: "6",
      title: "Вебкамера StreamCam HD",
      category: "accessories",
      price: 1950,
      qty: 5,
      available: false,
      discount: false,
      desc: "Чітке зображення для відеозустрічей, автофокус та вбудований мікрофон із шумозаглушенням.",
    },
    {
      id: "7",
      title: "Зовнішній SSD SwiftDrive 1TB",
      category: "accessories",
      price: 3890,
      qty: 7,
      available: true,
      discount: true,
      desc: "Компактний накопичувач на 1 ТБ для швидкого перенесення файлів, проєктів і резервних копій.",
    },
    {
      id: "8",
      title: "Підставка для ноутбука ErgoLift",
      category: "accessories",
      price: 1180,
      qty: 12,
      available: true,
      discount: false,
      desc: "Регульований кут нахилу для зручної посадки за столом та покращеного охолодження пристрою.",
    },
    {
      id: "9",
      title: "Студійний мікрофон VoiceClear USB",
      category: "audio",
      price: 3150,
      qty: 5,
      available: true,
      discount: false,
      desc: "Конденсаторний мікрофон для подкастів, стрімів і дзвінків із фільтром низьких частот.",
    },
    {
      id: "10",
      title: "Ігрова гарнітура SoundWave Pro",
      category: "audio",
      price: 2490,
      qty: 9,
      available: true,
      discount: true,
      desc: "Об'ємне звучання, легке оголів'я та знімний мікрофон із шумозаглушенням.",
    },
    {
      id: "11",
      title: "Портативна колонка BassBox Mini",
      category: "audio",
      price: 1790,
      qty: 0,
      available: false,
      discount: false,
      desc: "Компактна бездротова колонка із захистом від бризок та до 14 годин роботи.",
    },
    {
      id: "12",
      title: "Монітор UltraWide 34 Curved",
      category: "monitors",
      price: 14800,
      qty: 2,
      available: true,
      discount: true,
      desc: "Широкоформатний вигнутий дисплей для зручної роботи з кількома вікнами й кодом.",
    },
    {
      id: "13",
      title: "Кронштейн настільний ArmFlex",
      category: "monitors",
      price: 1540,
      qty: 6,
      available: true,
      discount: false,
      desc: "Механічний тримач для монітора з регулюванням висоти, нахилу та повороту.",
    },
    {
      id: "14",
      title: "Килимок XL DeskMat Pro",
      category: "peripherals",
      price: 690,
      qty: 15,
      available: true,
      discount: false,
      desc: "Великий текстильний килимок з прошитим краєм і нековзною гумовою основою.",
    },
    {
      id: "15",
      title: "Бездротова клавіатура SlimKeys",
      category: "peripherals",
      price: 2290,
      qty: 4,
      available: true,
      discount: true,
      desc: "Низькопрофільна клавіатура з підтримкою підключення до трьох пристроїв одночасно.",
    },
  ];

  const cloneDefaults = () => DEFAULT_PRODUCTS.map((item) => ({ ...item }));

  const load = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return cloneDefaults();
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return cloneDefaults();
      }
      return parsed;
    } catch {
      return cloneDefaults();
    }
  };

  const save = (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
    }
  };

  const clear = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
    }
    return cloneDefaults();
  };

  App.storage = { load, save, clear };
})(window.App = window.App || {});