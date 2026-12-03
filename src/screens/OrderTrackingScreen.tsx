import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Linking,
  Platform,
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { useResponsive } from '../utils/responsive';
import {
  CAFE_ORIGIN,
  LatLng,
  PREP_MINUTES,
  calcDistanceKm,
  calcDrivingMinutes,
  cleanAddressForMap,
  fetchRoadRoute,
} from './LocationScreen';

export const COURIER_BUFFER_MINUTES = 10;

interface RoutePoint {
  latitude: number;
  longitude: number;
  remainingTotalMin: number;
  remainingDriveMin: number;
  distLabel: string;
  stepIdx: number;
}

const KNOWN_DESTINATIONS: Record<string, LatLng> = {
  'достық даңғылы 45, алматы': { latitude: 43.2511581, longitude: 76.9555666 },
  'проспект достык, 45, алматы': { latitude: 43.2511581, longitude: 76.9555666 },
  'проспект достык, алматы': { latitude: 43.2286716, longitude: 76.9607095 },
};

function sampleAlongRoadPath(pathCoords: LatLng[], fraction: number): LatLng {
  if (!pathCoords || pathCoords.length === 0) {
    return { latitude: CAFE_ORIGIN.latitude, longitude: CAFE_ORIGIN.longitude };
  }
  if (pathCoords.length === 1 || fraction <= 0) return pathCoords[0];
  if (fraction >= 1) return pathCoords[pathCoords.length - 1];

  const clamped = Math.max(0, Math.min(1, fraction));
  const scaled = clamped * (pathCoords.length - 1);
  const idx = Math.floor(scaled);
  const nextIdx = Math.min(pathCoords.length - 1, idx + 1);
  const localT = scaled - idx;

  const a = pathCoords[idx];
  const b = pathCoords[nextIdx];

  return {
    latitude: a.latitude + (b.latitude - a.latitude) * localT,
    longitude: a.longitude + (b.longitude - a.longitude) * localT,
  };
}

function buildTimelinePoints(
  pathCoords: LatLng[],
  drivingMinutes: number,
  distanceKm: number
): RoutePoint[] {
  const prep = PREP_MINUTES;
  const buffer = COURIER_BUFFER_MINUTES;
  const drive = Math.max(1, drivingMinutes);
  const totalMinutes = prep + buffer + drive;

  const checkpoints = [
    { elapsedMin: 0, courierProgress: 0, stepIdx: 1 },
    { elapsedMin: prep, courierProgress: 0.15, stepIdx: 2 },
    { elapsedMin: prep + buffer, courierProgress: 0.35, stepIdx: 2 },
    {
      elapsedMin: prep + buffer + Math.max(1, Math.floor(drive / 2)),
      courierProgress: 0.7,
      stepIdx: 2,
    },
    { elapsedMin: totalMinutes, courierProgress: 1, stepIdx: 3 },
  ];

  const uniqueCheckpoints = checkpoints.filter(
    (item, index, arr) => arr.findIndex((x) => x.elapsedMin === item.elapsedMin) === index
  );

  return uniqueCheckpoints.map(({ elapsedMin, courierProgress, stepIdx }) => {
    const remainingTotalMin = Math.max(0, totalMinutes - elapsedMin);
    const remainingDriveMin =
      remainingTotalMin === 0 ? 0 : Math.min(drive, remainingTotalMin);
    const remDist =
      courierProgress >= 1
        ? 0
        : Math.max(0.1, Number((distanceKm * (1 - courierProgress)).toFixed(1)));

    const pos = sampleAlongRoadPath(pathCoords, courierProgress);

    return {
      latitude: pos.latitude,
      longitude: pos.longitude,
      remainingTotalMin,
      remainingDriveMin,
      distLabel: `${remDist} км`,
      stepIdx,
    };
  });
}

