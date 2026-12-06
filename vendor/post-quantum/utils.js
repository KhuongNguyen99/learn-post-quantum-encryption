import { abytes, abytes as abytes_, ahash as ahash_, anumber, bytesToHex, concatBytes, isBytes, isLE, randomBytes as randb } from '../hashes/utils.js';
const abytesDoc = abytes;
export { abytesDoc as abytes };
const concatBytesDoc = concatBytes;
export { concatBytesDoc as concatBytes };
export const randomBytes = randb;
export function aarray(item, title, inner = ()=>{}) {
    if (!Array.isArray(item)) throw new TypeError(`"${title}" expected array, got type=${typeof item}`);
    for(let i = 0; i < item.length; i++)inner(item[i], `${title}[${i}]`);
    return item;
}
export function aobject(value, title = 'object') {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(title === 'object' ? 'expected valid options object' : `"${title}" expected object, got type=${typeof value}`);
    return value;
}
export function equalBytes(a, b) {
    a = abytes(a);
    b = abytes(b);
    if (a.length !== b.length) return false;
    let diff = 0;
    for(let i = 0; i < a.length; i++)diff |= a[i] ^ b[i];
    return diff === 0;
}
export function copyBytes(bytes) {
    return new Uint8Array(abytes(bytes));
}
export function byteSwap64(arr) {
    const bytes = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
    for(let i = 0; i < bytes.length; i += 8){
        const a0 = bytes[i + 0];
        const a1 = bytes[i + 1];
        const a2 = bytes[i + 2];
        const a3 = bytes[i + 3];
        bytes[i + 0] = bytes[i + 7];
        bytes[i + 1] = bytes[i + 6];
        bytes[i + 2] = bytes[i + 5];
        bytes[i + 3] = bytes[i + 4];
        bytes[i + 4] = a3;
        bytes[i + 5] = a2;
        bytes[i + 6] = a1;
        bytes[i + 7] = a0;
    }
    return arr;
}
export const baswap64If = isLE ? (arr)=>arr : byteSwap64;
export function validateOpts(opts) {
    if (isBytes(opts)) throw new TypeError('"opts" expected object, got Uint8Array');
    aobject(opts, 'opts');
    const proto = Object.getPrototypeOf(opts);
    if (proto !== null && proto !== Object.prototype) throw new TypeError('"opts" expected a plain object');
}
export const VER_OPT_KEYS = Object.freeze([
    'context'
]);
export const SIG_OPT_KEYS = Object.freeze([
    'context',
    'extraEntropy'
]);
export function checkOptKeys(opts, allowed) {
    validateOpts(opts);
    const normalized = Object.assign(Object.create(null), opts);
    for (const [k, v] of Object.entries(normalized)){
        if (v === undefined) continue;
        if (!allowed.includes(k)) throw new TypeError('unexpected option "' + String(k) + '"; expected one of: ' + allowed.join(', '));
    }
    return Object.freeze(normalized);
}
export function validateVerOpts(opts, allowed = VER_OPT_KEYS) {
    const normalized = checkOptKeys(opts, allowed);
    if (normalized.context !== undefined) abytes(normalized.context, undefined, 'opts.context');
    return normalized;
}
export function validateSigOpts(opts, allowed = SIG_OPT_KEYS) {
    const normalized = checkOptKeys(opts, allowed);
    if (normalized.context !== undefined) abytes(normalized.context, undefined, 'opts.context');
    if (normalized.extraEntropy !== false && normalized.extraEntropy !== undefined) abytes(normalized.extraEntropy, undefined, 'opts.extraEntropy');
    return normalized;
}
export function splitCoder(label, ...lengths) {
    const getLength = (c)=>typeof c === 'number' ? c : c.bytesLen;
    const bytesLen = lengths.reduce((sum, a)=>sum + getLength(a), 0);
    return {
        bytesLen,
        encode: (bufs)=>{
            const res = new Uint8Array(bytesLen);
            for(let i = 0, pos = 0; i < lengths.length; i++){
                const c = lengths[i];
                const l = getLength(c);
                const b = typeof c === 'number' ? bufs[i] : c.encode(bufs[i]);
                abytes_(b, l, label);
                res.set(b, pos);
                if (typeof c !== 'number') b.fill(0);
                pos += l;
            }
            return res;
        },
        decode: (buf)=>{
            abytes_(buf, bytesLen, label);
            const res = [];
            for (const c of lengths){
                const l = getLength(c);
                const b = buf.subarray(0, l);
                res.push(typeof c === 'number' ? b : c.decode(b));
                buf = buf.subarray(l);
            }
            return res;
        }
    };
}
export function vecCoder(c, vecLen) {
    const coder = c;
    const bytesLen = vecLen * coder.bytesLen;
    return {
        bytesLen,
        encode: (u)=>{
            const uArr = aarray(u, 'u');
            if (uArr.length !== vecLen) throw new RangeError(`vecCoder.encode: wrong length=${uArr.length}. Expected: ${vecLen}`);
            const res = new Uint8Array(bytesLen);
            for(let i = 0, pos = 0; i < uArr.length; i++){
                const b = coder.encode(uArr[i]);
                res.set(b, pos);
                b.fill(0);
                pos += b.length;
            }
            return res;
        },
        decode: (a)=>{
            abytes_(a, bytesLen);
            const r = [];
            for(let i = 0; i < a.length; i += coder.bytesLen)r.push(coder.decode(a.subarray(i, i + coder.bytesLen)));
            return r;
        }
    };
}
export function cleanBytes(...list) {
    for (const t of list){
        if (Array.isArray(t)) for (const b of t)b.fill(0);
        else t.fill(0);
    }
}
export function getMask(bits) {
    anumber(bits, 'bits');
    if (bits > 32) throw new RangeError('"bits" expected <= 32, got ' + bits);
    return bits === 32 ? 0xffffffff : ~(-1 << bits) >>> 0;
}
export const EMPTY = Uint8Array.of();
export function getMessage(msg, ctx = EMPTY) {
    abytes_(msg, undefined, 'msg');
    abytes_(ctx, undefined, 'ctx');
    if (ctx.length > 255) throw new RangeError('context should be 255 bytes or less');
    return concatBytes(new Uint8Array([
        0,
        ctx.length
    ]), ctx, msg);
}
const oidNistP = Uint8Array.from([
    6,
    9,
    0x60,
    0x86,
    0x48,
    1,
    0x65,
    3,
    4,
    2
]);
const XOF_OID_OUTPUT_LEN = (()=>({
        '060960864801650304020b': 32,
        '060960864801650304020c': 64
    }))();
