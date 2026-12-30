import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://mail.google.com/',
  'https://www.googleapis.com/auth/gmail.addons.current.action.compose',
  'https://www.googleapis.com/auth/gmail.addons.current.message.action',
  'https://www.googleapis.com/auth/gmail.addons.current.message.metadata',
  'https://www.googleapis.com/auth/gmail.addons.current.message.readonly',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.insert',
  'https://www.googleapis.com/auth/gmail.labels',
  'https://www.googleapis.com/auth/gmail.metadata',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.settings.basic',
  'https://www.googleapis.com/auth/gmail.settings.sharing',
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.acls',
  'https://www.googleapis.com/auth/calendar.acls.readonly',
  'https://www.googleapis.com/auth/calendar.app.created',
  'https://www.googleapis.com/auth/calendar.calendarlist',
  'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
  'https://www.googleapis.com/auth/calendar.calendars',
  'https://www.googleapis.com/auth/calendar.calendars.readonly',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.events.freebusy',
  'https://www.googleapis.com/auth/calendar.events.owned',
  'https://www.googleapis.com/auth/calendar.events.owned.readonly',
  'https://www.googleapis.com/auth/calendar.events.public.readonly',
  'https://www.googleapis.com/auth/calendar.events.readonly',
  'https://www.googleapis.com/auth/calendar.freebusy',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.settings.readonly',
];

const HOST_EMAIL = 'info.kishor.das@gmail.com';
const PASS_KEY = 'kishor_ananya_rsvp_2027';

const DEFAULT_HEADERS = [
  'সময়',
  'নাম',
  'মোবাইল',
  'উপস্থিতি',
  'অতিথি সংখ্যা',
  'পক্ষ',
  'অনুষ্ঠানসমূহ',
  'আশীর্বাদ বার্তা',
];

const WEDDING_CALENDAR_EVENTS = [
  {
    summary: 'গায়ে হলুদ ও মঙ্গলস্নান — কিশোর ও অনন্যা',
    location: 'রাজবাড়ী, দিনাজপুর ও আমলাগাছী, গাইবান্ধা',
    description: 'বাংলা ২৬ মাঘ, ১৪৩৩ বঙ্গাব্দ। কাঁচা হলুদ বাটা, গাঁদা ফুলের সাজ ও মঙ্গলস্নান। যোগাযোগ: 01852792728',
    start: '2027-02-10T19:30:00+06:00',
    end: '2027-02-10T21:30:00+06:00',
  },
  {
    summary: 'আইবুড়ো ভাত (নিরামিষ প্রসাদ) — কিশোর ও অনন্যা',
    location: 'রাজবাড়ী, দিনাজপুর ও আমলাগাছী, গাইবান্ধা',
    description: 'তুলসী পাতা সহ সম্পূর্ণ নিরামিষ বৈষ্ণব প্রসাদভোজ। যোগাযোগ: 01852792728',
    start: '2027-02-10T20:30:00+06:00',
    end: '2027-02-10T22:00:00+06:00',
  },
  {
    summary: 'বর বরণ ও আশীর্বাদ — কিশোর ও অনন্যা',
    location: 'আমলাগাছী, পলাশবাড়ী, গাইবান্ধা',
    description: 'বাংলা ২৭ মাঘ, ১৪৩৩ বঙ্গাব্দ। প্রদীপ ও বরণডালা নিয়ে বর বরণ। যোগাযোগ: 01852792728',
    start: '2027-02-11T18:30:00+06:00',
    end: '2027-02-11T19:15:00+06:00',
  },
  {
    summary: 'সাত পাক ও শুভ দৃষ্টি — কিশোর ও অনন্যা',
    location: 'আমলাগাছী, পলাশবাড়ী, গাইবান্ধা',
    description: 'শুভ লগ্ন! পান পাতার আড়াল থেকে সাত পাক ও শুভ দৃষ্টি। যোগাযোগ: 01852792728',
    start: '2027-02-11T19:30:00+06:00',
    end: '2027-02-11T20:40:00+06:00',
  },
  {
    summary: 'মালা বদল — কিশোর ও অনন্যা',
    location: 'আমলাগাছী, পলাশবাড়ী, গাইবান্ধা',
    description: 'রজনীগন্ধা ও গোলাপের মালায় তিনবার মালা বদল। যোগাযোগ: 01852792728',
    start: '2027-02-11T20:45:00+06:00',
    end: '2027-02-11T21:03:00+06:00',
  },
  {
    summary: 'যজ্ঞ, সিঁদুর দান ও প্রীতিভোজ — কিশোর ও অনন্যা',
    location: 'আমলাগাছী, পলাশবাড়ী, গাইবান্ধা',
    description: 'হোমাগ্নি, সিঁদুর দান এবং রাত ১০:০৯ থেকে প্রীতিভোজ। যোগাযোগ: 01852792728',
    start: '2027-02-11T21:03:00+06:00',
    end: '2027-02-11T23:30:00+06:00',
  },
  {
    summary: 'বাসি বিয়ে, বিদায় ও বরণ — কিশোর ও অনন্যা',
    location: 'গাইবান্ধা → রাজবাড়ী, সদর, দিনাজপুর',
    description: 'বাংলা ২৮ মাঘ, ১৪৩৩ বঙ্গাব্দ। আশীর্বাদ, বিদায় ও নববধূ বরণ। যোগাযোগ: 01852792728',
    start: '2027-02-12T07:33:00+06:00',
    end: '2027-02-12T09:00:00+06:00',
  },
];

type WorkspaceTab = 'sheets' | 'gmail' | 'calendar';

interface DriveSpreadsheet {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

interface SheetTabInfo {
  sheetId: number;
  title: string;
}

interface SpreadsheetDetail {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  tabs: SheetTabInfo[];
}

interface RsvpRecord {
  name: string;
  phone?: string;
  choice: 'accept' | 'decline';
  guests: string;
  side: string;
  events?: string[];
  note?: string;
}

interface GmailMessageSummary {
  id: string;
  threadId?: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  snippet: string;
  bodyText: string;
}

interface GmailPayloadPart {
  mimeType?: string;
  body?: { data?: string };
  parts?: GmailPayloadPart[];
}

interface CalendarListItem {
  id: string;
  summary: string;
  primary?: boolean;
  accessRole?: string;
}

interface CalendarEventItem {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
}

interface ConfirmOptions {
  title: string;
  message: string;
  details?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface Notice {
  kind: 'ok' | 'err' | 'info';
  text: string;
}

interface SheetsBridge {
  isConnected: () => boolean;
  saveRsvpWithConfirm: (rec: RsvpRecord) => Promise<void>;
  sendRsvpEmailWithConfirm: (rec: RsvpRecord) => Promise<void>;
}

declare global {
  interface Window {
    __sheetsRsvpBridge?: SheetsBridge;
  }
}

// Reuse existing Firebase app instance if already initialized
const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));

// Strictly in-memory token cache (never stored in localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

const state: {
  activeTab: WorkspaceTab;
  isCheckingAuth: boolean;
  needsAuth: boolean;
  isLoggingIn: boolean;
  user: User | null;
  notice: Notice | null;
  isSubmitting: boolean;

  // Sheets
  isLoadingFiles: boolean;
  files: DriveSpreadsheet[];
  searchQuery: string;
  selectedFileId: string | null;
  isLoadingDetail: boolean;
  detail: SpreadsheetDetail | null;
  selectedSheetTab: string;
  rows: string[][];
  sheetFormMode: 'closed' | 'add' | 'edit';
  editingRowIndex: number | null;

  // Gmail
  gmailFilter: 'wedding' | 'inbox';
  gmailLoaded: boolean;
  isLoadingGmail: boolean;
  messages: GmailMessageSummary[];
  selectedMessageId: string | null;
  gmailComposeOpen: boolean;
  gmailDraft: { to: string; subject: string; body: string };

  // Calendar
  calendarLoaded: boolean;
  isLoadingCalendars: boolean;
  calendars: CalendarListItem[];
  selectedCalendarId: string;
  calendarFilter: 'wedding' | 'upcoming';
  isLoadingEvents: boolean;
  events: CalendarEventItem[];
  calFormMode: 'closed' | 'add' | 'edit';
  editingEventId: string | null;
} = {
  activeTab: 'sheets',
  isCheckingAuth: true,
  needsAuth: true,
  isLoggingIn: false,
  user: null,
  notice: null,
  isSubmitting: false,

  isLoadingFiles: false,
  files: [],
  searchQuery: '',
  selectedFileId: null,
  isLoadingDetail: false,
  detail: null,
  selectedSheetTab: '',
  rows: [],
  sheetFormMode: 'closed',
  editingRowIndex: null,

  gmailFilter: 'wedding',
  gmailLoaded: false,
  isLoadingGmail: false,
  messages: [],
  selectedMessageId: null,
  gmailComposeOpen: false,
  gmailDraft: {
    to: '',
    subject: 'শুভ বিবাহের সাদর নিমন্ত্রণ — কিশোর (পিউ) ও অনন্যা (পুতুল)',
    body:
      'সবিনয় নিবেদন,\n\nআগামী বাংলা ২৭ মাঘ, ১৪৩৩ বঙ্গাব্দ (১১ ফেব্রুয়ারি ২০২৭, বৃহস্পতিবার) অনুষ্ঠিতব্য কিশোর কুমার দাস (পিউ) ও অনন্যা রানি মোদক (পুতুল)-এর শুভ বিবাহে আপনাদের সপরিবার উপস্থিতি একান্তভাবে কামনা করছি।\n\nশুভ লগ্ন: রাত ৭:৩০ মিনিট\nযোগাযোগ: 01852792728\n\nবিনীত — দাস ও মোদক পরিবারবর্গ',
  },

  calendarLoaded: false,
  isLoadingCalendars: false,
  calendars: [],
  selectedCalendarId: 'primary',
  calendarFilter: 'wedding',
  isLoadingEvents: false,
  events: [],
  calFormMode: 'closed',
  editingEventId: null,
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (val: number | string): string =>
  String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return ch;
    }
  });

