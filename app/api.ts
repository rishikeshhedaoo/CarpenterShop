const API_URL = 'https://grippo.org.in/api/receive';

type AnyObj = { [k: string]: any };

export class ApiError extends Error {
  status?: number;
  url?: string;
  action?: string;
  payload?: AnyObj;
  responseText?: string;
  responseJson?: AnyObj;
  cause?: unknown;

  constructor(message: string, init?: Partial<ApiError>) {
    super(message);
    this.name = 'ApiError';
    Object.assign(this, init);
  }
}

function safeJsonParse(text: string): AnyObj | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function maskPayloadForLog(p: AnyObj): AnyObj {
  const out = { ...p };
  if (typeof out.otp === 'string' && out.otp) out.otp = '****';
  return out;
}

async function sendAction(payload: AnyObj): Promise<AnyObj> {
  const action = typeof payload?.action === 'string' ? payload.action : undefined;

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    // Some backends return non-JSON on errors; capture raw text first.
    const responseText = await res.text();
    const json = safeJsonParse(responseText) ?? { raw: responseText };

    // Log every API: action, request (masked), response
    const masked = maskPayloadForLog(payload);
    console.log(`[API] ${action ?? 'unknown'} | request:`, JSON.stringify(masked));
    console.log(`[API] ${action ?? 'unknown'} | response:`, JSON.stringify(json));

    if (!res.ok) {
      console.log(`[API] ${action ?? 'unknown'} | error: status ${res.status}`, JSON.stringify(json));
      throw new ApiError(
        (json as any)?.message || `Request failed with status ${res.status}`,
        {
          status: res.status,
          url: API_URL,
          action,
          payload,
          responseText,
          responseJson: safeJsonParse(responseText) ?? undefined,
        }
      );
    }

    return json;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    console.log(`[API] ${action ?? 'unknown'} | error:`, (err as any)?.message);
    throw new ApiError((err as any)?.message || 'Network request failed', {
      url: API_URL,
      action,
      payload,
      cause: err,
    });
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

export async function verifyOtp(data: { mobile: string; otp: string }) {
  return sendAction({ action: 'verify_otp', mobile: data.mobile, otp: data.otp });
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

export async function updateProfile(data: { mobile: string; otp: string }) {
  return sendAction({ action: 'update_profile', mobile: data.mobile, otp: data.otp });
}

export async function updateUpiId(data: { mobile: string; otp: string; upi_id: string }) {
  return sendAction({ action: 'updated', mobile: data.mobile, otp: data.otp, upi_id: data.upi_id });
}

export async function getAds(mobile: string) {
  return sendAction({ action: 'get_ads', mobile });
}

export default {
  sendAction,
  register,
  login,
  verifyOtp,
  redeemRequest,
  fetchData,
  qrScan,
  getStates,
  getDistricts,
  getTehsils,
  allTransactions,
  updateProfile,
  updateUpiId,
  getAds,
};