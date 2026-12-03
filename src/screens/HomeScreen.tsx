import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { useResponsive } from '../utils/responsive';

const FALLBACK_DISH_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop';

export default function HomeScreen({ navigation }: any) {
  const { addToCart, totalCount, subtotal } = useCart();
  const { width, height } = useWindowDimensions();
  const resp =
    typeof useResponsive === 'function'
      ? useResponsive()
      : {
          width,
          height,
          device: width >= 1024 ? ('desktop' as const) : width >= 600 ? ('tablet' as const) : ('phone' as const),
          isPhone: width < 600,
          isTablet: width >= 600 && width < 1024,
          isDesktop: width >= 1024,
          columns: width >= 1024 ? 3 : width >= 600 ? 2 : 1,
          containerMaxWidth: width >= 1024 ? 1160 : width >= 600 ? 860 : undefined,
          horizontalPadding: width >= 1024 ? 28 : width >= 600 ? 22 : 16,
          scale: (s: number) => s,
          font: (s: number) => s,
        };

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('ВСЕ');
  const [addedDishId, setAddedDishId] = useState<string | null>(null);
  const [brokenImgs, setBrokenImgs] = useState<{ [key: string]: boolean }>({});
  const [profileVisible, setProfileVisible] = useState(false);
  const [menuSheetVisible, setMenuSheetVisible] = useState(false);

  const formatPrice = (num: number) =>
    `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`;

  const categories = [
    { id: '1', name: 'ВСЕ', icon: '🔥' },
    { id: '2', name: 'ПИЦЦЫ', icon: '🍕' },
    { id: '3', name: 'СУШИ', icon: '🍣' },
    { id: '4', name: 'ДОНЕРЫ', icon: '🌯' },
    { id: '5', name: 'НАПИТКИ', icon: '🥤' },
    { id: '6', name: 'КАРТОШКИ ФРИ', icon: '🍟' },
    { id: '7', name: 'СОУСЫ', icon: '🍯' },
    { id: '8', name: 'МЯСНОЕ', icon: '🥩' },
    { id: '9', name: 'САЛАТЫ', icon: '🥗' },
    { id: '10', name: 'ДОМАШНЕЕ', icon: '🍲' },
    { id: '11', name: 'КОМБО', icon: '🍱' },
  ];

  const restaurants = [
    {
      id: 'r1',
      name: 'Black Star Burger',
      rating: '4.9',
      time: '20-35 мин',
      category: 'Бургеры • Стритфуд',
      image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop',
    },
    {
      id: 'r2',
      name: 'Mio Pizza & Pasta',
      rating: '4.8',
      time: '25-40 мин',
      category: 'Итальянская • Пицца',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop',
    },
    {
      id: 'r3',
      name: 'Tokyo Sushi Bar',
      rating: '5.0',
      time: '30-45 мин',
      category: 'Японская • Роллы',
      image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=600&auto=format&fit=crop',
    },
    {
      id: 'r4',
      name: 'Doner King & Grill',
      rating: '4.7',
      time: '15-25 мин',
      category: 'Восточная • Донеры',
      image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop',
    },
  ];

  const categoryFullData: {
    [key: string]: Array<{ name: string; price: number; img: string; desc: string }>;
  } = {
    ПИЦЦЫ: [
      { name: 'Пепперони с халапеньо и двойным сыром', price: 3900, img: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&auto=format&fit=crop', desc: '450 г • Острая пикантная пицца' },
      { name: 'Четыре сыра премиум (Дорблю, Пармезан)', price: 4200, img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop', desc: '500 г • Нежный сливочный вкус' },
      { name: 'Мясное ассорти BBQ с беконом и говядиной', price: 4600, img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop', desc: '550 г • Фирменный соус BBQ' },
      { name: 'Маргарита классическая со свежим базиликом', price: 3100, img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&auto=format&fit=crop', desc: '400 г • Итальянская классика' },
      { name: 'Цыпленок ранч с шампиньонами и моцареллой', price: 3800, img: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=600&auto=format&fit=crop', desc: '480 г • Соус ранч, грибы' },
      { name: 'Гавайская с карамелизированным ананасом', price: 3500, img: 'https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?w=600&auto=format&fit=crop', desc: '460 г • Кисло-сладкий баланс' },
      { name: 'Диабло с острыми колбасками чоризо', price: 4000, img: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=600&auto=format&fit=crop', desc: '470 г • Экстремально остро' },
      { name: 'Грибной жюльен с трюфельным маслом', price: 4300, img: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&auto=format&fit=crop', desc: '490 г • Лесные грибы, бешамель' },
      { name: 'Мексиканская с перцем чили и кукурузой', price: 3700, img: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=600&auto=format&fit=crop', desc: '510 г • Острая сальса' },
      { name: 'Сырный цыпленок с бортиком Чеддер', price: 3950, img: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=600&auto=format&fit=crop', desc: '480 г • Сырный бортик' },
      { name: 'Карбонара с хрустящим беконом и яйцом', price: 4150, img: 'https://images.unsplash.com/photo-1548365328-8c6db3220e4c?w=600&auto=format&fit=crop', desc: '490 г • Сливочный соус' },
      { name: 'Вегетарианская с печеными баклажанами', price: 3400, img: 'https://images.unsplash.com/photo-1600628422019-40d5c3a4c3a4?w=600&auto=format&fit=crop', desc: '450 г • Овощи гриль' },
    ],
    СУШИ: [
      { name: 'Филадельфия классик с двойным лососем', price: 4800, img: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop', desc: '280 г • Охлажденный лосось' },
      { name: 'Дракон золотой с копченым угрем', price: 5200, img: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=600&auto=format&fit=crop', desc: '300 г • Унаги соус, кунжут' },
      { name: 'Калифорния в икре тобико со снежным крабом', price: 4100, img: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop', desc: '260 г • Авокадо, огурец' },
      { name: 'Запеченный сет с лососем и сырной шапкой', price: 5900, img: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=600&auto=format&fit=crop', desc: '350 г • Подается горячим' },
      { name: 'Ролл с острым желтоперым тунцом', price: 3900, img: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=600&auto=format&fit=crop', desc: '250 г • Спайси соус' },
      { name: 'Нигири сет премиум (лосось, угорь, тунец)', price: 3200, img: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=600&auto=format&fit=crop', desc: '200 г • 6 классических нигири' },
      { name: 'Гункан с натуральной красной икрой', price: 2800, img: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop', desc: '120 г • Икра кеты' },
      { name: 'Темпура ролл с тигровой креветкой', price: 4500, img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop', desc: '310 г • Хрустящий кляр' },
      { name: 'Канада ролл с угрем и сливочным сыром', price: 5100, img: 'https://images.unsplash.com/photo-1562802378-063ec186a863?w=600&auto=format&fit=crop', desc: '290 г • Соус унаги' },
      { name: 'Аляска ролл с лососем и авокадо', price: 3800, img: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600&auto=format&fit=crop', desc: '270 г • Легкий свежий вкус' },
    ],
    ДОНЕРЫ: [
      { name: 'Донер в хрустящем лаваше классический', price: 2100, img: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop', desc: '350 г • Куриное филе, соус' },
      { name: 'Донер сырный с тянущимся сулугуни', price: 2400, img: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop', desc: '380 г • Много расплавленного сыра' },
      { name: 'Мега донер с мраморной говядиной', price: 2900, img: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=600&auto=format&fit=crop', desc: '420 г • Мясо на углях' },
      { name: 'Донер-бокс с картофелем фри и овощами', price: 2700, img: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=600&auto=format&fit=crop', desc: '400 г • Подается в коробочке' },
      { name: 'Острый донер с перцем халапеньо', price: 2300, img: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&auto=format&fit=crop', desc: '360 г • Пикантный соус чили' },
      { name: 'Шаурма королевская в пышной пите', price: 2500, img: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=600&auto=format&fit=crop', desc: '390 г • Чесночный соус' },
      { name: 'Двойной мясной донер XXL', price: 3300, img: 'https://images.unsplash.com/photo-1551782450-17144efb9c50?w=600&auto=format&fit=crop', desc: '500 г • Увеличенная порция мяса' },
    ],
    НАПИТКИ: [
      { name: 'Кока-Кола классическая 0.5л', price: 600, img: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop', desc: '500 мл • Сильногазированная' },
      { name: 'Фирменный цитрусовый лимонад с мятой', price: 1200, img: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop', desc: '400 мл • Рецепт шефа' },
      { name: 'Холодный чай с персиком и льдом', price: 800, img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop', desc: '500 мл • Освежающий' },
      { name: 'Свежевыжатый апельсиновый фреш', price: 1500, img: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&auto=format&fit=crop', desc: '300 мл • 100% натуральный сок' },
      { name: 'Энергетический напиток Red Bull', price: 1100, img: 'https://images.unsplash.com/photo-1543253687-c931c8e01820?w=600&auto=format&fit=crop', desc: '250 мл • Заряд бодрости' },
      { name: 'Молочный коктейль клубничный с пломбиром', price: 1400, img: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop', desc: '350 мл • Густой и сливочный' },
      { name: 'Домашний ягодный морс из клюквы', price: 750, img: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&auto=format&fit=crop', desc: '400 мл • Без консервантов' },
      { name: 'Айс-латте с карамельным сиропом', price: 1350, img: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop', desc: '350 мл • Кофе и холодное молоко' },
    ],
    'КАРТОШКИ ФРИ': [
      { name: 'Картофель фри золотистый стандартный', price: 900, img: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop', desc: '150 г • Хрустящая корочка' },
      { name: 'Картофель по-деревенски с травами', price: 1100, img: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=600&auto=format&fit=crop', desc: '180 г • Дольки с чесноком' },
      { name: 'Фри с горячим сырным соусом и беконом', price: 1600, img: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=600&auto=format&fit=crop', desc: '220 г • Залито чеддером' },
      { name: 'Батат фри хрустящий сладковатый', price: 1800, img: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=600&auto=format&fit=crop', desc: '160 г • Премиальный батат' },
      { name: 'Большой баскет картошки фри на компанию', price: 1450, img: 'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=600&auto=format&fit=crop', desc: '300 г • Семейный формат' },
    ],
    СОУСЫ: [
      { name: 'Фирменный чесночный соус шефа', price: 350, img: 'https://images.unsplash.com/photo-1472476443507-c3a598c9d789?w=600&auto=format&fit=crop', desc: '50 г • Нежная текстура' },
      { name: 'Острый соус Барбекю с дымком', price: 350, img: 'https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?w=600&auto=format&fit=crop', desc: '50 г • Аромат костра' },
      { name: 'Сырный соус Чеддер густой', price: 400, img: 'https://images.unsplash.com/photo-1585325701165-351af916e581?w=600&auto=format&fit=crop', desc: '50 г • Настоящий сыр' },
      { name: 'Кисло-сладкий соус с ананасом', price: 350, img: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=600&auto=format&fit=crop', desc: '50 г • Для наггетсов и фри' },
      { name: 'Острый соус Чили-Табаско', price: 380, img: 'https://images.unsplash.com/photo-1607532941433-304659e8198a?w=600&auto=format&fit=crop', desc: '30 г • Жгучий' },
    ],
    МЯСНОЕ: [
      { name: 'Стейк Рибай на гриле с розмарином', price: 7900, img: 'https://images.unsplash.com/photo-1558030006-450675393462?w=600&auto=format&fit=crop', desc: '350 г • Мраморная говядина' },
      { name: 'Куриные крылышки BBQ в медовой глазури', price: 3400, img: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&auto=format&fit=crop', desc: '400 г • 10 сочных крыльев' },
      { name: 'Шашлык из сочной баранины на углях', price: 4900, img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop', desc: '350 г • С маринованным луком' },
      { name: 'Свиные ребрышки в глазури BBQ', price: 5600, img: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop', desc: '450 г • Тают во рту' },
      { name: 'Мясное ассорти гриль (для компании)', price: 9500, img: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600&auto=format&fit=crop', desc: '900 г • Стейк, крылья, люля' },
      { name: 'Люля-кебаб из говядины с зеленью', price: 3600, img: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&auto=format&fit=crop', desc: '300 г • Рубленое мясо' },
    ],
    САЛАТЫ: [
      { name: 'Цезарь с хрустящим цыпленком и пармезаном', price: 2600, img: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=600&auto=format&fit=crop', desc: '250 г • Айсберг, гренки, соус' },
      { name: 'Греческий салат с сыром фетакса и маслинами', price: 2300, img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop', desc: '270 г • Свежие овощи' },
      { name: 'Салат с тигровыми креветками и авокадо', price: 3400, img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop', desc: '240 г • Цитрусовая заправка' },
      { name: 'Теплый салат с телятиной и баклажанами', price: 3100, img: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&auto=format&fit=crop', desc: '280 г • Пикантный соус' },
    ],
    ДОМАШНЕЕ: [
      { name: 'Пельмени домашние ручной лепки со сметаной', price: 2400, img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop', desc: '350 г • Натуральный фарш' },
      { name: 'Борщ украинский с пампушками и чесноком', price: 2200, img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&auto=format&fit=crop', desc: '400 мл • Наваристый бульон' },
      { name: 'Котлета по-киевски с картофельным пюре', price: 2800, img: 'https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=600&auto=format&fit=crop', desc: '380 г • Сливочное масло внутри' },
      { name: 'Плов узбекский праздничный с говядиной', price: 2900, img: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=600&auto=format&fit=crop', desc: '400 г • Рис девзира, нут' },
      { name: 'Манты узбекские рубленые на пару (4 шт)', price: 2600, img: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=600&auto=format&fit=crop', desc: '320 г • Тонкое тесто' },
    ],
    КОМБО: [
      { name: 'Мега Комбо для большой компании', price: 8900, img: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600&auto=format&fit=crop', desc: '1.5 кг • 2 пиццы, крылья, фри, кола' },
      { name: 'Комбо Близкие: 2 бургера + 2 фри + 2 колы', price: 5500, img: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop', desc: 'Идеально на двоих' },
      { name: 'Пицца-Комбо: 2 большие пиццы + 1.5л морс', price: 7200, img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop', desc: 'Выгода 25%' },
      { name: 'Студенческий сет: донер + фри + напиток', price: 2990, img: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop', desc: 'Быстро и сытно' },
      { name: 'Суши-Комбо Вечер: 3 топовых ролла + лимонад', price: 9800, img: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop', desc: 'Филадельфия, Дракон, Калифорния' },
    ],
  };

  const allDishes: Array<{
    id: string;
    name: string;
    category: string;
    restaurant: string;
    price: string;
    rating: string;
    time: string;
    image: string;
    desc: string;
    rawPrice: number;
  }> = [];

  Object.keys(categoryFullData).forEach((catKey) => {
    categoryFullData[catKey].forEach((item, index) => {
      allDishes.push({
        id: `${catKey}-${index + 1}`,
        name: item.name,
        category: catKey,
        restaurant: 'FooDe Premium Kitchen',
        price: `${item.price.toLocaleString()} ₸`,
        rawPrice: item.price,
        rating: (4.7 + (index % 4) * 0.1).toFixed(1),
        time: `${20 + (index % 3) * 5} мин`,
        image: item.img,
        desc: item.desc,
      });
    });
  });

  const normalizeText = (str: string) =>
    str.toLowerCase().replace(/ё/g, 'е').trim();

  const cleanQuery = normalizeText(searchQuery);
  const isSearching = cleanQuery.length > 0;

  const filteredDishes = allDishes.filter((dish) => {
    if (isSearching) {
      const hayName = normalizeText(dish.name);
      const hayDesc = normalizeText(dish.desc);
      const hayCat = normalizeText(dish.category);
      return (
        hayName.includes(cleanQuery) ||
        hayDesc.includes(cleanQuery) ||
        hayCat.includes(cleanQuery)
      );
    }

    return activeCategory === 'ВСЕ' || dish.category === activeCategory;
  });

  const handleQuickAdd = (dish: (typeof allDishes)[number]) => {
    addToCart({
      id: `${dish.id}-Стандарт`,
      name: dish.name,
      size: 'Стандарт',
      price: dish.rawPrice,
      image: dish.image,
    });
    setAddedDishId(dish.id);
    setTimeout(() => {
      setAddedDishId((curr) => (curr === dish.id ? null : curr));
    }, 900);
  };

  const dishCardWidth =
    resp.columns === 1
      ? undefined
      : `${Math.floor((100 - (resp.columns - 1) * 2) / resp.columns)}%`;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: resp.horizontalPadding },
          resp.containerMaxWidth
            ? { maxWidth: resp.containerMaxWidth, width: '100%', alignSelf: 'center' }
            : null,
        ]}
      >
        {/* Шапка */}
        <View style={styles.header}>
          <View>
            <Text style={styles.deliveryLabel}>Доставка в</Text>
            <TouchableOpacity
              style={styles.addressButton}
              onPress={() => navigation?.navigate?.('Location')}
            >
              <Text style={styles.addressText}>ул. Достык, 45, кв. 12</Text>
              <Text style={styles.dropdownArrow}> ▼</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.menuBtn}
              onPress={() => setMenuSheetVisible(true)}
            >
              <Text style={styles.menuBtnText}>☰ Меню</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cartHeaderBtn}
              onPress={() => navigation?.navigate?.('Cart')}
            >
              <Text style={styles.cartHeaderText}>🛒 {totalCount}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => setProfileVisible(true)}
            >
              <Text style={styles.profileInitial}>YD</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Поисковая строка */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="🔍 Поиск блюда, ингредиента или категории..."
            placeholderTextColor={COLORS.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearSearchBtn}
              onPress={() => setSearchQuery('')}
            >
              <Text style={styles.clearSearchText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Баннер */}
        <View style={styles.promoBanner}>
          <Text style={styles.promoTag}>
            ⚡ 11 КАТЕГОРИЙ • {allDishes.length} УНИКАЛЬНЫХ БЛЮД • {resp.device.toUpperCase()}
          </Text>
          <Text style={styles.promoTitle}>Премиальный каталог FooDe</Text>
          <Text style={styles.promoSubtitle}>
            Никаких повторов — свежие позиции в каждом разделе
          </Text>
        </View>

        {/* Категории */}
        <Text style={styles.sectionTitle}>Категории меню</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          {categories.map((cat) => {
            const isActive = activeCategory === cat.name;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                onPress={() => setActiveCategory(cat.name)}
              >
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
                <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Рестораны */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {isSearching ? `🔎 Поиск: "${searchQuery.trim()}"` : `🔥 Меню: ${activeCategory}`}
          </Text>
          <Text style={styles.dishCountBadge}>Найдено: {filteredDishes.length}</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.restaurantsScroll}>
          {restaurants.map((rest) => (
            <TouchableOpacity
              key={rest.id}
              style={styles.restaurantCard}
              onPress={() =>
                navigation?.navigate?.('Category', { restaurantName: rest.name })
              }
            >
              <Image source={{ uri: rest.image }} style={styles.restaurantImage} />
              <View style={styles.restaurantInfo}>
                <Text style={styles.restaurantName} numberOfLines={1}>
                  {rest.name}
                </Text>
                <Text style={styles.restaurantCategory}>{rest.category}</Text>
                <View style={styles.restaurantMeta}>
                  <Text style={styles.restaurantRating}>★ {rest.rating}</Text>
                  <Text style={styles.restaurantTime}> • ⏱ {rest.time}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Список блюд */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🔥 Меню: {activeCategory}</Text>
          <Text style={styles.dishCountBadge}>Найдено: {filteredDishes.length}</Text>
        </View>

        {filteredDishes.length === 0 ? (
          <View style={styles.emptySearchBox}>
            <Text style={styles.emptySearchTitle}>Ничего не найдено</Text>
            <Text style={styles.emptySearchSub}>
              Попробуй другой запрос или сбрось фильтры категории и поиска
            </Text>
            <TouchableOpacity
              style={styles.resetFiltersBtn}
              onPress={() => {
                setSearchQuery('');
                setActiveCategory('ВСЕ');
              }}
            >
              <Text style={styles.resetFiltersText}>Сбросить фильтры</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View
            style={[
              styles.dishesList,
              resp.columns > 1 && {
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
              },
            ]}
          >
            {filteredDishes.map((dish) => {
              const isJustAdded = addedDishId === dish.id;
              return (
                <TouchableOpacity
                  key={dish.id}
                  style={[
                    styles.dishCard,
                    dishCardWidth ? ({ width: dishCardWidth, marginBottom: 14 } as any) : null,
                  ]}
                  onPress={() => navigation?.navigate?.('DishDetails', { dish })}
                >
                  <Image
                    source={{ uri: brokenImgs[dish.id] ? FALLBACK_DISH_IMAGE : dish.image }}
                    style={styles.dishImage}
                    onError={() => setBrokenImgs((prev) => ({ ...prev, [dish.id]: true }))}
                  />
                  <View style={styles.dishInfo}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.dishName} numberOfLines={1}>
                        {dish.name}
                      </Text>
                      <Text style={styles.dishRating}>★ {dish.rating}</Text>
                    </View>
                    <Text style={styles.dishDesc} numberOfLines={1}>
                      {dish.desc}
                    </Text>

                    <View style={styles.dishFooter}>
                      <Text style={styles.dishPrice}>{dish.price}</Text>
                      <TouchableOpacity
                        style={[styles.addDishBtn, isJustAdded && styles.addDishBtnDone]}
                        onPress={() => handleQuickAdd(dish)}
                      >
                        <Text
                          style={[
                            styles.addDishBtnText,
                            isJustAdded && styles.addDishBtnTextDone,
                          ]}
                        >
                          {isJustAdded ? '✓ В корзине' : '+ В корзину'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Плавающая панель корзины снизу */}
      {totalCount > 0 && (
        <TouchableOpacity
          style={[
            styles.floatingCart,
            resp.containerMaxWidth
              ? { maxWidth: resp.containerMaxWidth, alignSelf: 'center', width: '92%' }
              : null,
          ]}
          onPress={() => navigation?.navigate?.('Cart')}
        >
          <Text style={styles.floatingCartText}>🛒 Корзина ({totalCount} шт.)</Text>
          <Text style={styles.floatingCartPrice}>{formatPrice(subtotal)} →</Text>
        </TouchableOpacity>
      )}

      {/* Модальное меню навигации */}
      <Modal
        visible={menuSheetVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuSheetVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Навигация FooDe</Text>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuSheetVisible(false);
                setActiveCategory('ВСЕ');
              }}
            >
              <Text style={styles.modalItemText}>🍽 Все блюда ({allDishes.length})</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuSheetVisible(false);
                navigation?.navigate?.('Category');
              }}
            >
              <Text style={styles.modalItemText}>🏪 Каталог по ресторанам</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuSheetVisible(false);
                navigation?.navigate?.('Cart');
              }}
            >
              <Text style={styles.modalItemText}>🛒 Корзина ({totalCount})</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuSheetVisible(false);
                navigation?.navigate?.('OrderTracking');
              }}
            >
              <Text style={styles.modalItemText}>🛵 Отслеживание заказа</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setMenuSheetVisible(false)}
            >
              <Text style={styles.modalCloseText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Модальное окно профиля */}
      <Modal
        visible={profileVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setProfileVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.profileHeaderModal}>
              <View style={styles.profileAvatarBig}>
                <Text style={styles.profileAvatarBigText}>YD</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName}>Yermurat Donov</Text>
                <Text style={styles.profileSub}>FooDe Gold Member • Алматы</Text>
              </View>
            </View>

            <View style={styles.profileInfoBox}>
              <Text style={styles.profileInfoLabel}>Адрес по умолчанию:</Text>
              <Text style={styles.profileInfoValue}>ул. Достык, 45, кв. 12</Text>
              <Text style={[styles.profileInfoLabel, { marginTop: 10 }]}>Товаров в корзине:</Text>
              <Text style={styles.profileInfoValue}>
                {totalCount} шт. ({formatPrice(subtotal)})
              </Text>
            </View>

            <TouchableOpacity
              style={styles.modalPrimaryBtn}
              onPress={() => {
                setProfileVisible(false);
                navigation?.navigate?.('Location');
              }}
            >
              <Text style={styles.modalPrimaryText}>Изменить адрес доставки</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setProfileVisible(false);
                navigation?.navigate?.('Login');
              }}
            >
              <Text style={styles.modalItemText}>🔐 Экран входа / аккаунта</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setProfileVisible(false)}
            >
              <Text style={styles.modalCloseText}>Закрыть профиль</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingVertical: SIZES.padding, paddingBottom: 95 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deliveryLabel: { color: COLORS.textSecondary, fontSize: 12 },
  addressButton: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  addressText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: 'bold' },
  dropdownArrow: { color: COLORS.primary, fontSize: 10, marginLeft: 4 },
  menuBtn: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuBtnText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: 'bold' },
  cartHeaderBtn: {
    backgroundColor: '#252212',
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  cartHeaderText: { color: COLORS.primary, fontSize: 13, fontWeight: 'bold' },
  profileButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  profileInitial: { color: COLORS.primary, fontWeight: 'bold', fontSize: 13 },
  searchContainer: { marginBottom: 18, position: 'relative', justifyContent: 'center' },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    paddingHorizontal: 16,
    paddingRight: 40,
    paddingVertical: 13,
    color: COLORS.textPrimary,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clearSearchBtn: {
    position: 'absolute',
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2C2C2E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearSearchText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: 'bold' },
  promoBanner: {
    backgroundColor: '#1E1B0A',
    borderRadius: SIZES.radius,
    padding: 18,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  promoTag: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },
  promoTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: 'bold' },
  promoSubtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 6,
  },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  seeAllText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  dishCountBadge: { color: COLORS.textSecondary, fontSize: 12 },
  categoriesScroll: { marginBottom: 22 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 22,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryIcon: { fontSize: 16, marginRight: 6 },
  categoryText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 13 },
  categoryTextActive: { color: '#000000', fontWeight: 'bold' },
  restaurantsScroll: { marginBottom: 22 },
  restaurantCard: {
    width: 220,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 14,
  },
  restaurantImage: { width: '100%', height: 120 },
  restaurantInfo: { padding: 12 },
  restaurantName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: 'bold' },
  restaurantCategory: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  restaurantMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  restaurantRating: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  restaurantTime: { color: COLORS.textSecondary, fontSize: 12 },
  dishesList: { gap: 14 },
  dishCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
  },
  dishImage: { width: 116, height: 116 },
  dishInfo: { flex: 1, padding: 11, justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dishName: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 6,
  },
  dishRating: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  dishDesc: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  dishFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  dishPrice: { color: COLORS.primary, fontSize: 15, fontWeight: 'bold' },
  addDishBtn: {
    backgroundColor: '#252212',
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addDishBtnDone: { backgroundColor: COLORS.primary },
  addDishBtnText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  addDishBtnTextDone: { color: '#000000' },
  emptySearchBox: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptySearchTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  emptySearchSub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
  },
  resetFiltersBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  resetFiltersText: { color: '#000000', fontWeight: 'bold', fontSize: 13 },
  floatingCart: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  floatingCartText: { color: '#000000', fontWeight: 'bold', fontSize: 15 },
  floatingCartPrice: { color: '#000000', fontWeight: '900', fontSize: 16 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 10,
  },
  modalTitle: { color: COLORS.primary, fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  modalItem: {
    backgroundColor: '#121212',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalItemText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600' },
  modalPrimaryBtn: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalPrimaryText: { color: '#000000', fontSize: 14, fontWeight: 'bold' },
  modalCloseBtn: {
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  modalCloseText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  profileHeaderModal: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  profileAvatarBig: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#252212',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarBigText: { color: COLORS.primary, fontSize: 16, fontWeight: 'bold' },
  profileName: { color: COLORS.textPrimary, fontSize: 17, fontWeight: 'bold' },
  profileSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  profileInfoBox: {
    backgroundColor: '#121212',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 4,
  },
  profileInfoLabel: { color: COLORS.textSecondary, fontSize: 11 },
  profileInfoValue: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600', marginTop: 2 },
});