const safeUrl = (url: string | undefined): string => {
  if (!url) return '#';
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // ignore invalid URL
  }
  return '#';
};

const colIndexToLetter = (index: number): string => {
  let n = index;
  let letters = '';
  while (n >= 0) {
    letters = String.fromCharCode((n % 26) + 65) + letters;
    n = Math.floor(n / 26) - 1;
  }
  return letters;
};

const formatDateShort = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return d.toISOString().slice(0, 10);
  }
};

const formatEventTimeRange = (ev: CalendarEventItem): string => {
  const startRaw = ev.start?.dateTime || ev.start?.date;
  const endRaw = ev.end?.dateTime || ev.end?.date;
  if (!startRaw) return 'সময় নির্ধারিত নয়';
  if (!ev.start?.dateTime) {
    return `${formatDateShort(startRaw)} (সারাদিন)`;
  }
  try {
    const sd = new Date(startRaw);
    const dateStr = sd.toLocaleDateString('bn-BD', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Dhaka',
    });
    const st = sd.toLocaleTimeString('bn-BD', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Asia/Dhaka',
    });
    if (endRaw && ev.end?.dateTime) {
      const et = new Date(endRaw).toLocaleTimeString('bn-BD', {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Asia/Dhaka',
      });
      return `${dateStr} • ${st} – ${et}`;
    }
    return `${dateStr} • ${st}`;
  } catch {
    return startRaw;
  }
};

const nowBnTimestamp = (): string => {
  try {
    return new Date().toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka' });
  } catch {
    return new Date().toLocaleString();
  }
};

