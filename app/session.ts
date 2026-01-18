import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'USER_SESSION';

type Session = {
  mobile?: string;
  name?: string;
  userid?: string;
  [key: string]: any;
};

let session: Session | null = null;

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    session = raw ? JSON.parse(raw) : null;
  } catch {
    session = null;
  }
  return session;
}

export function getSession(): Session | null {
  return session;
}

export async function setSession(data: Session): Promise<void> {
  session = data;
  try {
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export async function clearSession(): Promise<void> {
  session = null;
  try {
    await AsyncStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export default { loadSession, getSession, setSession, clearSession };