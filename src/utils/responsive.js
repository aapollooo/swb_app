import { Platform, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const isWeb = Platform.OS === 'web';
export const isMobile = Platform.OS === 'ios' || Platform.OS === 'android';
export const isTablet = width >= 768;
export const isDesktop = width >= 1024;

export const getResponsiveValue = (mobile, tablet, desktop) => {
  if (isDesktop) return desktop;
  if (isTablet) return tablet;
  return mobile;
};

export const getMaxWidth = () => {
  if (isDesktop) return 1200;
  if (isTablet) return 768;
  return '100%';
};

export const getColumnCount = () => {
  if (isDesktop) return 3;
  if (isTablet) return 2;
  return 1;
};

export const getCardPadding = () => {
  if (isDesktop) return 24;
  if (isTablet) return 20;
  return 16;
};
