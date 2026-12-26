import { Platform } from 'react-native';

// The Android emulator reaches the host machine through 10.0.2.2, not localhost.
// On a physical phone, use your computer's LAN IP address instead.
const DEV_API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:8080',
  default: 'http://localhost:8080',
});

// TODO: set this to the deployed https:// backend URL before making a release build.
const PROD_API_BASE_URL = '';

export function getApiBaseUrl(isDev: boolean = __DEV__): string {
  const url = isDev ? DEV_API_BASE_URL : PROD_API_BASE_URL;
  if (!url) {
    throw new Error('PROD_API_BASE_URL is not set in src/config/env.ts');
  }
  return url;
}