export function checkHash(hash, requiredStrength = 0) {
    if (typeof hash !== 'function' || typeof hash.create !== 'function') throw new TypeError('"hash" expected hash function, got type=' + typeof hash);
    ahash_(hash);
    anumber(requiredStrength, 'requiredStrength');
    const oid = hash.oid;
    abytes_(oid, undefined, 'hash.oid');
    if (!equalBytes(oid.subarray(0, 10), oidNistP)) throw new Error('"hash.oid" is invalid: expected NIST hash');
    const xofLen = XOF_OID_OUTPUT_LEN[bytesToHex(oid)];
    if (xofLen !== undefined && hash.outputLen !== xofLen) {
        throw new Error('Pre-hash XOF output length must be ' + xofLen + ' bytes for this OID, got: ' + hash.outputLen);
    }
    const collisionResistance = hash.outputLen * 8 / 2;
    if (requiredStrength > collisionResistance) {
        throw new Error('Pre-hash security strength too low: ' + collisionResistance + ', required: ' + requiredStrength);
    }
}
export function getMessagePrehash(hash, msg, ctx = EMPTY) {
    checkHash(hash);
    abytes_(msg, undefined, 'msg');
    abytes_(ctx, undefined, 'ctx');
    if (ctx.length > 255) throw new RangeError('context should be 255 bytes or less');
    const hashed = hash(msg);
    return concatBytes(new Uint8Array([
        1,
        ctx.length
    ]), ctx, hash.oid, hashed);
}
export function astring(value, title = '') {
    if (typeof value !== 'string') {
        const prefix = title && `"${title}" `;
        throw new TypeError(prefix + 'expected string, got type=' + typeof value);
    }
    return value;
}
