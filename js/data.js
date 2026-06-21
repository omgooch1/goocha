/**
 * Начальные данные каталога, контактов и изображений.
 */
const ImageMap = {
  ski: 'images/ski.svg',
  snowboard: 'images/snowboard.svg',
  boots: 'images/boots.svg',
  accessories: 'images/accessories.svg',
  clothing: 'images/clothing.svg',
  kit: 'images/kit.svg',
};

const SeedData = {
  catalog: [
    {
      id: 'ski-adult',
      category: 'ski',
      name: 'Горные лыжи (взрослые)',
      description: 'Универсальные лыжи для трасс средней сложности. Ростовка 160–185 см.',
      pricePerDay: 1200,
      deposit: 5000,
      available: 24,
      image: ImageMap.ski,
    },
    {
      id: 'ski-junior',
      category: 'ski',
      name: 'Горные лыжи (детские)',
      description: 'Лёгкие детские лыжи с безопасными креплениями. Ростовка 100–150 см.',
      pricePerDay: 800,
      deposit: 3000,
      available: 18,
      image: ImageMap.ski,
    },
    {
      id: 'ski-boots',
      category: 'boots',
      name: 'Лыжные ботинки',
      description: 'Комфортные ботинки с регулируемой жёсткостью. Размеры 35–47.',
      pricePerDay: 600,
      deposit: 2500,
      available: 40,
      image: ImageMap.boots,
    },
    {
      id: 'ski-poles',
      category: 'accessories',
      name: 'Лыжные палки',
      description: 'Алюминиевые палки с регулируемой длиной.',
      pricePerDay: 200,
      deposit: 500,
      available: 50,
      image: ImageMap.accessories,
    },
    {
      id: 'snowboard-adult',
      category: 'snowboard',
      name: 'Сноуборд (взрослый)',
      description: 'All-mountain доска для трасс и фрирайда. Размеры 150–162 см.',
      pricePerDay: 1300,
      deposit: 6000,
      available: 20,
      image: ImageMap.snowboard,
    },
    {
      id: 'snowboard-junior',
      category: 'snowboard',
      name: 'Сноуборд (детский)',
      description: 'Мягкая доска для начинающих райдеров. Размеры 120–145 см.',
      pricePerDay: 900,
      deposit: 3500,
      available: 12,
      image: ImageMap.snowboard,
    },
    {
      id: 'sb-boots',
      category: 'boots',
      name: 'Ботинки для сноуборда',
      description: 'Ботинки soft/medium flex. Размеры 35–47.',
      pricePerDay: 700,
      deposit: 3000,
      available: 30,
      image: ImageMap.boots,
    },
    {
      id: 'helmet',
      category: 'accessories',
      name: 'Шлем',
      description: 'Защитный шлем с вентиляцией. Размеры S–XL.',
      pricePerDay: 350,
      deposit: 1500,
      available: 35,
      image: ImageMap.accessories,
    },
    {
      id: 'goggles',
      category: 'accessories',
      name: 'Маска / очки',
      description: 'Антифог-линза, UV-защита. Универсальная посадка.',
      pricePerDay: 300,
      deposit: 1200,
      available: 28,
      image: ImageMap.accessories,
    },
    {
      id: 'suit',
      category: 'clothing',
      name: 'Горнолыжный костюм',
      description: 'Мембранная куртка + штаны. Размеры XS–XXL.',
      pricePerDay: 900,
      deposit: 4000,
      available: 15,
      image: ImageMap.clothing,
    },
    {
      id: 'kit-ski-full',
      category: 'kit',
      name: 'Комплект «Лыжник»',
      description: 'Лыжи + ботинки + палки + шлем. Экономия 15%.',
      pricePerDay: 2200,
      deposit: 9000,
      available: 10,
      image: ImageMap.kit,
    },
    {
      id: 'kit-sb-full',
      category: 'kit',
      name: 'Комплект «Сноубордист»',
      description: 'Доска + ботинки + шлем. Экономия 15%.',
      pricePerDay: 2100,
      deposit: 9500,
      available: 8,
      image: ImageMap.kit,
    },
  ],

  categories: [
    { id: 'all', label: 'Весь ассортимент' },
    { id: 'ski', label: 'Лыжи' },
    { id: 'snowboard', label: 'Сноуборды' },
    { id: 'boots', label: 'Ботинки' },
    { id: 'accessories', label: 'Аксессуары' },
    { id: 'clothing', label: 'Одежда' },
    { id: 'kit', label: 'Комплекты' },
  ],

  contacts: {
    phone: '+7 (347) 123-45-67',
    phoneAlt: '+7 (999) 876-54-32',
    email: 'info@abzakovo24.ru',
    address: 'Республика Башкортостан, Абзаково, ул. Горная, 24',
    hours: 'Ежедневно 08:00 — 21:00',
    telegram: '@abzakovo24',
    mapLat: 53.829,
    mapLon: 58.593,
  },
};

function initializeStorage() {
  if (Storage.getVersion() < DATA_VERSION) {
    Storage.setCatalog(SeedData.catalog);
    Storage.setVersion(DATA_VERSION);
  }
}
