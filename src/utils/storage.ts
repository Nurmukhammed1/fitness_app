import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = '@fitness_app/';

/**
 * Typed wrapper around AsyncStorage for serialization/deserialization.
 */
export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_PREFIX + key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      console.warn(`[storage] Failed to read key: ${key}`);
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      console.warn(`[storage] Failed to write key: ${key}`);
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_PREFIX + key);
    } catch {
      console.warn(`[storage] Failed to remove key: ${key}`);
    }
  },

  async clear(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const appKeys = keys.filter((k) => k.startsWith(STORAGE_PREFIX));
      await AsyncStorage.multiRemove(appKeys);
    } catch {
      console.warn('[storage] Failed to clear');
    }
  },
};