export default function OrderTrackingScreen({ route, navigation }: any) {
  const resp = useResponsive();
  const orderNumber = route?.params?.orderId || 'FD-8492';
  const cafeAddress = cleanAddressForMap(route?.params?.cafeAddress || CAFE_ORIGIN.address);
  const clientAddress = cleanAddressForMap(
    route?.params?.address || 'проспект Достык, 45, Алматы'
  );

  const endCoord: LatLng =
    route?.params?.destinationCoords ||
    KNOWN_DESTINATIONS[clientAddress.toLowerCase()] || {
      latitude: 43.2511581,
      longitude: 76.9555666,
    };

  const initialFallbackDist = calcDistanceKm(
    CAFE_ORIGIN.latitude,
    CAFE_ORIGIN.longitude,
    endCoord.latitude,
    endCoord.longitude
  );

  const [roadData, setRoadData] = useState<{
    distanceKm: number;
    drivingMinutes: number;
    pathCoords: LatLng[];
  }>({
    distanceKm:
      typeof route?.params?.distanceKm === 'number'
        ? route.params.distanceKm
        : initialFallbackDist,
    drivingMinutes:
      typeof route?.params?.drivingMinutes === 'number'
        ? route.params.drivingMinutes
        : calcDrivingMinutes(initialFallbackDist),
    pathCoords:
      Array.isArray(route?.params?.pathCoords) && route.params.pathCoords.length > 1
        ? route.params.pathCoords
        : [
            { latitude: CAFE_ORIGIN.latitude, longitude: CAFE_ORIGIN.longitude },
            endCoord,
          ],
  });

  useEffect(() => {
    let active = true;
    fetchRoadRoute(
      { latitude: CAFE_ORIGIN.latitude, longitude: CAFE_ORIGIN.longitude },
      endCoord
    ).then((info) => {
      if (!active) return;
      setRoadData({
        distanceKm: info.distanceKm,
        drivingMinutes: info.drivingMinutes,
        pathCoords: info.pathCoords,
      });
    });
    return () => {
      active = false;
    };
  }, [endCoord.latitude, endCoord.longitude]);

  const { distanceKm, drivingMinutes, pathCoords } = roadData;
  const totalMinutes = PREP_MINUTES + COURIER_BUFFER_MINUTES + drivingMinutes;

  const points = useMemo(
    () => buildTimelinePoints(pathCoords, drivingMinutes, distanceKm),
    [pathCoords, drivingMinutes, distanceKm]
  );

  const steps = useMemo(
    () => [
      { id: 1, title: 'Заказ принят кухней', sub: 'Кухня приняла заказ' },
      {
        id: 2,
        title: `Готовка (${PREP_MINUTES} мин) + запас курьера (${COURIER_BUFFER_MINUTES} мин)`,
        sub: 'Курьер не приедет раньше окончания готовки и запаса',
      },
      {
        id: 3,
        title: `Курьер в пути по дорогам (~${drivingMinutes} мин)`,
        sub: `Маршрут от кафе (${cafeAddress}) к адресу (${clientAddress})`,
      },
      { id: 4, title: 'Курьер на месте', sub: 'Заказ доставлен к адресу клиента' },
    ],
    [drivingMinutes, cafeAddress, clientAddress]
  );

  const [pointIndex, setPointIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(1);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isReceived, setIsReceived] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 60>(60);

  useEffect(() => {
    setPointIndex(0);
    setStepIndex(1);
    setIsCompleted(false);
    setIsReceived(false);
  }, [cafeAddress, clientAddress, totalMinutes]);

  useEffect(() => {
    if (isCompleted || points.length <= 1) return;

    const current = points[pointIndex];
    const next = points[pointIndex + 1];
    if (!next) {
      setStepIndex(3);
      setIsCompleted(true);
      return;
    }

    const diffMinutes = Math.max(1, current.remainingTotalMin - next.remainingTotalMin);
    const delayMs =
      speedMultiplier === 60 ? diffMinutes * 1000 : diffMinutes * 60 * 1000;

    const timer = setTimeout(() => {
      const nextIdx = pointIndex + 1;
      setPointIndex(nextIdx);
      setStepIndex(points[nextIdx].stepIdx);
      if (nextIdx >= points.length - 1) {
        setStepIndex(3);
        setIsCompleted(true);
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [pointIndex, isCompleted, points, speedMultiplier]);

  const handleReceiveOrder = () => {
    setIsReceived(true);
    setTimeout(() => {
      navigation?.navigate?.('Home');
    }, 500);
  };

  const currentPoint = points[pointIndex] || points[points.length - 1];
  const elapsedMinutes = Math.max(0, totalMinutes - currentPoint.remainingTotalMin);
  const progressPercent = Math.min(
    100,
    Math.round((elapsedMinutes / Math.max(1, totalMinutes)) * 100)
  );

  const openExternalMap = () => {
    const encodedOrigin = encodeURIComponent(cafeAddress);
    const encodedDest = encodeURIComponent(clientAddress);
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodedOrigin}&destination=${encodedDest}&travelmode=driving`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.navigate?.('Home')}>
          <Text style={styles.backText}>← В меню</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Заказ #{orderNumber}</Text>
        <TouchableOpacity
          onPress={() => setSpeedMultiplier((prev) => (prev === 60 ? 1 : 60))}
        >
          <Text style={styles.statusBadge}>
            {isCompleted ? '● НА МЕСТЕ' : `${speedMultiplier}x`}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: resp.horizontalPadding },
          resp.containerMaxWidth
            ? { maxWidth: resp.containerMaxWidth, width: '100%', alignSelf: 'center' }
            : null,
        ]}
      >
        <View style={styles.etaCard}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={styles.etaLabel}>
              {isCompleted
                ? 'КУРЬЕР ПРИБЫЛ'
                : `ВСЕГО ${totalMinutes} МИН (${PREP_MINUTES} ГОТОВКА + ${COURIER_BUFFER_MINUTES} ЗАПАС + ${drivingMinutes} ДОРОГА)`}
            </Text>
            <Text style={styles.etaValue}>
              {isCompleted ? 'На месте' : `${currentPoint.remainingTotalMin} мин`}
            </Text>
            <Text style={styles.etaAddress} numberOfLines={1}>
              Кафе: {cafeAddress}
            </Text>
            <Text style={styles.etaAddress} numberOfLines={1}>
              Клиент: {clientAddress}
            </Text>
          </View>
          <View style={styles.distBadge}>
            <Text style={styles.distText}>{currentPoint.distLabel}</Text>
            <Text style={styles.distSub}>{isCompleted ? 'готово' : 'осталось'}</Text>
          </View>
        </View>

        <View style={styles.mapPanel}>
          <View style={styles.mapTopRow}>
            <Text style={styles.mapTitle}>🗺 Маршрут по дорогам: Кафе → Клиент</Text>
            <Text style={styles.progressText}>{progressPercent}%</Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>

          <View style={styles.routeEndpointsBox}>
            <Text style={styles.endpointText}>🍽 Откуда (кафе): {cafeAddress}</Text>
            <Text style={styles.endpointText}>🏠 Куда (клиент): {clientAddress}</Text>
            <Text style={styles.endpointText}>
              🚗 По дорогам: ~{drivingMinutes} мин ({distanceKm} км) • Готовка: {PREP_MINUTES} мин + запас {COURIER_BUFFER_MINUTES} мин
            </Text>
            <Text style={styles.endpointText}>
              📍 Точка на дороге: {currentPoint.latitude.toFixed(4)},{' '}
              {currentPoint.longitude.toFixed(4)}
            </Text>
          </View>

          <TouchableOpacity style={styles.externalMapBtn} onPress={openExternalMap}>
            <Text style={styles.externalMapBtnText}>
              Открыть маршрут в Google Maps {Platform.OS === 'web' ? '↗' : ''}
            </Text>
          </TouchableOpacity>

          {isCompleted && (
            <TouchableOpacity
              style={[styles.receivedBtn, isReceived && styles.receivedBtnDone]}
              onPress={handleReceiveOrder}
              disabled={isReceived}
            >
              <Text style={styles.receivedBtnText}>
                {isReceived ? '✓ Заказ получен' : 'Получил заказ'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.courierCard}>
          <View style={styles.courierAvatar}>
            <Text style={styles.courierAvatarText}>АС</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.courierName}>Алишер С. • Курьер FooDe</Text>
            <Text style={styles.courierMeta}>★ 4.95 • Доставка по Алматы</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Этапы доставки</Text>
        <View style={styles.stepsList}>
          {steps.map((step, idx) => {
            const completed = idx <= stepIndex;
            const current = idx === stepIndex;
            return (
              <View key={step.id} style={[styles.stepRow, current && styles.stepRowActive]}>
                <View style={[styles.stepDot, completed && styles.stepDotDone]}>
                  <Text style={[styles.stepDotText, completed && styles.stepDotTextDone]}>
                    {completed ? '✓' : step.id}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, completed && styles.stepTitleDone]}>
                    {step.title}
                  </Text>
                  <Text style={styles.stepSub}>{step.sub}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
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
  headerTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: 'bold' },
  statusBadge: { color: COLORS.primary, fontSize: 12, fontWeight: '900' },
  content: { paddingVertical: SIZES.padding, paddingBottom: 40, gap: 16 },
  etaCard: {
    backgroundColor: '#1E1B0A',
    borderRadius: SIZES.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.primary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  etaLabel: { color: COLORS.primary, fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  etaValue: { color: COLORS.textPrimary, fontSize: 26, fontWeight: 'bold', marginTop: 4 },
  etaAddress: { color: COLORS.textSecondary, fontSize: 12, marginTop: 3 },
  distBadge: {
    backgroundColor: '#121212',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  distText: { color: COLORS.primary, fontSize: 16, fontWeight: 'bold' },
  distSub: { color: COLORS.textSecondary, fontSize: 11 },
  mapPanel: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  mapTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mapTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: 'bold' },
  progressText: { color: COLORS.primary, fontSize: 14, fontWeight: '900' },
  progressTrack: {
    height: 8,
    backgroundColor: '#121212',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  routeEndpointsBox: {
    backgroundColor: '#121212',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  endpointText: { color: COLORS.textSecondary, fontSize: 12 },
  externalMapBtn: {
    backgroundColor: '#252212',
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  externalMapBtnText: { color: COLORS.primary, fontSize: 14, fontWeight: 'bold' },
  receivedBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  receivedBtnDone: {
    backgroundColor: '#4CAF50',
  },
  receivedBtnText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '900',
  },
  courierCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  courierAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#252212',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  courierAvatarText: { color: COLORS.primary, fontSize: 15, fontWeight: 'bold' },
  courierName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: 'bold' },
  courierMeta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: 'bold', marginTop: 4 },
  stepsList: { gap: 10 },
  stepRow: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepRowActive: { borderColor: COLORS.primary, backgroundColor: '#1B180B' },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotDone: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepDotText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: 'bold' },
  stepDotTextDone: { color: '#000000' },
  stepTitle: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '600' },
  stepTitleDone: { color: COLORS.textPrimary, fontWeight: 'bold' },
  stepSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
});