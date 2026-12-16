import { BASE_SEED } from '../data/assistantFactory';
import { RATE_FILTERS } from '../state/uiReducer';
import contract from '../../shared/hiring-workflow.json';

export const HIRE_STATUSES = Object.freeze([...contract.offlineProgression]);
export const DEFAULT_IMPORT_MAX_BYTES = 1024 * 1024 * 2;
export const MAX_IMPORT_SHORTLIST = 5000;
export const MAX_IMPORT_INQUIRIES = 1000;

export const isRateMatch = (rate, filter) => {
  if (filter === RATE_FILTERS.UNDER_40) {
    return rate < 40;
  }
  if (filter === RATE_FILTERS.BETWEEN_40_60) {
    return rate >= 40 && rate <= 60;
  }
  if (filter === RATE_FILTERS.OVER_60) {
    return rate > 60;
  }
  return true;
};

export const getNextStatus = (currentStatus) => {
  const index = HIRE_STATUSES.indexOf(currentStatus);
  if (index < 0) {
    return HIRE_STATUSES[0];
  }
  if (index === HIRE_STATUSES.length - 1) {
    return currentStatus;
  }
  return HIRE_STATUSES[index + 1];
};

export const readJsonFile = (file) => {
  if (typeof file.text === 'function') {
    return file.text();
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

const normalizeText = (value, max = 300) => String(value || '').trim().slice(0, max);

const asSafeNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const validateDemoImportFile = (file, maxBytes = DEFAULT_IMPORT_MAX_BYTES) => {
  if (!file) {
    return { ok: false, error: 'No file selected.' };
  }

  const isJsonFile = file.type === 'application/json' || file.name?.toLowerCase().endsWith('.json');
  if (!isJsonFile) {
    return { ok: false, error: 'Please import a JSON file.' };
  }

  if (file.size > maxBytes) {
    return { ok: false, error: `File exceeds ${(maxBytes / (1024 * 1024)).toFixed(1)}MB limit.` };
  }

  return { ok: true };
};

export const validateImportedDemoData = (parsed) => {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Top-level JSON must be an object.' };
  }

  if (parsed.shortlist !== undefined && !Array.isArray(parsed.shortlist)) {
    return { ok: false, error: 'shortlist must be an array.' };
  }
  if (parsed.inquiries !== undefined && !Array.isArray(parsed.inquiries)) {
    return { ok: false, error: 'inquiries must be an array.' };
  }
  // Reject before mapping to avoid unbounded allocations/rendering and storage.
  if ((parsed.shortlist?.length || 0) > MAX_IMPORT_SHORTLIST) {
    return { ok: false, error: 'shortlist exceeds ' + MAX_IMPORT_SHORTLIST + ' entries.' };
  }
  if ((parsed.inquiries?.length || 0) > MAX_IMPORT_INQUIRIES) {
    return { ok: false, error: 'inquiries exceeds ' + MAX_IMPORT_INQUIRIES + ' entries.' };
  }

  const shortlist = (parsed.shortlist || []).map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`shortlist[${index}] must be an object.`);
    }

    const id = normalizeText(item.id, 80);
    const name = normalizeText(item.name, 80);
    const role = normalizeText(item.role, 80);
    const email = normalizeText(item.email, 120);

    if (!id || !name || !role || !email) {
      throw new Error(`shortlist[${index}] is missing required fields.`);
    }

    const hireStatus = HIRE_STATUSES.includes(item.hireStatus) ? item.hireStatus : HIRE_STATUSES[0];

    return {
      id,
      name,
      role,
      email,
      phone: normalizeText(item.phone, 40),
      country: normalizeText(item.country, 64),
      hourlyRateUsd: Math.max(0, Math.round(asSafeNumber(item.hourlyRateUsd, 0))),
      hireStatus,
    };
  });

  const inquiries = (parsed.inquiries || []).map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`inquiries[${index}] must be an object.`);
    }
    return {
      name: normalizeText(item.name, 80),
      email: normalizeText(item.email, 120),
      phone: normalizeText(item.phone, 40),
      message: normalizeText(item.message, 600),
    };
  });

  const nextSeed = Number(parsed.seed);
  const seed = Number.isSafeInteger(nextSeed) ? nextSeed : BASE_SEED;

  return {
    ok: true,
    value: {
      seed,
      shortlist,
      inquiries,
    },
  };
};
