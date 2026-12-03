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
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { useCart } from '../context/CartContext';

const CATALOG_ITEMS = [
  {
    id: 'cat-pizza-1',
    name: 'Пепперони с халапеньо и двойным сыром',
    category: 'ПИЦЦЫ',
    restaurant: 'Mio Pizza & Pasta',
    price: 3900,
    rating: '4.9',
    time: '25 мин',
    desc: '450 г • Острая пикантная пицца на тонком тесте',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600',
  },
  {
    id: 'cat-pizza-2',
    name: 'Четыре сыра премиум',
    category: 'ПИЦЦЫ',
    restaurant: 'Mio Pizza & Pasta',
    price: 4200,
    rating: '4.8',
    time: '30 мин',
    desc: '500 г • Моцарелла, дорблю, пармезан, гауда',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600',
  },
  {
    id: 'cat-sushi-1',
    name: 'Филадельфия классик с двойным лососем',
    category: 'СУШИ',
    restaurant: 'Tokyo Sushi Bar',
    price: 4800,
    rating: '5.0',
    time: '35 мин',
    desc: '280 г • Охлажденный лосось, сливочный сыр, рис',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600',
  },
  {
    id: 'cat-sushi-2',
    name: 'Дракон золотой с угрем',
    category: 'СУШИ',
    restaurant: 'Tokyo Sushi Bar',
    price: 5200,
    rating: '4.9',
    time: '35 мин',
    desc: '300 г • Копченый угорь, унаги, кунжут, авокадо',
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=600',
  },
  {
    id: 'cat-doner-1',
    name: 'Донер в хрустящем лаваше',
    category: 'ДОНЕРЫ',
    restaurant: 'Doner King & Grill',
    price: 2100,
    rating: '4.8',
    time: '20 мин',
    desc: '350 г • Сочное куриное филе, овощи, фирменный соус',
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600',
  },
  {
    id: 'cat-meat-1',
    name: 'Стейк Рибай на гриле с розмарином',
    category: 'МЯСНОЕ',
    restaurant: 'Black Star Burger',
    price: 7900,
    rating: '4.9',
    time: '30 мин',
    desc: '350 г • Мраморная говядина прожарки medium',
    image: 'https://images.unsplash.com/photo-1558030006-450675393462?w=600',
  },
  {
    id: 'cat-combo-1',
    name: 'Мега Комбо для компании',
    category: 'КОМБО',
    restaurant: 'FooDe Premium Kitchen',
    price: 8900,
    rating: '4.9',
    time: '30 мин',
    desc: '1.5 кг • 2 пиццы, крылья, картофель фри, напитки',
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600',
  },
];

const CATEGORIES = ['ВСЕ', 'ПИЦЦЫ', 'СУШИ', 'ДОНЕРЫ', 'МЯСНОЕ', 'КОМБО'];

export default function CategoryScreen({ route, navigation }: any) {
  const { addToCart, totalCount, subtotal } = useCart();

  const initialCategory = route?.params?.category || 'ВСЕ';
  const restaurantTitle = route?.params?.restaurantName || 'Каталог блюд';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [query, setQuery] = useState('');

  const formatPrice = (num: number) =>
    `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`;

  const visibleItems = CATALOG_ITEMS.filter((item) => {
    const matchCat = selectedCategory === 'ВСЕ' || item.category === selectedCategory;
    const matchSearch =
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.restaurant.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()}>
          <Text style={styles.backText}>← Назад</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {restaurantTitle}
        </Text>
        <TouchableOpacity
          style={styles.cartBadge}
          onPress={() => navigation?.navigate?.('Cart')}
        >
          <Text style={styles.cartBadgeText}>🛒 {totalCount}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Найти блюдо или ресторан..."
          placeholderTextColor={COLORS.textSecondary}
          value={query}
          onChangeText={setQuery}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          {visibleItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              onPress={() =>
                navigation?.navigate?.('DishDetails', {
                  dish: {
                    ...item,
                    price: formatPrice(item.price),
                    rawPrice: item.price,
                  },
                })
              }
            >
              <Image source={{ uri: item.image }} style={styles.cardImage} />
              <View style={styles.cardBody}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.cardRating}>★ {item.rating}</Text>
                </View>
                <Text style={styles.cardSub}>
                  {item.restaurant} • {item.time}
                </Text>
                <Text style={styles.cardDesc} numberOfLines={1}>
                  {item.desc}
                </Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.cardPrice}>{formatPrice(item.price)}</Text>
                  <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() =>
                      addToCart({
                        id: `${item.id}-Стандарт`,
                        name: item.name,
                        size: 'Стандарт',
                        price: item.price,
                        image: item.image,
                      })
                    }
                  >
                    <Text style={styles.addBtnText}>+ В корзину</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {totalCount > 0 && (
        <TouchableOpacity
          style={styles.floatingCart}
          onPress={() => navigation?.navigate?.('Cart')}
        >
          <Text style={styles.floatingText}>🛒 Корзина ({totalCount} шт.)</Text>
          <Text style={styles.floatingPrice}>{formatPrice(subtotal)} →</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backText: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },
  headerTitle: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: 'bold',
    maxWidth: '60%',
  },
  cartBadge: {
    backgroundColor: '#252212',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  cartBadgeText: { color: COLORS.primary, fontSize: 13, fontWeight: 'bold' },
  scrollContent: { padding: SIZES.padding, paddingBottom: 95 },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  chipsRow: { marginBottom: 18 },
  chip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#000000', fontWeight: 'bold' },
  list: { gap: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
  },
  cardImage: { width: 112, height: 112 },
  cardBody: { flex: 1, padding: 11, justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 6,
  },
  cardRating: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  cardSub: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  cardDesc: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  cardPrice: { color: COLORS.primary, fontSize: 15, fontWeight: 'bold' },
  addBtn: {
    backgroundColor: '#252212',
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  addBtnText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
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
  floatingText: { color: '#000000', fontWeight: 'bold', fontSize: 15 },
  floatingPrice: { color: '#000000', fontWeight: '900', fontSize: 16 },
});