/** @typedef {string & {readonly __brand: 'ApplicationId'}} ApplicationId */
/** @typedef {number & {readonly __brand: 'ApplicationVersion'}} ApplicationVersion */
/** @typedef {string & {readonly __brand: 'IdempotencyKey'}} IdempotencyKey */

/** @param {unknown} value @returns {value is ApplicationId} */
export function isApplicationId(value) {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  );
}

/** @param {unknown} value @returns {value is ApplicationVersion} */
export function isApplicationVersion(value) {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= 4294967294
  );
}

/** @param {unknown} value @returns {value is IdempotencyKey} */
export function isIdempotencyKey(value) {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  );
}

/** @param {string} value */
export function hasAsciiControl(value) {
  return [...value].some((char) => {
    const code = char.charCodeAt(0);
    return code < 32 || code === 127;
  });
}