const toBase64Utf8 = (str: string): string => {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const toBase64UrlUtf8 = (str: string): string =>
  toBase64Utf8(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

const decodeBase64UrlUtf8 = (data?: string): string => {
  if (!data) return '';
  try {
    const normalized = data.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4;
    const padded = pad ? normalized + '='.repeat(4 - pad) : normalized;
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
};

const extractPlainBody = (payload?: GmailPayloadPart): string => {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64UrlUtf8(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const found = extractPlainBody(part);
      if (found) return found;
    }
  }
  if (payload.body?.data && payload.mimeType !== 'text/html') {
    return decodeBase64UrlUtf8(payload.body.data);
  }
  return '';
};

const readSavedPass = (): RsvpRecord | null => {
  try {
    const raw = localStorage.getItem(PASS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RsvpRecord;
    return parsed && parsed.name ? parsed : null;
  } catch {
    return null;
  }
};

const recordToRowValues = (rec: RsvpRecord): string[] => [
  nowBnTimestamp(),
  rec.name || '',
  rec.phone || '',
  rec.choice === 'accept' ? 'উপস্থিত থাকবেন' : 'দূর থেকে আশীর্বাদ',
  rec.guests || '১ জন',
  rec.side || '',
  rec.choice === 'accept' && Array.isArray(rec.events) ? rec.events.join(', ') : '—',
  rec.note || '',
];

const recordToEmailBody = (rec: RsvpRecord): string => {
  const statusText = rec.choice === 'accept' ? 'সাদরে উপস্থিত থাকবো ✓' : 'দূর থেকে আশীর্বাদ ও শুভেচ্ছা 🌸';
  const evText = rec.choice === 'accept' && Array.isArray(rec.events) && rec.events.length
    ? rec.events.join(', ')
    : '—';
  return [
    '॥ শুভ বিবাহ RSVP — কিশোর ও অনন্যা ॥',
    `নাম: ${rec.name}`,
    `মোবাইল: ${rec.phone || 'দেওয়া হয়নি'}`,
    `উপস্থিতি: ${statusText}`,
    `অতিথি সংখ্যা: ${rec.guests}`,
    `আমন্ত্রণ পক্ষ: ${rec.side}`,
    `অনুষ্ঠানসমূহ: ${evText}`,
    `আশীর্বাদ বার্তা: ${rec.note || 'শুভকামনা রইলো!'}`,
  ].join('\n');
};

const getHeaderRow = (): string[] => {
  if (state.rows.length > 0 && state.rows[0].some((cell) => cell.trim() !== '')) {
    return state.rows[0];
  }
  return DEFAULT_HEADERS;
};

const getDataRows = (): string[][] => (state.rows.length > 1 ? state.rows.slice(1) : []);

const isUnauthorizedError = (err: unknown): boolean =>
  err instanceof Error && err.message === 'AUTH_401';

async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  if (!cachedAccessToken) {
    throw new Error('AUTH_401');
  }
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${cachedAccessToken}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...init, headers });
  if (res.status === 401) {
    cachedAccessToken = null;
    state.needsAuth = true;
    state.notice = {
      kind: 'err',
      text: 'আপনার Google সেশনের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার সাইন ইন করুন।',
    };
    renderAll();
    throw new Error('AUTH_401');
  }
  if (!res.ok) {
    let msg = `অনুরোধ ব্যর্থ হয়েছে (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        msg = String(errBody.error.message);
      }
    } catch {
      // ignore non-JSON body
    }
    throw new Error(msg);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// ============================================================================
// CUSTOM IN-APP CONFIRMATION MODAL (replaces window.confirm / window.alert)
// ============================================================================
let confirmBackdrop: HTMLDivElement | null = null;

function openConfirmModal(opts: ConfirmOptions): Promise<boolean> {
  if (!confirmBackdrop) {
    confirmBackdrop = document.createElement('div');
    confirmBackdrop.className = 'sheets-confirm-backdrop';
    confirmBackdrop.setAttribute('role', 'dialog');
    confirmBackdrop.setAttribute('aria-modal', 'true');
    document.body.appendChild(confirmBackdrop);
  }

  const backdrop = confirmBackdrop;
  const detailsHtml =
    opts.details && opts.details.length > 0
      ? `<ul class="sheets-confirm-list">${opts.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`
      : '';

  backdrop.innerHTML = `
    <div class="sheets-confirm-card">
      <h3 class="sheets-confirm-title">${esc(opts.title)}</h3>
      <p class="sheets-confirm-msg">${esc(opts.message)}</p>
      ${detailsHtml}
      <div class="sheets-confirm-actions">
        <button type="button" class="btn-outline sheets-sm-btn" data-confirm-cancel>${esc(opts.cancelLabel || 'বাতিল করুন')}</button>
        <button type="button" class="${opts.danger ? 'sheets-btn-danger' : 'btn-primary sheets-sm-btn'}" data-confirm-ok>${esc(opts.confirmLabel)}</button>
      </div>
    </div>
  `;

  backdrop.classList.add('open');

  return new Promise<boolean>((resolve) => {
    const cleanup = (result: boolean) => {
      backdrop.classList.remove('open');
      window.removeEventListener('keydown', onKey);
      resolve(result);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') cleanup(false);
    };
    backdrop.querySelector('[data-confirm-cancel]')?.addEventListener('click', () => cleanup(false));
    backdrop.querySelector('[data-confirm-ok]')?.addEventListener('click', () => cleanup(true));
    backdrop.addEventListener(
      'click',
      (ev) => {
        if (ev.target === backdrop) cleanup(false);
      },
      { once: true }
    );
    window.addEventListener('keydown', onKey);
  });
}

// ============================================================================
// GOOGLE DRIVE & SHEETS API OPERATIONS
// ============================================================================
async function loadSpreadsheets(): Promise<void> {
  if (!cachedAccessToken) return;
  state.isLoadingFiles = true;
  renderAll();
  try {
    const q = encodeURIComponent(
      "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false"
    );
    const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
    const data = await apiFetch<{ files?: DriveSpreadsheet[] }>(
      `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=modifiedTime%20desc&pageSize=50`
    );
    state.files = Array.isArray(data.files) ? data.files : [];

    if (state.selectedFileId && !state.files.some((f) => f.id === state.selectedFileId)) {
      state.selectedFileId = null;
      state.detail = null;
      state.selectedSheetTab = '';
      state.rows = [];
    }
    if (!state.selectedFileId && state.files.length > 0) {
      const rsvpSheet = state.files.find((f) => /rsvp|বিবাহ|wedding/i.test(f.name));
      const pick = rsvpSheet || state.files[0];
      await selectSpreadsheet(pick.id, false);
      return;
    }
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `স্প্রেডশিট তালিকা লোড করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isLoadingFiles = false;
    renderAll();
  }
}

async function selectSpreadsheet(spreadsheetId: string, clearNotice = true): Promise<void> {
  if (!cachedAccessToken) return;
  state.selectedFileId = spreadsheetId;
  state.isLoadingDetail = true;
  state.sheetFormMode = 'closed';
  state.editingRowIndex = null;
  if (clearNotice) state.notice = null;
  renderAll();

  try {
    const fields = encodeURIComponent(
      'spreadsheetId,properties.title,spreadsheetUrl,sheets(properties(sheetId,title))'
    );
    const meta = await apiFetch<{
      spreadsheetId: string;
      properties?: { title?: string };
      spreadsheetUrl?: string;
      sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
    }>(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=${fields}`
    );

    const tabs: SheetTabInfo[] = (meta.sheets || [])
      .map((s) => ({
        sheetId: Number(s.properties?.sheetId ?? 0),
        title: String(s.properties?.title ?? 'Sheet1'),
      }))
      .filter((t) => t.title.length > 0);

    state.detail = {
      spreadsheetId: meta.spreadsheetId,
      title: meta.properties?.title || 'স্প্রেডশিট',
      spreadsheetUrl:
        meta.spreadsheetUrl ||
        `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`,
      tabs,
    };

    const nextTab = tabs.some((t) => t.title === state.selectedSheetTab)
      ? state.selectedSheetTab
      : tabs[0]?.title || '';
    state.selectedSheetTab = nextTab;

    if (nextTab) {
      await fetchTabValues(spreadsheetId, nextTab);
    } else {
      state.rows = [];
    }
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.detail = null;
      state.rows = [];
      state.notice = {
        kind: 'err',
        text: `স্প্রেডশিট খোলা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isLoadingDetail = false;
    renderAll();
  }
}

async function fetchTabValues(spreadsheetId: string, tabName: string): Promise<void> {
  const safeRange = `'${tabName.replace(/'/g, "''")}'`;
  const data = await apiFetch<{ values?: string[][] }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(safeRange)}`
  );
  state.rows = Array.isArray(data.values)
    ? data.values.map((row) => row.map((cell) => String(cell ?? '')))
    : [];
}

async function createNewRsvpSpreadsheet(): Promise<void> {
  const confirmed = await openConfirmModal({
    title: 'নতুন RSVP স্প্রেডশিট তৈরি করবেন?',
    message:
      'আপনার Google Drive-এ "বিবাহ RSVP তালিকা — কিশোর ও অনন্যা" নামে একটি নতুন Google Sheet তৈরি করা হবে এবং প্রথম সারিতে ৮টি শিরোনাম যোগ হবে।',
    details: DEFAULT_HEADERS,
    confirmLabel: 'হ্যাঁ, শিট তৈরি করুন',
  });
  if (!confirmed) return;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    const created = await apiFetch<{
      spreadsheetId: string;
      spreadsheetUrl?: string;
      sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
    }>('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      body: JSON.stringify({
        properties: { title: 'বিবাহ RSVP তালিকা — কিশোর ও অনন্যা' },
        sheets: [{ properties: { title: 'RSVP তালিকা' } }],
      }),
    });

    const tabTitle = created.sheets?.[0]?.properties?.title || 'RSVP তালিকা';
    const range = `'${tabTitle.replace(/'/g, "''")}'!A1:${colIndexToLetter(DEFAULT_HEADERS.length - 1)}1`;
    await apiFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        body: JSON.stringify({ values: [DEFAULT_HEADERS] }),
      }
    );

    state.notice = { kind: 'ok', text: 'নতুন RSVP স্প্রেডশিট সফলভাবে তৈরি হয়েছে!' };
    state.selectedFileId = created.spreadsheetId;
    state.selectedSheetTab = tabTitle;
    await loadSpreadsheets();
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `স্প্রেডশিট তৈরি করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

async function appendGuestRow(values: string[], labelForConfirm: string): Promise<boolean> {
  if (!state.detail || !state.selectedSheetTab) {
    state.notice = {
      kind: 'info',
      text: 'প্রথমে একটি RSVP স্প্রেডশিট নির্বাচন করুন অথবা নতুন শিট তৈরি করুন।',
    };
    renderAll();
    return false;
  }

  const confirmed = await openConfirmModal({
    title: 'Google Sheet-এ তথ্য যোগ করবেন?',
    message: `"${state.detail.title}" (${state.selectedSheetTab}) শিটে নতুন অতিথির সারিটি যোগ করা হবে।`,
    details: [
      `নাম/পরিচয়: ${labelForConfirm}`,
      ...values
        .map((v, i) => `${getHeaderRow()[i] || `কলাম ${i + 1}`}: ${v || '—'}`)
        .slice(0, 6),
    ],
    confirmLabel: 'নিশ্চিত করুন ও সেভ করুন',
  });
  if (!confirmed) return false;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    const safeTab = `'${state.selectedSheetTab.replace(/'/g, "''")}'`;
    const endCol = colIndexToLetter(Math.max(getHeaderRow().length, values.length) - 1);
    const range = `${safeTab}!A:${endCol}`;
    await apiFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(state.detail.spreadsheetId)}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        body: JSON.stringify({ values: [values] }),
      }
    );

    await fetchTabValues(state.detail.spreadsheetId, state.selectedSheetTab);
    state.sheetFormMode = 'closed';
    state.editingRowIndex = null;
    state.notice = {
      kind: 'ok',
      text: `অতিথির তথ্য ("${labelForConfirm}") Google Sheet-এ সফলভাবে সংরক্ষিত হয়েছে।`,
    };
    return true;
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `তথ্য যোগ করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
    return false;
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

async function updateGuestRow(dataRowIndex: number, values: string[]): Promise<boolean> {
  if (!state.detail || !state.selectedSheetTab) return false;
  const sheetRowNum = dataRowIndex + 2;
  const guestName = values[1] || values[0] || `সারি ${toBn(sheetRowNum)}`;

  const confirmed = await openConfirmModal({
    title: 'সারিটির তথ্য পরিবর্তন করবেন?',
    message: `"${state.detail.title}" শিটের ${toBn(sheetRowNum)} নম্বর সারির তথ্য হালনাগাদ করা হবে।`,
    details: [
      `অতিথি: ${guestName}`,
      ...values.slice(0, 5).map((v, i) => `${getHeaderRow()[i] || `কলাম ${i + 1}`}: ${v || '—'}`),
    ],
    confirmLabel: 'পরিবর্তন নিশ্চিত করুন',
  });
  if (!confirmed) return false;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    const safeTab = `'${state.selectedSheetTab.replace(/'/g, "''")}'`;
    const endCol = colIndexToLetter(Math.max(getHeaderRow().length, values.length) - 1);
    const range = `${safeTab}!A${sheetRowNum}:${endCol}${sheetRowNum}`;
    await apiFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(state.detail.spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        body: JSON.stringify({ values: [values] }),
      }
    );

    await fetchTabValues(state.detail.spreadsheetId, state.selectedSheetTab);
    state.sheetFormMode = 'closed';
    state.editingRowIndex = null;
    state.notice = {
      kind: 'ok',
      text: `${toBn(sheetRowNum)} নম্বর সারির তথ্য সফলভাবে আপডেট হয়েছে।`,
    };
    return true;
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `আপডেট করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
    return false;
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

async function deleteGuestRow(dataRowIndex: number): Promise<void> {
  if (!state.detail || !state.selectedSheetTab) return;
  const tab = state.detail.tabs.find((t) => t.title === state.selectedSheetTab);
  if (!tab) return;

  const rowValues = getDataRows()[dataRowIndex] || [];
  const sheetRowNum = dataRowIndex + 2;
  const guestLabel = rowValues[1] || rowValues[0] || `সারি ${toBn(sheetRowNum)}`;

  const confirmed = await openConfirmModal({
    title: 'এই অতিথির তথ্য মুছে ফেলবেন?',
    message: `"${state.detail.title}" (${state.selectedSheetTab}) শিট থেকে নিচের সারিটি স্থায়ীভাবে মুছে যাবে। এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।`,
    details: [
      `সারি নম্বর: ${toBn(sheetRowNum)}`,
      `নাম: ${guestLabel}`,
      rowValues[2] ? `মোবাইল: ${rowValues[2]}` : '',
    ].filter(Boolean),
    confirmLabel: 'হ্যাঁ, মুছে ফেলুন',
    danger: true,
  });
  if (!confirmed) return;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    await apiFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(state.detail.spreadsheetId)}:batchUpdate`,
      {
        method: 'POST',
        body: JSON.stringify({
          requests: [
            {
              deleteDimension: {
                range: {
                  sheetId: tab.sheetId,
                  dimension: 'ROWS',
                  startIndex: dataRowIndex + 1,
                  endIndex: dataRowIndex + 2,
                },
              },
            },
          ],
        }),
      }
    );

    await fetchTabValues(state.detail.spreadsheetId, state.selectedSheetTab);
    if (state.editingRowIndex === dataRowIndex) {
      state.sheetFormMode = 'closed';
      state.editingRowIndex = null;
    }
    state.notice = {
      kind: 'ok',
      text: `"${guestLabel}"-এর সারিটি Google Sheet থেকে মুছে ফেলা হয়েছে।`,
    };
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `মুছে ফেলা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

// ============================================================================
// GMAIL API OPERATIONS
// ============================================================================
async function loadGmailMessages(): Promise<void> {
  if (!cachedAccessToken) return;
  state.isLoadingGmail = true;
  state.gmailLoaded = true;
  renderAll();
  try {
    const query =
      state.gmailFilter === 'wedding'
        ? 'RSVP OR বিবাহ OR কিশোর OR অনন্যা'
        : 'in:inbox';
    const listRes = await apiFetch<{ messages?: Array<{ id: string; threadId?: string }> }>(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=20&q=${encodeURIComponent(query)}`
    );
    const ids = (listRes.messages || []).map((m) => m.id);
    if (ids.length === 0) {
      state.messages = [];
      state.selectedMessageId = null;
      return;
    }

    const fetched = await Promise.all(
      ids.map(async (id): Promise<GmailMessageSummary | null> => {
        try {
          const msg = await apiFetch<{
            id: string;
            threadId?: string;
            snippet?: string;
            payload?: GmailPayloadPart & {
              headers?: Array<{ name: string; value: string }>;
            };
          }>(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(id)}?format=full`
          );
          const hdrs = msg.payload?.headers || [];
          const getHdr = (name: string): string =>
            hdrs.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';
          const bodyText = extractPlainBody(msg.payload) || msg.snippet || '';
          return {
            id: msg.id,
            threadId: msg.threadId,
            subject: getHdr('Subject') || '(বিষয় নেই)',
            from: getHdr('From') || 'অজানা প্রেরক',
            to: getHdr('To') || '',
            date: getHdr('Date') || '',
            snippet: msg.snippet || '',
            bodyText,
          };
        } catch (err) {
          if (isUnauthorizedError(err)) throw err;
          return null;
        }
      })
    );

    state.messages = fetched.filter((m): m is GmailMessageSummary => m !== null);
    if (
      state.selectedMessageId &&
      !state.messages.some((m) => m.id === state.selectedMessageId)
    ) {
      state.selectedMessageId = state.messages[0]?.id || null;
    } else if (!state.selectedMessageId && state.messages.length > 0) {
      state.selectedMessageId = state.messages[0].id;
    }
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `Gmail বার্তা লোড করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isLoadingGmail = false;
    renderAll();
  }
}

async function sendGmailMessage(to: string, subject: string, body: string): Promise<boolean> {
  const cleanTo = to.trim();
  const cleanSubject = subject.trim() || '(বিষয় নেই)';
  const cleanBody = body.trim();
  if (!cleanTo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanTo)) {
    state.notice = { kind: 'err', text: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।' };
    renderAll();
    return false;
  }

  const confirmed = await openConfirmModal({
    title: 'Gmail থেকে ইমেইল পাঠাবেন?',
    message: 'আপনার Gmail অ্যাকাউন্ট থেকে নিচের ঠিকানায় ইমেইলটি পাঠানো হবে।',
    details: [
      `প্রাপক: ${cleanTo}`,
      `বিষয়: ${cleanSubject}`,
      `বার্তা (সংক্ষেপ): ${cleanBody.slice(0, 110)}${cleanBody.length > 110 ? '…' : ''}`,
    ],
    confirmLabel: 'হ্যাঁ, ইমেইল পাঠান',
  });
  if (!confirmed) return false;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    const encodedSubject = `=?UTF-8?B?${toBase64Utf8(cleanSubject)}?=`;
    const mime = [
      `To: ${cleanTo}`,
      `Subject: ${encodedSubject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      toBase64Utf8(cleanBody),
    ].join('\r\n');

    await apiFetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      body: JSON.stringify({ raw: toBase64UrlUtf8(mime) }),
    });

    state.gmailComposeOpen = false;
    state.notice = {
      kind: 'ok',
      text: `${cleanTo} ঠিকানায় ইমেইলটি সফলভাবে পাঠানো হয়েছে।`,
    };
    return true;
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `ইমেইল পাঠানো যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
    return false;
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

async function trashGmailMessage(msg: GmailMessageSummary): Promise<void> {
  const confirmed = await openConfirmModal({
    title: 'ইমেইলটি Trash-এ সরাবেন?',
    message: 'নিচের ইমেইলটি আপনার Gmail-এর Trash ফোল্ডারে সরিয়ে নেওয়া হবে।',
    details: [`বিষয়: ${msg.subject}`, `প্রেরক: ${msg.from}`],
    confirmLabel: 'হ্যাঁ, Trash-এ সরান',
    danger: true,
  });
  if (!confirmed) return;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    await apiFetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(msg.id)}/trash`,
      { method: 'POST' }
    );
    state.messages = state.messages.filter((m) => m.id !== msg.id);
    state.selectedMessageId = state.messages[0]?.id || null;
    state.notice = { kind: 'ok', text: 'ইমেইলটি Trash ফোল্ডারে সরানো হয়েছে।' };
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `ইমেইল সরানো যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

// ============================================================================
// GOOGLE CALENDAR API OPERATIONS
// ============================================================================
async function loadCalendars(): Promise<void> {
  if (!cachedAccessToken) return;
  state.isLoadingCalendars = true;
  state.calendarLoaded = true;
  renderAll();
  try {
    const res = await apiFetch<{ items?: CalendarListItem[] }>(
      'https://www.googleapis.com/calendar/v3/users/me/calendarList'
    );
    state.calendars = Array.isArray(res.items) ? res.items : [];
    const primary = state.calendars.find((c) => c.primary);
    if (
      !state.calendars.some((c) => c.id === state.selectedCalendarId)
    ) {
      state.selectedCalendarId = primary?.id || state.calendars[0]?.id || 'primary';
    }
    await loadCalendarEvents();
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `ক্যালেন্ডার তালিকা লোড করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isLoadingCalendars = false;
    renderAll();
  }
}

async function loadCalendarEvents(): Promise<void> {
  if (!cachedAccessToken) return;
  state.isLoadingEvents = true;
  renderAll();
  try {
    const calId = encodeURIComponent(state.selectedCalendarId || 'primary');
    const timeMin =
      state.calendarFilter === 'wedding'
        ? '2027-02-01T00:00:00+06:00'
        : new Date().toISOString();
    const timeMaxQuery =
      state.calendarFilter === 'wedding'
        ? `&timeMax=${encodeURIComponent('2027-02-28T23:59:59+06:00')}`
        : '';
    const res = await apiFetch<{ items?: CalendarEventItem[] }>(
      `https://www.googleapis.com/calendar/v3/calendars/${calId}/events?singleEvents=true&orderBy=startTime&maxResults=40&timeMin=${encodeURIComponent(timeMin)}${timeMaxQuery}`
    );
    state.events = Array.isArray(res.items) ? res.items : [];
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.events = [];
      state.notice = {
        kind: 'err',
        text: `ইভেন্ট লোড করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isLoadingEvents = false;
    renderAll();
  }
}

async function addAllWeddingEventsToCalendar(): Promise<void> {
  const calName =
    state.calendars.find((c) => c.id === state.selectedCalendarId)?.summary ||
    state.selectedCalendarId;
  const confirmed = await openConfirmModal({
    title: '৭টি বিবাহের অনুষ্ঠান ক্যালেন্ডারে যোগ করবেন?',
    message: `"${calName}" ক্যালেন্ডারে ১০–১২ ফেব্রুয়ারি ২০২৭-এর ৭টি বিবাহের অনুষ্ঠান যুক্ত করা হবে।`,
    details: WEDDING_CALENDAR_EVENTS.map((e) => e.summary),
    confirmLabel: 'হ্যাঁ, সব অনুষ্ঠান যোগ করুন',
  });
  if (!confirmed) return;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    const calId = encodeURIComponent(state.selectedCalendarId || 'primary');
    let added = 0;
    for (const ev of WEDDING_CALENDAR_EVENTS) {
      await apiFetch(`https://www.googleapis.com/calendar/v3/calendars/${calId}/events`, {
        method: 'POST',
        body: JSON.stringify({
          summary: ev.summary,
          location: ev.location,
          description: ev.description,
          start: { dateTime: ev.start, timeZone: 'Asia/Dhaka' },
          end: { dateTime: ev.end, timeZone: 'Asia/Dhaka' },
        }),
      });
      added += 1;
    }
    state.calendarFilter = 'wedding';
    await loadCalendarEvents();
    state.notice = {
      kind: 'ok',
      text: `${toBn(added)}টি বিবাহের অনুষ্ঠান সফলভাবে Google Calendar-এ যোগ হয়েছে!`,
    };
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `অনুষ্ঠান যোগ করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

async function saveCalendarEvent(payload: {
  summary: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  description: string;
}): Promise<void> {
  if (!payload.summary.trim() || !payload.date) {
    state.notice = { kind: 'err', text: 'ইভেন্টের শিরোনাম ও তারিখ লিখুন।' };
    renderAll();
    return;
  }
  const startIso = `${payload.date}T${payload.startTime || '19:00'}:00+06:00`;
  const endIso = `${payload.date}T${payload.endTime || '21:00'}:00+06:00`;
  const isEdit = state.calFormMode === 'edit' && Boolean(state.editingEventId);

  const confirmed = await openConfirmModal({
    title: isEdit ? 'ক্যালেন্ডার ইভেন্ট আপডেট করবেন?' : 'নতুন ইভেন্ট ক্যালেন্ডারে যোগ করবেন?',
    message: isEdit
      ? 'Google Calendar-এ নির্বাচিত ইভেন্টটির তথ্য পরিবর্তন করা হবে।'
      : 'নির্বাচিত Google Calendar-এ নিচের ইভেন্টটি যোগ করা হবে।',
    details: [
      `শিরোনাম: ${payload.summary}`,
      `তারিখ ও সময়: ${payload.date} (${payload.startTime} – ${payload.endTime})`,
      payload.location ? `স্থান: ${payload.location}` : '',
    ].filter(Boolean),
    confirmLabel: isEdit ? 'পরিবর্তন নিশ্চিত করুন' : 'হ্যাঁ, যোগ করুন',
  });
  if (!confirmed) return;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    const calId = encodeURIComponent(state.selectedCalendarId || 'primary');
    const body = JSON.stringify({
      summary: payload.summary.trim(),
      location: payload.location.trim(),
      description: payload.description.trim(),
      start: { dateTime: startIso, timeZone: 'Asia/Dhaka' },
      end: { dateTime: endIso, timeZone: 'Asia/Dhaka' },
    });

    if (isEdit && state.editingEventId) {
      await apiFetch(
        `https://www.googleapis.com/calendar/v3/calendars/${calId}/events/${encodeURIComponent(state.editingEventId)}`,
        { method: 'PUT', body }
      );
      state.notice = { kind: 'ok', text: 'ইভেন্ট সফলভাবে আপডেট হয়েছে।' };
    } else {
      await apiFetch(`https://www.googleapis.com/calendar/v3/calendars/${calId}/events`, {
        method: 'POST',
        body,
      });
      state.notice = { kind: 'ok', text: 'নতুন ইভেন্ট Google Calendar-এ যোগ হয়েছে।' };
    }
    state.calFormMode = 'closed';
    state.editingEventId = null;
    await loadCalendarEvents();
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `ইভেন্ট সেভ করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

async function deleteCalendarEvent(ev: CalendarEventItem): Promise<void> {
  const confirmed = await openConfirmModal({
    title: 'ক্যালেন্ডার ইভেন্টটি মুছে ফেলবেন?',
    message: 'নিচের ইভেন্টটি আপনার Google Calendar থেকে স্থায়ীভাবে মুছে যাবে।',
    details: [`শিরোনাম: ${ev.summary}`, `সময়: ${formatEventTimeRange(ev)}`],
    confirmLabel: 'হ্যাঁ, মুছে ফেলুন',
    danger: true,
  });
  if (!confirmed) return;

  state.isSubmitting = true;
  state.notice = null;
  renderAll();
  try {
    const calId = encodeURIComponent(state.selectedCalendarId || 'primary');
    await apiFetch(
      `https://www.googleapis.com/calendar/v3/calendars/${calId}/events/${encodeURIComponent(ev.id)}`,
      { method: 'DELETE' }
    );
    state.events = state.events.filter((item) => item.id !== ev.id);
    state.notice = { kind: 'ok', text: `"${ev.summary}" ইভেন্টটি মুছে ফেলা হয়েছে।` };
  } catch (err) {
    if (!isUnauthorizedError(err)) {
      state.notice = {
        kind: 'err',
        text: `ইভেন্ট মুছে ফেলা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
      };
    }
  } finally {
    state.isSubmitting = false;
    renderAll();
  }
}

// ============================================================================
// AUTH HANDLERS
// ============================================================================
async function handleGoogleSignIn(): Promise<void> {
  state.isLoggingIn = true;
  state.notice = null;
  renderAll();
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google থেকে অ্যাক্সেস টোকেন পাওয়া যায়নি। আবার চেষ্টা করুন।');
    }
    cachedAccessToken = credential.accessToken;
    state.user = result.user;
    state.needsAuth = false;
    state.isCheckingAuth = false;
    await loadSpreadsheets();
    if (state.activeTab === 'gmail') await loadGmailMessages();
    if (state.activeTab === 'calendar') await loadCalendars();
  } catch (err) {
    console.error('Google Sign-In failed:', err);
    state.notice = {
      kind: 'err',
      text: 'সাইন ইন বাতিল হয়েছে বা পপ-আপ ব্লক করা হয়েছে। অনুগ্রহ করে পপ-আপ অনুমোদন করে আবার চেষ্টা করুন।',
    };
  } finally {
    isSigningIn = false;
    state.isLoggingIn = false;
    renderAll();
  }
}

async function handleSignOut(): Promise<void> {
  try {
    await auth.signOut();
  } catch {
    // ignore
  }
  cachedAccessToken = null;
  state.user = null;
  state.needsAuth = true;
  state.files = [];
  state.selectedFileId = null;
  state.detail = null;
  state.selectedSheetTab = '';
  state.rows = [];
  state.sheetFormMode = 'closed';
  state.editingRowIndex = null;
  state.gmailLoaded = false;
  state.messages = [];
  state.selectedMessageId = null;
  state.gmailComposeOpen = false;
  state.calendarLoaded = false;
  state.calendars = [];
  state.events = [];
  state.calFormMode = 'closed';
  state.editingEventId = null;
  state.notice = { kind: 'info', text: 'আপনি সফলভাবে সাইন আউট করেছেন।' };
  renderAll();
}

// ============================================================================
// SYNC BRIDGE WITH MAIN RSVP PASS CARD
// ============================================================================
function syncExternalBadges(): void {
  const statusBadge = document.getElementById('rsvpSheetsStatus');
  const savePassBtn = document.getElementById('savePassSheetBtn');
  const sendGmailBtn = document.getElementById('sendPassGmailBtn');
  const connected = !state.needsAuth && Boolean(cachedAccessToken);

  if (statusBadge) {
    if (connected && state.detail) {
      statusBadge.hidden = false;
      statusBadge.textContent = `✓ সংযুক্ত: ${state.detail.title} (${state.selectedSheetTab || 'ট্যাব'})`;
    } else if (connected) {
      statusBadge.hidden = false;
      statusBadge.textContent = '✓ Google সংযুক্ত (Sheets, Gmail ও Calendar)';
    } else {
      statusBadge.hidden = true;
    }
  }

  if (savePassBtn) savePassBtn.hidden = !connected;
  if (sendGmailBtn) sendGmailBtn.hidden = !connected;
}

window.__sheetsRsvpBridge = {
  isConnected: () => !state.needsAuth && Boolean(cachedAccessToken),
  saveRsvpWithConfirm: async (rec: RsvpRecord) => {
    if (state.needsAuth || !cachedAccessToken) {
      document.querySelector<HTMLButtonElement>('.nav-tab[data-page="sheets"]')?.click();
      return;
    }
    state.activeTab = 'sheets';
    if (!state.detail || !state.selectedSheetTab) {
      document.querySelector<HTMLButtonElement>('.nav-tab[data-page="sheets"]')?.click();
      state.notice = {
        kind: 'info',
        text: 'আপনার RSVP পাসটি সেভ করতে প্রথমে একটি স্প্রেডশিট নির্বাচন করুন বা নতুন শিট তৈরি করুন।',
      };
      renderAll();
      return;
    }
    await appendGuestRow(recordToRowValues(rec), rec.name);
  },
  sendRsvpEmailWithConfirm: async (rec: RsvpRecord) => {
    if (state.needsAuth || !cachedAccessToken) {
      document.querySelector<HTMLButtonElement>('.nav-tab[data-page="sheets"]')?.click();
      return;
    }
    await sendGmailMessage(
      HOST_EMAIL,
      `শুভ বিবাহ RSVP — ${rec.name}`,
      recordToEmailBody(rec)
    );
  },
};

// ============================================================================
// RENDERING
// ============================================================================
function renderGoogleButtonHtml(disabled: boolean, label = 'Sign in with Google'): string {
  return `
    <button type="button" class="gsi-material-button" id="sheetsGoogleSignInBtn" ${disabled ? 'disabled' : ''}>
      <div class="gsi-material-button-state"></div>
      <div class="gsi-material-button-content-wrapper">
        <div class="gsi-material-button-icon">
          <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style="display: block;">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            <path fill="none" d="M0 0h48v48H0z"></path>
          </svg>
        </div>
        <span class="gsi-material-button-contents">${esc(label)}</span>
        <span style="display: none;">${esc(label)}</span>
      </div>
    </button>
  `;
}

function renderNoticeHtml(): string {
  if (!state.notice) return '';
  const cls =
    state.notice.kind === 'ok'
      ? 'sheets-alert-ok'
      : state.notice.kind === 'err'
        ? 'sheets-alert-err'
        : 'sheets-alert-info';
  return `
    <div class="sheets-alert ${cls}" role="status">
      <span>${esc(state.notice.text)}</span>
      <button type="button" class="sheets-act-btn" id="sheetsDismissNotice">বন্ধ</button>
    </div>
  `;
}

function renderAvatarHtml(user: User | null): string {
  if (user?.photoURL) {
    return `<img class="sheets-avatar" src="${esc(safeUrl(user.photoURL))}" alt="" referrerpolicy="no-referrer" />`;
  }
  const initial = (user?.displayName || user?.email || 'G').trim().charAt(0).toUpperCase();
  return `<span class="sheets-avatar sheets-avatar-initials" aria-hidden="true">${esc(initial)}</span>`;
}

function renderSheetsInlineFormHtml(): string {
  if (state.sheetFormMode === 'closed') return '';
  const headers = getHeaderRow();
  const isEdit = state.sheetFormMode === 'edit' && state.editingRowIndex !== null;
  const existing = isEdit ? getDataRows()[state.editingRowIndex!] || [] : [];
  const savedPass = !isEdit ? readSavedPass() : null;

  const fieldCount = Math.max(headers.length, DEFAULT_HEADERS.length);
  const fieldsHtml = Array.from({ length: fieldCount }, (_, i) => {
    const label = headers[i] || `কলাম ${toBn(i + 1)}`;
    let val = existing[i] ?? '';
    if (!isEdit && savedPass) {
      val = recordToRowValues(savedPass)[i] ?? '';
    } else if (!isEdit && i === 0) {
      val = nowBnTimestamp();
    }
    return `
      <div>
        <label class="field-label" for="sf_col_${i}">${esc(label)}</label>
        <input class="field-input" id="sf_col_${i}" name="col_${i}" type="text" value="${esc(val)}" placeholder="${esc(label)}" />
      </div>
    `;
  }).join('');

  return `
    <form class="sheets-inline-form" id="sheetsRowForm">
      <h4>${isEdit ? `সারি #${toBn((state.editingRowIndex ?? 0) + 2)} সম্পাদনা করুন` : 'নতুন অতিথি যোগ করুন'}</h4>
      <div class="sheets-form-grid">${fieldsHtml}</div>
      <div class="sheets-form-actions">
        <button type="button" class="btn-outline sheets-sm-btn" id="sheetsFormCancel">বাতিল</button>
        <button type="submit" class="btn-primary sheets-sm-btn" ${state.isSubmitting ? 'disabled' : ''}>
          ${isEdit ? 'আপডেট করুন' : 'Google Sheet-এ যোগ করুন'}
        </button>
      </div>
    </form>
  `;
}

function renderSheetsPanelHtml(): string {
  const filteredFiles = state.files.filter((f) =>
    f.name.toLowerCase().includes(state.searchQuery.trim().toLowerCase())
  );

  const fileListHtml = state.isLoadingFiles
    ? `<div class="sheets-skeleton-list">
         <div class="sheets-skeleton-item"></div>
         <div class="sheets-skeleton-item"></div>
         <div class="sheets-skeleton-item"></div>
       </div>`
    : filteredFiles.length === 0
      ? `<div class="sheets-empty">
           কোনো স্প্রেডশিট পাওয়া যায়নি।<br />
           <span class="sheets-muted">উপরের "নতুন RSVP শিট তৈরি" বাটনে ক্লিক করে শুরু করুন।</span>
         </div>`
      : filteredFiles
          .map(
            (f) => `
              <button type="button" class="sheets-file-item ${f.id === state.selectedFileId ? 'active' : ''}" data-file-id="${esc(f.id)}">
                <span class="sheets-file-name">${esc(f.name)}</span>
                <span class="sheets-file-meta">${f.modifiedTime ? `আপডেট: ${esc(formatDateShort(f.modifiedTime))}` : 'Google Sheet'}</span>
              </button>
            `
          )
          .join('');

  let detailHtml = '';
  if (state.isLoadingDetail) {
    detailHtml = `
      <div class="sheets-skeleton-list">
        <div class="sheets-skeleton-item"></div>
        <div class="sheets-skeleton-item"></div>
        <div class="sheets-skeleton-item"></div>
        <div class="sheets-skeleton-item"></div>
      </div>
    `;
  } else if (!state.detail) {
    detailHtml = `
      <div class="sheets-empty sheets-detail-empty">
        বাম পাশ থেকে একটি Google Sheet নির্বাচন করুন অথবা নতুন <strong>"বিবাহ RSVP তালিকা"</strong> তৈরি করুন।
      </div>
    `;
  } else {
    const headers = getHeaderRow();
    const dataRows = getDataRows();
    const acceptedCount = dataRows.filter((r) => /উপস্থিত|accept|yes|হ্যাঁ/i.test(r[3] || '')).length;
    const declinedCount = dataRows.filter((r) => /আশীর্বাদ|decline|no|না/i.test(r[3] || '')).length;
    const savedPass = readSavedPass();

    const tabOptionsHtml = state.detail.tabs
      .map(
        (t) =>
          `<option value="${esc(t.title)}" ${t.title === state.selectedSheetTab ? 'selected' : ''}>${esc(t.title)}</option>`
      )
      .join('');

    const tableHtml =
      dataRows.length === 0
        ? `<div class="sheets-empty">এই ট্যাবে এখনো কোনো অতিথির তথ্য জমা হয়নি। "নতুন অতিথি যোগ করুন" বাটনে ক্লিক করে প্রথম তথ্য যোগ করুন।</div>`
        : `
          <div class="sheets-table-wrap">
            <table class="sheets-table">
              <thead>
                <tr>
                  <th>#</th>
                  ${headers.map((h) => `<th>${esc(h)}</th>`).join('')}
                  <th>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                ${dataRows
                  .map(
                    (row, idx) => `
                      <tr>
                        <td>${toBn(idx + 1)}</td>
                        ${headers.map((_, cIdx) => `<td>${esc(row[cIdx] || '—')}</td>`).join('')}
                        <td>
                          <div class="sheets-row-actions">
                            <button type="button" class="sheets-act-btn" data-edit-row="${idx}">সম্পাদনা</button>
                            <button type="button" class="sheets-act-btn danger" data-del-row="${idx}">মুছুন</button>
                          </div>
                        </td>
                      </tr>
                    `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `;

    detailHtml = `
      <div class="sheets-detail-head">
        <div>
          <h3 class="sheets-detail-title">${esc(state.detail.title)}</h3>
          <div class="sheets-tab-row">
            <select class="field-select sheets-tab-select" id="sheetsTabSelect" aria-label="ট্যাব নির্বাচন করুন">
              ${tabOptionsHtml}
            </select>
            <a class="sheets-ext-link" href="${esc(safeUrl(state.detail.spreadsheetUrl))}" target="_blank" rel="noopener noreferrer">Google Sheets-এ খুলুন ↗</a>
          </div>
        </div>
        <button type="button" class="btn-outline sheets-sm-btn" id="sheetsRefreshDetailBtn" ${state.isSubmitting ? 'disabled' : ''}>রিফ্রেশ</button>
      </div>

      <div class="sheets-stats-strip">
        <div class="sheets-stat"><strong>${toBn(dataRows.length)}</strong><span>মোট এন্ট্রি</span></div>
        <div class="sheets-stat"><strong>${toBn(acceptedCount)}</strong><span>উপস্থিত থাকবেন</span></div>
        <div class="sheets-stat"><strong>${toBn(declinedCount)}</strong><span>দূর থেকে আশীর্বাদ</span></div>
      </div>

      <div class="sheets-toolbar">
        <button type="button" class="btn-primary sheets-sm-btn" id="sheetsAddRowBtn" ${state.isSubmitting ? 'disabled' : ''}>+ নতুন অতিথি যোগ করুন</button>
        ${
          savedPass
            ? `<button type="button" class="btn-outline sheets-sm-btn" id="sheetsSavePassBtn" ${state.isSubmitting ? 'disabled' : ''}>আমার RSVP পাস (${esc(savedPass.name)}) সেভ করুন</button>`
            : ''
        }
      </div>

      ${renderSheetsInlineFormHtml()}
      ${tableHtml}
    `;
  }

  return `
    <div class="sheets-grid">
      <aside class="sheets-sidebar">
        <div class="sheets-sidebar-head">
          <h4>আপনার স্প্রেডশিট</h4>
          <button type="button" class="sheets-act-btn" id="sheetsRefreshListBtn" ${state.isLoadingFiles ? 'disabled' : ''}>রিফ্রেশ</button>
        </div>
        <input type="search" class="field-input sheets-search" id="sheetsSearchInput" placeholder="শিট খুঁজুন…" value="${esc(state.searchQuery)}" />
        <div class="sheets-file-list">${fileListHtml}</div>
      </aside>
      <div class="sheets-main-panel">${detailHtml}</div>
    </div>
  `;
}

function renderGmailPanelHtml(): string {
  const savedPass = readSavedPass();
  const listHtml = state.isLoadingGmail
    ? `<div class="sheets-skeleton-list">
         <div class="sheets-skeleton-item"></div>
         <div class="sheets-skeleton-item"></div>
         <div class="sheets-skeleton-item"></div>
       </div>`
    : state.messages.length === 0
      ? `<div class="sheets-empty">এই তালিকায় কোনো ইমেইল পাওয়া যায়নি।</div>`
      : state.messages
          .map(
            (m) => `
              <button type="button" class="gmail-item ${m.id === state.selectedMessageId ? 'active' : ''}" data-msg-id="${esc(m.id)}">
                <span class="gmail-item-subject">${esc(m.subject)}</span>
                <span class="gmail-item-meta">${esc(m.from)}</span>
                <span class="gmail-item-snippet">${esc(m.snippet)}</span>
              </button>
            `
          )
          .join('');

  const selected = state.messages.find((m) => m.id === state.selectedMessageId) || null;

  const composeHtml = state.gmailComposeOpen
    ? `
      <form class="sheets-inline-form" id="gmailComposeForm">
        <h4>নতুন ইমেইল লিখুন (Gmail)</h4>
        <div class="sheets-form-grid">
          <div>
            <label class="field-label" for="gmTo">প্রাপকের ইমেইল *</label>
            <input class="field-input" id="gmTo" type="email" required placeholder="guest@example.com" value="${esc(state.gmailDraft.to)}" />
          </div>
          <div>
            <label class="field-label" for="gmSubject">বিষয় *</label>
            <input class="field-input" id="gmSubject" type="text" required value="${esc(state.gmailDraft.subject)}" />
          </div>
          <div class="ws-textarea-full">
            <label class="field-label" for="gmBody">বার্তা</label>
            <textarea class="field-textarea" id="gmBody" rows="6">${esc(state.gmailDraft.body)}</textarea>
          </div>
        </div>
        <div class="sheets-form-actions">
          <button type="button" class="btn-outline sheets-sm-btn" id="gmCancelComposeBtn">বাতিল</button>
          <button type="submit" class="btn-primary sheets-sm-btn" ${state.isSubmitting ? 'disabled' : ''}>ইমেইল পাঠান</button>
        </div>
      </form>
    `
    : '';

  const previewHtml = !selected
    ? `<div class="sheets-empty sheets-detail-empty">বাম পাশ থেকে একটি ইমেইল নির্বাচন করুন অথবা "নতুন ইমেইল পাঠান" বাটনে ক্লিক করুন।</div>`
    : `
      <div class="sheets-detail-head">
        <h3 class="sheets-detail-title">${esc(selected.subject)}</h3>
        <button type="button" class="sheets-act-btn danger" id="gmTrashBtn" ${state.isSubmitting ? 'disabled' : ''}>Trash-এ সরান</button>
      </div>
      <div class="gmail-preview-meta">
        <span><strong>প্রেরক:</strong> ${esc(selected.from)}</span>
        ${selected.to ? `<span><strong>প্রাপক:</strong> ${esc(selected.to)}</span>` : ''}
        ${selected.date ? `<span><strong>তারিখ:</strong> ${esc(selected.date)}</span>` : ''}
      </div>
      <div class="gmail-preview-body">${esc(selected.bodyText || 'বার্তার বিবরণ নেই।')}</div>
    `;

  return `
    <div class="sheets-toolbar">
      <button type="button" class="btn-primary sheets-sm-btn" id="gmComposeBtn">✉️ নতুন ইমেইল পাঠান</button>
      ${
        savedPass
          ? `<button type="button" class="btn-outline sheets-sm-btn" id="gmFillPassBtn">RSVP পাস (${esc(savedPass.name)}) দিয়ে পূরণ করুন</button>`
          : ''
      }
      <button type="button" class="btn-outline sheets-sm-btn" id="gmRefreshBtn" ${state.isLoadingGmail ? 'disabled' : ''}>রিফ্রেশ</button>
    </div>

    ${composeHtml}

    <div class="sheets-grid">
      <aside class="sheets-sidebar">
        <div class="sheets-sidebar-head">
          <h4>Gmail বার্তা</h4>
        </div>
        <div class="gmail-filter-row">
          <button type="button" class="sheets-act-btn ${state.gmailFilter === 'wedding' ? 'active' : ''}" style="${state.gmailFilter === 'wedding' ? 'background:var(--maroon);color:#FFF8EC;border-color:var(--maroon);' : ''}" data-gm-filter="wedding">বিবাহ / RSVP</button>
          <button type="button" class="sheets-act-btn ${state.gmailFilter === 'inbox' ? 'active' : ''}" style="${state.gmailFilter === 'inbox' ? 'background:var(--maroon);color:#FFF8EC;border-color:var(--maroon);' : ''}" data-gm-filter="inbox">ইনবক্স</button>
        </div>
        <div class="gmail-list">${listHtml}</div>
      </aside>
      <div class="sheets-main-panel">${previewHtml}</div>
    </div>
  `;
}

function renderCalendarPanelHtml(): string {
  const editingEvent =
    state.calFormMode === 'edit' && state.editingEventId
      ? state.events.find((e) => e.id === state.editingEventId) || null
      : null;

  let defDate = '2027-02-11';
  let defStart = '19:30';
  let defEnd = '21:00';
  if (editingEvent?.start?.dateTime) {
    try {
      const sd = new Date(editingEvent.start.dateTime);
      const localDate = sd.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
      defDate = localDate;
      defStart = sd.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Dhaka',
      });
      if (editingEvent.end?.dateTime) {
        defEnd = new Date(editingEvent.end.dateTime).toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'Asia/Dhaka',
        });
      }
    } catch {
      // keep defaults
    }
  }

  const formHtml =
    state.calFormMode !== 'closed'
      ? `
        <form class="sheets-inline-form" id="calEventForm">
          <h4>${editingEvent ? 'ইভেন্ট সম্পাদনা করুন' : 'নতুন ক্যালেন্ডার ইভেন্ট'}</h4>
          <div class="sheets-form-grid">
            <div class="ws-textarea-full">
              <label class="field-label" for="calSummary">শিরোনাম *</label>
              <input class="field-input" id="calSummary" type="text" required placeholder="যেমন: শুভ বিবাহ অনুষ্ঠান" value="${esc(editingEvent?.summary || '')}" />
            </div>
            <div>
              <label class="field-label" for="calDate">তারিখ *</label>
              <input class="field-input" id="calDate" type="date" required value="${esc(defDate)}" />
            </div>
            <div>
              <label class="field-label" for="calLocation">স্থান</label>
              <input class="field-input" id="calLocation" type="text" placeholder="দিনাজপুর / গাইবান্ধা" value="${esc(editingEvent?.location || '')}" />
            </div>
            <div>
              <label class="field-label" for="calStart">শুরুর সময়</label>
              <input class="field-input" id="calStart" type="time" value="${esc(defStart)}" />
            </div>
            <div>
              <label class="field-label" for="calEnd">শেষের সময়</label>
              <input class="field-input" id="calEnd" type="time" value="${esc(defEnd)}" />
            </div>
            <div class="ws-textarea-full">
              <label class="field-label" for="calDesc">বিবরণ</label>
              <textarea class="field-textarea" id="calDesc" rows="3">${esc(editingEvent?.description || '')}</textarea>
            </div>
          </div>
          <div class="sheets-form-actions">
            <button type="button" class="btn-outline sheets-sm-btn" id="calCancelBtn">বাতিল</button>
            <button type="submit" class="btn-primary sheets-sm-btn" ${state.isSubmitting ? 'disabled' : ''}>
              ${editingEvent ? 'আপডেট করুন' : 'ক্যালেন্ডারে যোগ করুন'}
            </button>
          </div>
        </form>
      `
      : '';

  const calendarOptionsHtml = state.calendars
    .map(
      (c) =>
        `<option value="${esc(c.id)}" ${c.id === state.selectedCalendarId ? 'selected' : ''}>${esc(c.summary)}${c.primary ? ' (প্রধান)' : ''}</option>`
    )
    .join('');

  const listHtml =
    state.isLoadingCalendars || state.isLoadingEvents
      ? `<div class="sheets-skeleton-list">
           <div class="sheets-skeleton-item"></div>
           <div class="sheets-skeleton-item"></div>
           <div class="sheets-skeleton-item"></div>
         </div>`
      : state.events.length === 0
        ? `<div class="sheets-empty">
             ${
               state.calendarFilter === 'wedding'
                 ? 'ফেব্রুয়ারি ২০২৭-এ এখনো কোনো বিবাহের ইভেন্ট যোগ করা হয়নি।'
                 : 'সামনে কোনো ইভেন্ট পাওয়া যায়নি।'
             }<br />
             <span class="sheets-muted">উপরের "৭টি বিবাহের অনুষ্ঠান যোগ করুন" বাটনে ক্লিক করে একসাথে সব অনুষ্ঠান যুক্ত করতে পারেন।</span>
           </div>`
        : `
          <div class="cal-event-list">
            ${state.events
              .map(
                (ev) => `
                  <article class="cal-event-card">
                    <div class="cal-event-info">
                      <div class="cal-event-title">${esc(ev.summary || '(শিরোনাম নেই)')}</div>
                      <div class="cal-event-time">${esc(formatEventTimeRange(ev))}</div>
                      ${ev.location ? `<div class="cal-event-loc">📍 ${esc(ev.location)}</div>` : ''}
                      ${ev.description ? `<div class="cal-event-desc">${esc(ev.description)}</div>` : ''}
                    </div>
                    <div class="cal-event-actions">
                      ${ev.htmlLink ? `<a class="sheets-act-btn" href="${esc(safeUrl(ev.htmlLink))}" target="_blank" rel="noopener noreferrer">খুলুন ↗</a>` : ''}
                      <button type="button" class="sheets-act-btn" data-cal-edit="${esc(ev.id)}">সম্পাদনা</button>
                      <button type="button" class="sheets-act-btn danger" data-cal-del="${esc(ev.id)}">মুছুন</button>
                    </div>
                  </article>
                `
              )
              .join('')}
          </div>
        `;

  return `
    <div class="sheets-main-panel">
      <div class="sheets-detail-head">
        <div>
          <h3 class="sheets-detail-title">Google Calendar সময়সূচি</h3>
          <div class="sheets-tab-row">
            <select class="field-select sheets-tab-select" id="calSelect" aria-label="ক্যালেন্ডার নির্বাচন করুন">
              ${calendarOptionsHtml || '<option value="primary">প্রধান ক্যালেন্ডার</option>'}
            </select>
            <button type="button" class="sheets-act-btn" style="${state.calendarFilter === 'wedding' ? 'background:var(--maroon);color:#FFF8EC;border-color:var(--maroon);' : ''}" data-cal-filter="wedding">ফেব্রু ২০২৭ (বিবাহ)</button>
            <button type="button" class="sheets-act-btn" style="${state.calendarFilter === 'upcoming' ? 'background:var(--maroon);color:#FFF8EC;border-color:var(--maroon);' : ''}" data-cal-filter="upcoming">আসন্ন সব ইভেন্ট</button>
          </div>
        </div>
        <button type="button" class="btn-outline sheets-sm-btn" id="calRefreshBtn" ${state.isLoadingEvents ? 'disabled' : ''}>রিফ্রেশ</button>
      </div>

      <div class="sheets-toolbar" style="margin-top:16px;">
        <button type="button" class="btn-primary sheets-sm-btn" id="calAddAllBtn" ${state.isSubmitting ? 'disabled' : ''}>+ ৭টি বিবাহের অনুষ্ঠান যোগ করুন</button>
        <button type="button" class="btn-outline sheets-sm-btn" id="calAddCustomBtn" ${state.isSubmitting ? 'disabled' : ''}>+ নতুন ইভেন্ট</button>
      </div>

      ${formHtml}
      ${listHtml}
    </div>
  `;
}

function renderAll(): void {
  syncExternalBadges();
  const mount = document.getElementById('sheetsManagerMount');
  if (!mount) return;

  if (state.isCheckingAuth) {
    mount.innerHTML = `
      <div class="sheets-connect-card">
        <div class="sheets-spinner" aria-hidden="true"></div>
        <h3 class="sheets-connect-title">Google অ্যাকাউন্ট যাচাই হচ্ছে…</h3>
        <p class="sheets-connect-desc">অনুগ্রহ করে একটু অপেক্ষা করুন।</p>
      </div>
    `;
    return;
  }

  if (state.needsAuth || !cachedAccessToken) {
    mount.innerHTML = `
      <div class="sheets-connect-card">
        <div class="sheets-connect-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <path d="M3 9h18M3 15h18M9 3v18"/>
          </svg>
        </div>
        <h3 class="sheets-connect-title">Google অ্যাকাউন্ট সংযুক্ত করুন</h3>
        <p class="sheets-connect-desc">
          আপনার Google অ্যাকাউন্ট দিয়ে সাইন ইন করে <strong>Google Sheets</strong>, <strong>Google Drive</strong>, <strong>Gmail</strong> এবং <strong>Google Calendar</strong> এক জায়গা থেকে পরিচালনা করুন।
        </p>
        ${renderNoticeHtml()}
        ${renderGoogleButtonHtml(state.isLoggingIn, state.isLoggingIn ? 'সংযুক্ত হচ্ছে…' : 'Sign in with Google')}
        <p class="sheets-connect-note">আপনার অনুমতি ছাড়া কোনো তথ্য পাঠানো, পরিবর্তন বা মুছে ফেলা হয় না।</p>
      </div>
    `;
    mount.querySelector('#sheetsGoogleSignInBtn')?.addEventListener('click', handleGoogleSignIn);
    mount.querySelector('#sheetsDismissNotice')?.addEventListener('click', () => {
      state.notice = null;
      renderAll();
    });
    return;
  }

  const activePanelHtml =
    state.activeTab === 'sheets'
      ? renderSheetsPanelHtml()
      : state.activeTab === 'gmail'
        ? renderGmailPanelHtml()
        : renderCalendarPanelHtml();

  mount.innerHTML = `
    <div class="sheets-workspace">
      <div class="sheets-account-bar">
        <div class="sheets-user-info">
          ${renderAvatarHtml(state.user)}
          <div>
            <strong>${esc(state.user?.displayName || 'Google ব্যবহারকারী')}</strong>
            <span>${esc(state.user?.email || '')}</span>
          </div>
        </div>
        <div class="sheets-account-actions">
          ${
            state.activeTab === 'sheets'
              ? `<button type="button" class="btn-primary sheets-sm-btn" id="sheetsCreateBtn" ${state.isSubmitting ? 'disabled' : ''}>+ নতুন RSVP শিট তৈরি</button>`
              : ''
          }
          <button type="button" class="btn-outline sheets-sm-btn" id="sheetsSignOutBtn">সাইন আউট</button>
        </div>
      </div>

      <div class="ws-subtabs" role="tablist" aria-label="Google সেবা নির্বাচন">
        <button type="button" class="ws-subtab ${state.activeTab === 'sheets' ? 'active' : ''}" role="tab" aria-selected="${state.activeTab === 'sheets'}" data-ws-tab="sheets">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>
          <span>Google Sheets (RSVP)</span>
        </button>
        <button type="button" class="ws-subtab ${state.activeTab === 'gmail' ? 'active' : ''}" role="tab" aria-selected="${state.activeTab === 'gmail'}" data-ws-tab="gmail">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>
          <span>Gmail (ইমেইল)</span>
        </button>
        <button type="button" class="ws-subtab ${state.activeTab === 'calendar' ? 'active' : ''}" role="tab" aria-selected="${state.activeTab === 'calendar'}" data-ws-tab="calendar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>
          <span>Google Calendar (সময়সূচি)</span>
        </button>
      </div>

      ${renderNoticeHtml()}
      ${activePanelHtml}
    </div>
  `;

  // Shared bindings
  mount.querySelector('#sheetsDismissNotice')?.addEventListener('click', () => {
    state.notice = null;
    renderAll();
  });
  mount.querySelector('#sheetsCreateBtn')?.addEventListener('click', createNewRsvpSpreadsheet);
  mount.querySelector('#sheetsSignOutBtn')?.addEventListener('click', handleSignOut);

  mount.querySelectorAll<HTMLButtonElement>('[data-ws-tab]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = btn.dataset.wsTab as WorkspaceTab;
      state.activeTab = next;
      state.notice = null;
      renderAll();
      if (next === 'gmail' && !state.gmailLoaded) {
        await loadGmailMessages();
      } else if (next === 'calendar' && !state.calendarLoaded) {
        await loadCalendars();
      }
    });
  });

  // Sheets bindings
  if (state.activeTab === 'sheets') {
    mount.querySelector('#sheetsRefreshListBtn')?.addEventListener('click', loadSpreadsheets);
    const searchInput = mount.querySelector<HTMLInputElement>('#sheetsSearchInput');
    searchInput?.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      const caret = searchInput.selectionStart ?? state.searchQuery.length;
      renderAll();
      const refocused = mount.querySelector<HTMLInputElement>('#sheetsSearchInput');
      if (refocused) {
        refocused.focus();
        refocused.setSelectionRange(caret, caret);
      }
    });
    mount.querySelectorAll<HTMLButtonElement>('[data-file-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.fileId) selectSpreadsheet(btn.dataset.fileId);
      });
    });
    const tabSelect = mount.querySelector<HTMLSelectElement>('#sheetsTabSelect');
    tabSelect?.addEventListener('change', async () => {
      if (!state.detail) return;
      state.selectedSheetTab = tabSelect.value;
      state.isLoadingDetail = true;
      state.sheetFormMode = 'closed';
      state.editingRowIndex = null;
      renderAll();
      try {
        await fetchTabValues(state.detail.spreadsheetId, state.selectedSheetTab);
      } catch (err) {
        if (!isUnauthorizedError(err)) {
          state.notice = {
            kind: 'err',
            text: `ট্যাব ডেটা লোড করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`,
          };
        }
      } finally {
        state.isLoadingDetail = false;
        renderAll();
      }
    });
    mount.querySelector('#sheetsRefreshDetailBtn')?.addEventListener('click', () => {
      if (state.detail) selectSpreadsheet(state.detail.spreadsheetId);
    });
    mount.querySelector('#sheetsAddRowBtn')?.addEventListener('click', () => {
      state.sheetFormMode = 'add';
      state.editingRowIndex = null;
      renderAll();
    });
    mount.querySelector('#sheetsSavePassBtn')?.addEventListener('click', async () => {
      const pass = readSavedPass();
      if (pass) await appendGuestRow(recordToRowValues(pass), pass.name);
    });
    mount.querySelector('#sheetsFormCancel')?.addEventListener('click', () => {
      state.sheetFormMode = 'closed';
      state.editingRowIndex = null;
      renderAll();
    });
    mount.querySelectorAll<HTMLButtonElement>('[data-edit-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sheetFormMode = 'edit';
        state.editingRowIndex = Number(btn.dataset.editRow);
        renderAll();
      });
    });
    mount.querySelectorAll<HTMLButtonElement>('[data-del-row]').forEach((btn) => {
      btn.addEventListener('click', () => deleteGuestRow(Number(btn.dataset.delRow)));
    });
    mount.querySelector('#sheetsRowForm')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const formData = new FormData(ev.currentTarget as HTMLFormElement);
      const count = Math.max(getHeaderRow().length, DEFAULT_HEADERS.length);
      const values = Array.from({ length: count }, (_, i) =>
        String(formData.get(`col_${i}`) ?? '').trim()
      );
      const guestLabel = values[1] || values[0] || 'নতুন অতিথি';
      if (state.sheetFormMode === 'edit' && state.editingRowIndex !== null) {
        await updateGuestRow(state.editingRowIndex, values);
      } else {
        await appendGuestRow(values, guestLabel);
      }
    });
  }

  // Gmail bindings
  if (state.activeTab === 'gmail') {
    mount.querySelector('#gmComposeBtn')?.addEventListener('click', () => {
      state.gmailComposeOpen = !state.gmailComposeOpen;
      renderAll();
    });
    mount.querySelector('#gmFillPassBtn')?.addEventListener('click', () => {
      const pass = readSavedPass();
      if (!pass) return;
      state.gmailDraft = {
        to: HOST_EMAIL,
        subject: `শুভ বিবাহ RSVP — ${pass.name}`,
        body: recordToEmailBody(pass),
      };
      state.gmailComposeOpen = true;
      renderAll();
    });
    mount.querySelector('#gmCancelComposeBtn')?.addEventListener('click', () => {
      state.gmailComposeOpen = false;
      renderAll();
    });
    mount.querySelector('#gmRefreshBtn')?.addEventListener('click', loadGmailMessages);
    mount.querySelectorAll<HTMLButtonElement>('[data-gm-filter]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        state.gmailFilter = btn.dataset.gmFilter === 'inbox' ? 'inbox' : 'wedding';
        await loadGmailMessages();
      });
    });
    mount.querySelectorAll<HTMLButtonElement>('[data-msg-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedMessageId = btn.dataset.msgId || null;
        renderAll();
      });
    });
    mount.querySelector('#gmTrashBtn')?.addEventListener('click', () => {
      const msg = state.messages.find((m) => m.id === state.selectedMessageId);
      if (msg) trashGmailMessage(msg);
    });
    mount.querySelector('#gmailComposeForm')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const to = (mount.querySelector('#gmTo') as HTMLInputElement | null)?.value || '';
      const subject = (mount.querySelector('#gmSubject') as HTMLInputElement | null)?.value || '';
      const body = (mount.querySelector('#gmBody') as HTMLTextAreaElement | null)?.value || '';
      state.gmailDraft = { to, subject, body };
      await sendGmailMessage(to, subject, body);
    });
  }

  // Calendar bindings
  if (state.activeTab === 'calendar') {
    const calSelect = mount.querySelector<HTMLSelectElement>('#calSelect');
    calSelect?.addEventListener('change', async () => {
      state.selectedCalendarId = calSelect.value;
      await loadCalendarEvents();
    });
    mount.querySelectorAll<HTMLButtonElement>('[data-cal-filter]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        state.calendarFilter = btn.dataset.calFilter === 'upcoming' ? 'upcoming' : 'wedding';
        await loadCalendarEvents();
      });
    });
    mount.querySelector('#calRefreshBtn')?.addEventListener('click', loadCalendarEvents);
    mount.querySelector('#calAddAllBtn')?.addEventListener('click', addAllWeddingEventsToCalendar);
    mount.querySelector('#calAddCustomBtn')?.addEventListener('click', () => {
      state.calFormMode = 'add';
      state.editingEventId = null;
      renderAll();
    });
    mount.querySelector('#calCancelBtn')?.addEventListener('click', () => {
      state.calFormMode = 'closed';
      state.editingEventId = null;
      renderAll();
    });
    mount.querySelectorAll<HTMLButtonElement>('[data-cal-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.calFormMode = 'edit';
        state.editingEventId = btn.dataset.calEdit || null;
        renderAll();
      });
    });
    mount.querySelectorAll<HTMLButtonElement>('[data-cal-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = state.events.find((item) => item.id === btn.dataset.calDel);
        if (ev) deleteCalendarEvent(ev);
      });
    });
    mount.querySelector('#calEventForm')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      await saveCalendarEvent({
        summary: (mount.querySelector('#calSummary') as HTMLInputElement | null)?.value || '',
        date: (mount.querySelector('#calDate') as HTMLInputElement | null)?.value || '',
        startTime: (mount.querySelector('#calStart') as HTMLInputElement | null)?.value || '19:00',
        endTime: (mount.querySelector('#calEnd') as HTMLInputElement | null)?.value || '21:00',
        location: (mount.querySelector('#calLocation') as HTMLInputElement | null)?.value || '',
        description: (mount.querySelector('#calDesc') as HTMLTextAreaElement | null)?.value || '',
      });
    });
  }
}

// ============================================================================
// INIT AUTH LISTENER
// ============================================================================
function init(): void {
  renderAll();
  onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        state.user = user;
        state.needsAuth = false;
        state.isCheckingAuth = false;
        renderAll();
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        state.user = null;
        state.needsAuth = true;
        state.isCheckingAuth = false;
        renderAll();
      }
    } else {
      cachedAccessToken = null;
      state.user = null;
      state.needsAuth = true;
      state.isCheckingAuth = false;
      renderAll();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
