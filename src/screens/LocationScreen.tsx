import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Platform,
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { useResponsive } from '../utils/responsive';

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface RoadRouteInfo {
  distanceKm: number;
  drivingMinutes: number;
  pathCoords: LatLng[];
  isRoadRoute: boolean;
}

export const CAFE_ORIGIN = {
  address: 'проспект Абая, 100, Алматы',
  latitude: 43.2394836,
  longitude: 76.9313643,
};

export const PREP_MINUTES = 30;

export function cleanAddressForMap(raw: string): string {
  if (!raw) return 'проспект Достык, 45, Алматы';
  let cleaned = raw;
  const patterns = [
    /,?\s*(?:подъезд|под\.?|п-д|п\.?)\s*[#№\-:]?\s*[а-яa-z0-9]+/gi,
    /,?\s*(?:кв\.?|квартира|apt\.?|flat)\s*[#№\-:]?\s*[а-яa-z0-9-]+/gi,
    /,?\s*(?:эт\.?|этаж|floor)\s*[#№\-:]?\s*[а-яa-z0-9-]+/gi,
    /,?\s*(?:оф\.?|офис|домофон|код)\s*[#№\-:]?\s*[а-яa-z0-9-]+/gi,
  ];
  for (const p of patterns) {
    cleaned = cleaned.replace(p, '');
  }
  return (
    cleaned
      .replace(/\s*,\s*,+/g, ',')
      .replace(/^\s*,\s*|\s*,\s*$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim() || 'проспект Достык, 45, Алматы'
  );
}

export function calcDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c * 1.35).toFixed(1));
}

export function calcDrivingMinutes(distanceKm: number): number {
  return Math.max(3, Math.round((distanceKm / 28) * 60));
}

/**
 * Строит реальный маршрут по дорогам через OSRM.
 * Возвращает дистанцию по дорогам, минуты на авто и ломаную линию координат вдоль улиц.
 */
export async function fetchRoadRoute(
  start: LatLng,
  end: LatLng
): Promise<RoadRouteInfo> {
  const fallbackDist = calcDistanceKm(start.latitude, start.longitude, end.latitude, end.longitude);
  const fallbackDrive = calcDrivingMinutes(fallbackDist);
  const fallbackPath: LatLng[] = [start, end];

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${start.longitude},${start.latitude};${end.longitude},${end.latitude}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return {
        distanceKm: fallbackDist,
        drivingMinutes: fallbackDrive,
        pathCoords: fallbackPath,
        isRoadRoute: false,
      };
    }

    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route) {
      return {
        distanceKm: fallbackDist,
        drivingMinutes: fallbackDrive,
        pathCoords: fallbackPath,
        isRoadRoute: false,
      };
    }

    const distanceKm = Number(((route.distance || 0) / 1000).toFixed(1));
    const drivingMinutes = Math.max(1, Math.round((route.duration || 0) / 60));
    const rawCoords: Array<[number, number]> = route?.geometry?.coordinates || [];

    const pathCoords: LatLng[] =
      rawCoords.length > 1
        ? rawCoords.map(([lng, lat]) => ({ latitude: lat, longitude: lng }))
        : fallbackPath;

    return {
      distanceKm: distanceKm > 0 ? distanceKm : fallbackDist,
      drivingMinutes,
      pathCoords,
      isRoadRoute: rawCoords.length > 1,
    };
  } catch {
    return {
      distanceKm: fallbackDist,
      drivingMinutes: fallbackDrive,
      pathCoords: fallbackPath,
      isRoadRoute: false,
    };
  }
}

const PRESET_SPOTS = [
  {
    label: 'Достык, 45 (рядом)',
    address: 'проспект Достык, 45, Алматы',
    latitude: 43.2511581,
    longitude: 76.9555666,
  },
  {
    label: 'ТРЦ Esentai Mall',
    address: 'проспект Аль-Фараби, 77/8, Алматы',
    latitude: 43.2188,
    longitude: 76.9286,
  },
  {
    label: 'Абая / Розыбакиева',
    address: 'проспект Абая, 150, Алматы',
    latitude: 43.2345,
    longitude: 76.9065,
  },
  {
    label: 'Зелёный базар',
    address: 'улица Жибек Жолы, 53, Алматы',
    latitude: 43.2642,
    longitude: 76.9548,
  },
];

