import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = (
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3000/api"
);

const TOKEN_KEY = "auth_token";
const USER_ID_KEY = "auth_user_id";

function decodeJwtPayload(token: string): { userId?: string } {
  try {
    const part = token.split(".")[1];
    if (!part) return {};
    const padded = part + "=".repeat((4 - (part.length % 4)) % 4);
    const base64 = padded.replace(/-/g, "+").replace(/_/g, "/");
    const json = globalThis.atob(base64);
    return JSON.parse(json) as { userId?: string };
  } catch {
    return {};
  }
}

export const getStoredUserId = async (): Promise<string | null> => {
  return AsyncStorage.getItem(USER_ID_KEY);
};

/** True when a JWT was saved after sign-in (used for cold-start navigation). */
export const hasStoredAuthSession = async (): Promise<boolean> => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  return Boolean(token && token.trim().length > 0);
};

/** Clears stored token and user id (call on logout). */
export const signOut = async (): Promise<void> => {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_ID_KEY]);
};

export const getEvents = async () => {
  const res = await axios.get(`${API_URL}/events`);
  return res.data;
};

export const getEvent = async (eventId: string) => {
  const res = await axios.get(`${API_URL}/events/${eventId}`);
  return res.data;
};

export const registerForEvent = async (eventId: string, userId: string) => {
  const res = await axios.post(`${API_URL}/events/${eventId}/register`, {
    userId,
  });
  return res.data;
};

export const signIn = async (email: string, password: string) => {
  const res = await axios.post(`${API_URL}/auth/signin`, { email, password });
  const data = res.data as { token?: string };
  if (data.token) {
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    const payload = decodeJwtPayload(data.token);
    if (payload.userId) {
      await AsyncStorage.setItem(USER_ID_KEY, payload.userId);
    }
  }
  return data;
};

export const signUp = async (email: string, password: string) => {
  const res = await axios.post(`${API_URL}/auth/signup`, { email, password });
  return res.data;
};
