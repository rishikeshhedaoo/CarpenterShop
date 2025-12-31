const API_URL = 'https://profitspot.in/hardware/api/receive';

type AnyObj = { [k: string]: any };

async function sendAction(payload: AnyObj): Promise<AnyObj> {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.message || `Request failed with status ${res.status}`);
    }
    return json;
  } catch (err) {
    throw err instanceof Error ? err : new Error(String(err));
  }
}

export async function register(data: {
  name: string;
  mobile: string;
  state: string;
  district: string;
  tehshil: string;
  city: string;
  otp: string;
}) {
  return sendAction({ action: 'register', ...data });
}

export async function login(data: { mobile: string; otp: string }) {
  return sendAction({ action: 'login', ...data });
}

export async function getStates() {
  return sendAction({ action: 'get_state' });
}

export async function getDistricts(state_id: string) {
  return sendAction({ action: 'get_district', state_id });
}

export async function getTehshil(district_id: string) {
  return sendAction({ action: 'get_tehshil', district_id });
}

export async function redeemRequest(data: { name: string; mobile: string; upiid: string; points: string }) {
  return sendAction({ action: 'redeem_request', ...data });
}

export async function fetchData(mobile: string) {
  return sendAction({ action: 'fetch data', mobile });
}

export async function qrScan(data: { userid: string; code: string }) {
  return sendAction({ action: 'qr_scan', ...data });
}

export default {
  sendAction,
  register,
  login,
  getStates,
  getDistricts,
  getTehshil,
  redeemRequest,
  fetchData,
  qrScan,
};