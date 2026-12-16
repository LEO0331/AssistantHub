import { HIRE_STATUSES, getNextStatus } from './demoData';

function toShortlistEntry(assistant) {
  return {
    id: assistant.id,
    name: assistant.name,
    role: assistant.role,
    email: assistant.email,
    phone: assistant.phone,
    country: assistant.country,
    hourlyRateUsd: assistant.hourlyRateUsd,
    hireStatus: HIRE_STATUSES[0],
  };
}
export function addShortlist(previous, assistant) {
  return previous.some(stored => stored.id === assistant.id)
    ? previous : [...previous, toShortlistEntry(assistant)];
}
export function advanceShortlist(previous, id, assistants) {
  if (previous.some(talent => talent.id === id)) {
    return previous.map(talent => talent.id === id
      ? { ...talent, hireStatus: getNextStatus(talent.hireStatus || HIRE_STATUSES[0]) }
      : talent);
  }
  const assistant = assistants.find(candidate => candidate.id === id);
  return assistant
    ? [...previous, { ...toShortlistEntry(assistant), hireStatus: getNextStatus(HIRE_STATUSES[0]) }]
    : previous;
}
export function getShortlistStatus(shortlist, id) {
  return shortlist.find(talent => talent.id === id)?.hireStatus || HIRE_STATUSES[0];
}
