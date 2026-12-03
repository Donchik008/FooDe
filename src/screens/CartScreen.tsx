import React, { useEffect, useState } from 'react';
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
import { useResponsive } from '../utils/responsive';
import {
  CAFE_ORIGIN,
  PREP_MINUTES,
  calcDistanceKm,
  calcDrivingMinutes,
  cleanAddressForMap,
} from './LocationScreen';

const PROMO_DISCOUNTS: Record<string, number> = {
  APPSTORM: 0.5,
  FOODE: 0.25,
  NEWCART: 0.2,
};

export default function CartScreen({ navigation, route }: any) {
  const { items, addToCart, updateQuantity, clearCart, subtotal } = useCart();
  const resp = useResponsive();

  const [deliveryAddress, setDeliveryAddress] = useState(
    cleanAddressForMap(route?.params?.selectedAddress || 'проспект Достык, 45, Алматы')
  );
  const [destinationCoords, setDestinationCoords] = useState<{
    latitude: number;
    longitude: number;
  }>(
    route?.params?.destinationCoords || {
      latitude: 43.2511581,
      longitude: 76.9555666,
    }
  );
  const [addressError, setAddressError] = useState<string | null>(null);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; rate: number } | null>(null);
  const [promoStatus, setPromoStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    if (route?.params?.selectedAddress) {
      setDeliveryAddress(cleanAddressForMap(route.params.selectedAddress));
      setAddressError(null);
    }
    if (route?.params?.destinationCoords) {
      setDestinationCoords(route.params.destinationCoords);
    }
  }, [route?.params?.selectedAddress, route?.params?.destinationCoords]);

  const mapReadyAddress = cleanAddressForMap(deliveryAddress);
  const distanceKm =
    typeof route?.params?.distanceKm === 'number'
      ? route.params.distanceKm
      : calcDistanceKm(
          CAFE_ORIGIN.latitude,
          CAFE_ORIGIN.longitude,
          destinationCoords.latitude,
          destinationCoords.longitude
        );
  const drivingMinutes =
    typeof route?.params?.drivingMinutes === 'number'
      ? route.params.drivingMinutes
      : calcDrivingMinutes(distanceKm);
  const totalEtaMinutes = PREP_MINUTES + drivingMinutes;

  const formatPrice = (num: number) =>
    `${Math.round(num)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`;

  const handleApplyPromo = () => {
    const normalized = promoInput.trim().toUpperCase();

    if (!normalized) {
      setAppliedPromo(null);
      setPromoStatus({ type: 'error', text: 'Введите промокод вручную' });
      return;
    }

    const rate = PROMO_DISCOUNTS[normalized];
    if (rate !== undefined) {
      setAppliedPromo({ code: normalized, rate });
      setPromoStatus({
        type: 'success',
        text: `Промокод применен: скидка ${Math.round(rate * 100)}%`,
      });
    } else {
      setAppliedPromo(null);
      setPromoStatus({
        type: 'error',
        text: 'Неверный промокод',
      });
    }
  };

  const handleClearPromo = () => {
    setPromoInput('');
    setAppliedPromo(null);
    setPromoStatus(null);
  };

  const discountAmount = appliedPromo ? Math.round(subtotal * appliedPromo.rate) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleCheckout = () => {
    if (items.length === 0) return;

    const trimmedAddress = deliveryAddress.trim();
    if (!trimmedAddress) {
      setAddressError('Укажите адрес доставки');
      return;
    }

    setAddressError(null);
    setOrderPlaced(true);

    const cleanedAddr = cleanAddressForMap(trimmedAddress);

    setTimeout(() => {
      clearCart();
      setAppliedPromo(null);
      setPromoInput('');
      setPromoStatus(null);
      setOrderPlaced(false);
      navigation?.navigate?.('OrderTracking', {
        orderId: `FD-${Math.floor(1000 + Math.random() * 9000)}`,
        cafeAddress: CAFE_ORIGIN.address,
        address: cleanedAddr,
        destinationCoords,
        distanceKm,
        drivingMinutes,
        totalPaid: finalTotal,
        promoCode: appliedPromo?.code ?? null,
      });
    }, 600);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={[
          styles.inner,
          { paddingHorizontal: resp.horizontalPadding },
          resp.containerMaxWidth
            ? { maxWidth: resp.containerMaxWidth, width: '100%', alignSelf: 'center' }
            : null,
        ]}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation?.goBack?.()}>
            <Text style={styles.backText}>← Назад</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Корзина</Text>
          {items.length > 0 ? (
            <TouchableOpacity onPress={clearCart}>
              <Text style={styles.clearAllText}>Очистить</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 60 }} />
          )}
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Корзина пока пуста</Text>
            <Text style={styles.emptySub}>Добавьте блюда из меню, чтобы оформить заказ</Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation?.navigate?.('Home')}
            >
              <Text style={styles.primaryBtnText}>Перейти в меню</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Адрес доставки и примерное время (30 мин готовка + дорога) */}
            <View style={styles.addressBox}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionCardTitle}>📍 Адрес доставки</Text>
                <TouchableOpacity
                  onPress={() =>
                    navigation?.navigate?.('Location', {
                      currentAddress: mapReadyAddress,
                    })
                  }
                >
                  <Text style={styles.changeAddressLink}>Выбрать на карте</Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.addressInput}
                placeholder="Улица и дом, например: проспект Достык, 45"
                placeholderTextColor={COLORS.textSecondary}
                value={deliveryAddress}
                onChangeText={(text) => {
                  setDeliveryAddress(text);
                  if (addressError) setAddressError(null);
                }}
              />

              <Text style={styles.addressHint}>
                Для карты: {mapReadyAddress} • Готовка {PREP_MINUTES} мин + дорога ~{drivingMinutes} мин ={' '}
                {totalEtaMinutes} мин
              </Text>

              {addressError && <Text style={styles.statusError}>{addressError}</Text>}
            </View>

            {/* Список позиций */}
            <View style={styles.itemsList}>
              {items.map((item) => (
                <View key={`${item.id}-${item.size}`} style={styles.itemCard}>
                  <Image source={{ uri: item.image }} style={styles.itemImage} />
                  <View style={styles.itemInfo}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <TouchableOpacity
                        onPress={() => updateQuantity(item.id, item.size, -item.quantity)}
                      >
                        <Text style={styles.removeText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.itemSize}>{item.size}</Text>
                    <View style={styles.rowBetween}>
                      <Text style={styles.itemPrice}>
                        {formatPrice(item.price * item.quantity)}
                      </Text>
                      <View style={styles.qtyControls}>
                        <TouchableOpacity
                          style={styles.qtyBtn}
                          onPress={() => updateQuantity(item.id, item.size, -1)}
                        >
                          <Text style={styles.qtyBtnText}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.qtyValue}>{item.quantity}</Text>
                        <TouchableOpacity
                          style={styles.qtyBtn}
                          onPress={() =>
                            addToCart(
                              {
                                id: item.id,
                                name: item.name,
                                size: item.size,
                                price: item.price,
                                image: item.image,
                              },
                              1
                            )
                          }
                        >
                          <Text style={styles.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>

            {/* Ручной ввод промокода */}
            <View style={styles.promoBox}>
              <Text style={styles.sectionCardTitle}>Промокод</Text>
              <View style={styles.promoRow}>
                <TextInput
                  style={styles.promoInput}
                  placeholder="Введите промокод"
                  placeholderTextColor={COLORS.textSecondary}
                  value={promoInput}
                  onChangeText={(text) => {
                    setPromoInput(text);
                    if (promoStatus) setPromoStatus(null);
                  }}
                  autoCapitalize="characters"
                  autoCorrect={false}
                />
                <TouchableOpacity style={styles.applyBtn} onPress={handleApplyPromo}>
                  <Text style={styles.applyBtnText}>Применить</Text>
                </TouchableOpacity>
                {appliedPromo && (
                  <TouchableOpacity style={styles.resetPromoBtn} onPress={handleClearPromo}>
                    <Text style={styles.resetPromoText}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>

              {promoStatus && (
                <Text
                  style={[
                    styles.statusText,
                    promoStatus.type === 'success' ? styles.statusSuccess : styles.statusError,
                  ]}
                >
                  {promoStatus.text}
                </Text>
              )}
            </View>

            {/* Итог и оплата со скидкой */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Сумма блюд</Text>
                <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
              </View>

              {appliedPromo && (
                <View style={styles.summaryRow}>
                  <Text style={styles.discountLabel}>
                    Скидка ({Math.round(appliedPromo.rate * 100)}%)
                  </Text>
                  <Text style={styles.discountValue}>−{formatPrice(discountAmount)}</Text>
                </View>
              )}

              <View style={styles.divider} />

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>К оплате</Text>
                <Text style={styles.totalValue}>{formatPrice(finalTotal)}</Text>
              </View>

              <TouchableOpacity
                style={[styles.primaryBtn, orderPlaced && styles.btnDisabled]}
                onPress={handleCheckout}
                disabled={orderPlaced}
              >
                <Text style={styles.primaryBtnText}>
                  {orderPlaced ? 'Оформляем заказ...' : `Оплатить ${formatPrice(finalTotal)}`}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  inner: { flex: 1, paddingVertical: SIZES.padding },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backText: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },
  headerTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: 'bold' },
  clearAllText: { color: COLORS.error, fontSize: 13, fontWeight: '600' },
  scrollContent: { paddingBottom: 40, gap: 16 },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: 'bold', marginBottom: 6 },
  emptySub: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginBottom: 20 },
  addressBox: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  sectionCardTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: 'bold' },
  changeAddressLink: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  addressInput: {
    backgroundColor: '#121212',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.textPrimary,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addressHint: { color: COLORS.textSecondary, fontSize: 11 },
  itemsList: { gap: 12 },
  itemCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    gap: 12,
  },
  itemImage: { width: 84, height: 84, borderRadius: 10 },
  itemInfo: { flex: 1, justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: 'bold', flex: 1, marginRight: 8 },
  removeText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: 'bold' },
  itemSize: { color: COLORS.textSecondary, fontSize: 12 },
  itemPrice: { color: COLORS.primary, fontSize: 15, fontWeight: 'bold' },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: { color: COLORS.primary, fontSize: 16, fontWeight: 'bold' },
  qtyValue: { color: COLORS.textPrimary, fontSize: 14, fontWeight: 'bold' },
  promoBox: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  promoRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  promoInput: {
    flex: 1,
    backgroundColor: '#121212',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.textPrimary,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  applyBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
  },
  applyBtnText: { color: '#000000', fontSize: 13, fontWeight: 'bold' },
  resetPromoBtn: {
    backgroundColor: '#121212',
    paddingHorizontal: 11,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resetPromoText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: 'bold' },
  statusText: { fontSize: 12, fontWeight: '600' },
  statusSuccess: { color: '#4CAF50' },
  statusError: { color: '#FF8A80' },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 10,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { color: COLORS.textSecondary, fontSize: 14 },
  summaryValue: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '600' },
  discountLabel: { color: '#4CAF50', fontSize: 14, fontWeight: '600' },
  discountValue: { color: '#4CAF50', fontSize: 15, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  totalLabel: { color: COLORS.textPrimary, fontSize: 16, fontWeight: 'bold' },
  totalValue: { color: COLORS.primary, fontSize: 20, fontWeight: '900' },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginTop: 6,
  },
  btnDisabled: { opacity: 0.7 },
  primaryBtnText: { color: '#000000', fontSize: 15, fontWeight: 'bold' },
});