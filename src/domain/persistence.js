import { HIRE_STATUSES, MAX_IMPORT_SHORTLIST, validateImportedDemoData } from './demoData';

// v1 preserves the existing raw JSON format for backward compatibility.
// Accept versioned envelopes on read; reject future versions rather than interpreting them.
const codec = validate => Object.freeze({
  version: 1,
  decode(raw) {
    const value = raw && typeof raw === 'object' && !Array.isArray(raw) &&
      Object.prototype.hasOwnProperty.call(raw, 'storageVersion')
      ? (raw.storageVersion === 1 ? raw.value : undefined) : raw;
    return validate(value);
  },
  encode(value) { return validate(value); }
});
export const shortlistCodec = codec(value => {
  if (!Array.isArray(value) || value.length > MAX_IMPORT_SHORTLIST ||
      value.some(item => !item || ['id', 'name', 'role', 'email'].some(field => typeof item[field] !== 'string' || !item[field].trim()) ||
        !HIRE_STATUSES.includes(item.hireStatus ?? 'New')) ||
      new Set(value.map(item => item.id)).size !== value.length) {
    throw new Error('Invalid stored shortlist');
  }
  const parsed = validateImportedDemoData({ shortlist: value });
  if (!parsed.ok) throw new Error('Invalid stored shortlist');
  if (new Set(parsed.value.shortlist.map(item => item.id)).size !== parsed.value.shortlist.length) {
    throw new Error('Duplicate normalized shortlist IDs');
  }
  return parsed.value.shortlist;
});
export const seedCodec = codec(value => {
  if (!Number.isSafeInteger(value)) throw new Error('Invalid stored seed');
  return value;
});
export const sourceCodec = codec(value => {
  if (!['local', 'mock-api', 'api'].includes(value)) throw new Error('Invalid stored source');
  return value;
});
