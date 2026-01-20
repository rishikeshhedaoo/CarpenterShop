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

export async function redeemRequest(data: { name: string; mobile: string; upiid: string; points: string }) {
  return sendAction({ action: 'redeem_request', ...data });
}

export async function fetchData(mobile: string) {
  return sendAction({ action: 'fetch data', mobile });
}

export async function qrScan(data: { userid: string; code: string }) {
  return sendAction({ action: 'qr_scan', ...data });
}

export async function getStates() {
  return sendAction({ action: 'get_state' });
}

export async function getDistricts(stateId: string) {
  return sendAction({ action: 'get_district', state_id: stateId });
}

export async function getTehsils(districtId: string) {
  return sendAction({ action: 'get_tehshil', district_id: districtId });
}

export async function allTransactions(mobile: string) {
  return sendAction({ action: 'all_transactions', mobile });
}

export default {
  sendAction,
  register,
  login,
  redeemRequest,
  fetchData,
  qrScan,
  getStates,
  getDistricts,
  getTehsils,
  allTransactions,
};