export default function LocationScreen({ navigation, route }: any) {
  const resp = useResponsive();
  const mapContainerRef = useRef<any>(null);
  const leafletRef = useRef<{
    map: any;
    clientMarker: any;
    routeLine: any;
  } | null>(null);

  const initialAddr = cleanAddressForMap(
    route?.params?.currentAddress || 'проспект Достык, 45, Алматы'
  );

  const [address, setAddress] = useState(initialAddr);
  const [coords, setCoords] = useState<LatLng>({
    latitude: 43.2511581,
    longitude: 76.9555666,
  });
  const [roadInfo, setRoadInfo] = useState<RoadRouteInfo>(() => {
    const d = calcDistanceKm(
      CAFE_ORIGIN.latitude,
      CAFE_ORIGIN.longitude,
      43.2511581,
      76.9555666
    );
    return {
      distanceKm: d,
      drivingMinutes: calcDrivingMinutes(d),
      pathCoords: [
        { latitude: CAFE_ORIGIN.latitude, longitude: CAFE_ORIGIN.longitude },
        { latitude: 43.2511581, longitude: 76.9555666 },
      ],
      isRoadRoute: false,
    };
  });
  const [isRouting, setIsRouting] = useState(false);

  const drivingMinutes = roadInfo.drivingMinutes;
  const distanceKm = roadInfo.distanceKm;
  const totalEtaMinutes = PREP_MINUTES + drivingMinutes;

  useEffect(() => {
    let active = true;
    setIsRouting(true);

    fetchRoadRoute(
      { latitude: CAFE_ORIGIN.latitude, longitude: CAFE_ORIGIN.longitude },
      coords
    ).then((info) => {
      if (!active) return;
      setRoadInfo(info);
      setIsRouting(false);

      if (leafletRef.current?.routeLine) {
        leafletRef.current.routeLine.setLatLngs(
          info.pathCoords.map((p) => [p.latitude, p.longitude])
        );
      }
      if (leafletRef.current?.clientMarker) {
        leafletRef.current.clientMarker.setLatLng([coords.latitude, coords.longitude]);
      }
    });

    return () => {
      active = false;
    };
  }, [coords.latitude, coords.longitude]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const container = mapContainerRef.current;
    if (!container) return;

    let cancelled = false;

    const ensureLeaflet = () =>
      new Promise<any>((resolve) => {
        const w = window as any;
        if (w.L) {
          resolve(w.L);
          return;
        }
        if (!document.getElementById('leaflet-css')) {
          const link = document.createElement('link');
          link.id = 'leaflet-css';
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          document.head.appendChild(link);
        }
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => resolve((window as any).L);
        document.body.appendChild(script);
      });

    ensureLeaflet().then((L) => {
      if (cancelled || !L || !mapContainerRef.current) return;

      container.innerHTML = '';
      const map = L.map(container).setView([coords.latitude, coords.longitude], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      L.marker([CAFE_ORIGIN.latitude, CAFE_ORIGIN.longitude])
        .addTo(map)
        .bindPopup('Кафе: пр. Абая, 100');

      const clientMarker = L.marker([coords.latitude, coords.longitude], {
        draggable: true,
      })
        .addTo(map)
        .bindPopup('Точка доставки');

      const initialLatLngs = roadInfo.pathCoords.map((p) => [p.latitude, p.longitude]);
      const routeLine = L.polyline(initialLatLngs, {
        color: '#FFD700',
        weight: 4,
      }).addTo(map);

      leafletRef.current = { map, clientMarker, routeLine };

      const updateFromLatLng = async (lat: number, lng: number) => {
        const roundedLat = Number(lat.toFixed(6));
        const roundedLng = Number(lng.toFixed(6));
        setCoords({ latitude: roundedLat, longitude: roundedLng });
        clientMarker.setLatLng([roundedLat, roundedLng]);

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${roundedLat}&lon=${roundedLng}&accept-language=ru`
          );
          const data = await res.json();
          const road =
            data?.address?.road ||
            data?.address?.pedestrian ||
            data?.address?.suburb ||
            'Алматы';
          const house = data?.address?.house_number ? `, ${data.address.house_number}` : '';
          const city = data?.address?.city || data?.address?.town || 'Алматы';
          setAddress(cleanAddressForMap(`${road}${house}, ${city}`));
        } catch {
          setAddress(`Координаты ${roundedLat.toFixed(4)}, ${roundedLng.toFixed(4)}`);
        }
      };

      map.on('click', (e: any) => {
        updateFromLatLng(e.latlng.lat, e.latlng.lng);
      });

      clientMarker.on('dragend', () => {
        const pos = clientMarker.getLatLng();
        updateFromLatLng(pos.lat, pos.lng);
      });
    });

    return () => {
      cancelled = true;
      leafletRef.current = null;
    };
  }, []);

  const handleConfirm = () => {
    const cleaned = cleanAddressForMap(address);
    navigation?.navigate?.('Cart', {
      selectedAddress: cleaned,
      destinationCoords: coords,
      drivingMinutes,
      prepMinutes: PREP_MINUTES,
      distanceKm,
      pathCoords: roadInfo.pathCoords,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()}>
          <Text style={styles.backText}>← Назад</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Выбор на карте</Text>
        <View style={{ width: 55 }} />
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
        {Platform.OS === 'web' ? (
          <View style={styles.mapWrapper}>
            <div
              ref={mapContainerRef}
              style={{ width: '100%', height: 280, borderRadius: 14, overflow: 'hidden' }}
            />
            <Text style={styles.mapHint}>
              {isRouting
                ? 'Строим маршрут по дорогам...'
                : roadInfo.isRoadRoute
                  ? 'Линия и время построены по реальным дорогам'
                  : 'Нажмите на карте в нужном месте или перетащите маркер'}
            </Text>
          </View>
        ) : (
          <View style={styles.nativeMapNote}>
            <Text style={styles.mapHint}>
              Выберите точку из списка ниже или введите адрес вручную
            </Text>
          </View>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsRow}>
          {PRESET_SPOTS.map((spot) => (
            <TouchableOpacity
              key={spot.label}
              style={styles.presetChip}
              onPress={() => {
                setAddress(spot.address);
                setCoords({ latitude: spot.latitude, longitude: spot.longitude });
              }}
            >
              <Text style={styles.presetText}>{spot.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.card}>
          <Text style={styles.label}>Адрес доставки (без кв. и подъезда)</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={(t) => setAddress(cleanAddressForMap(t))}
            placeholder="Например: проспект Достык, 45, Алматы"
            placeholderTextColor={COLORS.textSecondary}
          />
          <Text style={styles.coordText}>
            Координаты: {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}
          </Text>
        </View>

        <View style={styles.etaBox}>
          <View style={styles.rowBetween}>
            <Text style={styles.etaRowLabel}>🍽 Приготовление в кафе</Text>
            <Text style={styles.etaRowVal}>{PREP_MINUTES} мин</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.etaRowLabel}>
              🚗 По дорогам (~{distanceKm} км){isRouting ? ' • расчёт...' : ''}
            </Text>
            <Text style={styles.etaRowVal}>+{drivingMinutes} мин</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <Text style={styles.totalLabel}>Итого прибытие</Text>
            <Text style={styles.totalVal}>{totalEtaMinutes} мин</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
          <Text style={styles.confirmBtnText}>
            Подтвердить адрес • {totalEtaMinutes} мин
          </Text>
        </TouchableOpacity>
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
  content: { paddingVertical: SIZES.padding, paddingBottom: 40, gap: 14 },
  mapWrapper: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  nativeMapNote: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  mapHint: { color: COLORS.textSecondary, fontSize: 12, textAlign: 'center' },
  presetsRow: { maxHeight: 42 },
  presetChip: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  label: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: '#121212',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.textPrimary,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  coordText: { color: COLORS.textSecondary, fontSize: 11 },
  etaBox: {
    backgroundColor: '#1E1B0A',
    borderRadius: SIZES.radius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  etaRowLabel: { color: COLORS.textSecondary, fontSize: 13 },
  etaRowVal: { color: COLORS.textPrimary, fontSize: 13, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 2 },
  totalLabel: { color: COLORS.textPrimary, fontSize: 15, fontWeight: 'bold' },
  totalVal: { color: COLORS.primary, fontSize: 20, fontWeight: '900' },
  confirmBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  confirmBtnText: { color: '#000000', fontSize: 15, fontWeight: 'bold' },
});