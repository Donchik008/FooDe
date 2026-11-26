import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { useCart } from '../context/CartContext';

export default function DishDetailsScreen({ route, navigation }: any) {
  const { addToCart, totalCount } = useCart();

  const dish = route?.params?.dish || {
    id: 'default-dish-1',
    name: 'Фирменное блюдо FooDe',
    price: '3 900 ₸',
    rating: '4.9',
    time: '25 мин',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600',
    desc: 'Свежие ингредиенты и фирменный соус от шеф-повара',
    category: 'Блюда',
  };

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<
    'Маленькая' | 'Стандарт' | 'Большая (Мега)'
  >('Стандарт');
  const [added, setAdded] = useState(false);

  const basePrice =
    typeof dish.rawPrice === 'number'
      ? dish.rawPrice
      : Number(String(dish.price).replace(/\D/g, '')) || 3500;

  const sizeModifier =
    selectedSize === 'Маленькая' ? -500 : selectedSize === 'Большая (Мега)' ? 800 : 0;

  const unitPrice = Math.max(300, basePrice + sizeModifier);
  const totalPrice = unitPrice * quantity;

  const formatPrice = (num: number) =>
    `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`;

  const handleAddToCart = () => {
    addToCart(
      {
        id: `${dish.id || dish.name}-${selectedSize}`,
        name: dish.name,
        size: selectedSize,
        price: unitPrice,
        image: dish.image,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation?.goBack?.()}>
            <Text style={styles.backText}>← Назад в меню</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cartHeaderBtn}
            onPress={() => navigation?.navigate?.('Cart')}
          >
            <Text style={styles.cartHeaderText}>🛒 Корзина ({totalCount})</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.imageContainer}>
          <Image source={{ uri: dish.image }} style={styles.dishImage} />
        </View>

        <View style={styles.infoBlock}>
          <View style={styles.rowBetween}>
            <Text style={styles.dishName}>{dish.name}</Text>
            <Text style={styles.dishRating}>★ {dish.rating}</Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaText}>⏱ {dish.time} доставка</Text>
            <Text style={styles.metaText}> • {formatPrice(unitPrice)} / шт.</Text>
          </View>

          <Text style={styles.sectionTitle}>Описание</Text>
          <Text style={styles.dishDescription}>
            {dish.desc}. Готовим индивидуально после оформления заказа из свежих продуктов.
          </Text>

          <Text style={styles.sectionTitle}>Размер порции</Text>
          <View style={styles.sizesRow}>
            {(['Маленькая', 'Стандарт', 'Большая (Мега)'] as const).map((size) => {
              const isSelected = selectedSize === size;
              const diffLabel =
                size === 'Маленькая'
                  ? '-500 ₸'
                  : size === 'Большая (Мега)'
                  ? '+800 ₸'
                  : 'Базовая';
              return (
                <TouchableOpacity
                  key={size}
                  style={[styles.sizeChip, isSelected && styles.sizeChipActive]}
                  onPress={() => setSelectedSize(size)}
                >
                  <Text style={[styles.sizeText, isSelected && styles.sizeTextActive]}>
                    {size}
                  </Text>
                  <Text style={[styles.sizeDiffText, isSelected && styles.sizeDiffTextActive]}>
                    {diffLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.quantityRow}>
            <Text style={styles.sectionTitle}>Количество</Text>
            <View style={styles.counterBlock}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.counterText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text style={styles.counterText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerPriceLabel}>Итого ({quantity} шт.):</Text>
          <Text style={styles.footerPrice}>{formatPrice(totalPrice)}</Text>
        </View>

        <TouchableOpacity
          style={[styles.addBtn, added && styles.addedBtnActive]}
          onPress={handleAddToCart}
        >
          <Text style={styles.addBtnText}>
            {added ? '✓ Добавлено!' : `+ В корзину • ${formatPrice(totalPrice)}`}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingBottom: 110 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    paddingTop: 10,
    marginBottom: 14,
  },
  backBtn: { paddingVertical: 6 },
  backText: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },
  cartHeaderBtn: {
    backgroundColor: '#252212',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  cartHeaderText: { color: COLORS.primary, fontSize: 13, fontWeight: 'bold' },
  imageContainer: {
    width: '100%',
    height: 270,
    backgroundColor: COLORS.surface,
    marginBottom: 20,
  },
  dishImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  infoBlock: { paddingHorizontal: SIZES.padding },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  dishName: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  dishRating: { color: COLORS.primary, fontSize: 18, fontWeight: 'bold' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  metaText: { color: COLORS.textSecondary, fontSize: 13 },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 8,
  },
  dishDescription: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },
  sizesRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  sizeChip: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sizeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sizeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  sizeTextActive: { color: '#000000', fontWeight: 'bold' },
  sizeDiffText: { color: COLORS.primary, fontSize: 11, marginTop: 3, fontWeight: '600' },
  sizeDiffTextActive: { color: '#000000' },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  counterBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    gap: 14,
  },
  counterBtn: {
    width: 34,
    height: 34,
    backgroundColor: '#252212',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: { color: COLORS.primary, fontSize: 18, fontWeight: 'bold' },
  quantityValue: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    minWidth: 20,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SIZES.padding,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerPriceLabel: { color: COLORS.textSecondary, fontSize: 11 },
  footerPrice: { color: COLORS.primary, fontSize: 20, fontWeight: 'bold' },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: SIZES.radius,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addedBtnActive: { backgroundColor: '#2E7D32' },
  addBtnText: { color: '#000000', fontSize: 14, fontWeight: 'bold' },
});