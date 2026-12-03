import { useWindowDimensions } from 'react-native';

export type DeviceKind = 'phone' | 'tablet' | 'desktop';

export interface ResponsiveMetrics {
  width: number;
  height: number;
  device: DeviceKind;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  columns: number;
  containerMaxWidth: number | undefined;
  horizontalPadding: number;
  scale: (size: number) => number;
  font: (size: number) => number;
}

const BASE_WIDTH = 390;

export function getDeviceKind(width: number): DeviceKind {
  if (width >= 1024) return 'desktop';
  if (width >= 600) return 'tablet';
  return 'phone';
}

export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();
  const device = getDeviceKind(width);
  const isPhone = device === 'phone';
  const isTablet = device === 'tablet';
  const isDesktop = device === 'desktop';

  const columns = isDesktop ? 3 : isTablet ? 2 : 1;
  const containerMaxWidth = isDesktop ? 1160 : isTablet ? 860 : undefined;
  const horizontalPadding = isDesktop ? 28 : isTablet ? 22 : 16;

  const scale = (size: number) => {
    const raw = (width / BASE_WIDTH) * size;
    const minVal = size * 0.85;
    const maxVal = isDesktop ? size * 1.2 : isTablet ? size * 1.15 : size * 1.08;
    return Math.round(Math.min(Math.max(raw, minVal), maxVal));
  };

  const font = (size: number) => {
    const raw = (width / BASE_WIDTH) * size;
    const minVal = size * 0.88;
    const maxVal = isDesktop ? size * 1.18 : isTablet ? size * 1.12 : size * 1.05;
    return Math.round(Math.min(Math.max(raw, minVal), maxVal));
  };

  return {
    width,
    height,
    device,
    isPhone,
    isTablet,
    isDesktop,
    columns,
    containerMaxWidth,
    horizontalPadding,
    scale,
    font,
  };
}