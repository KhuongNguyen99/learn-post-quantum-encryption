import { FFTCore, reverseBits } from '../curves/abstract/fft.js';
import { shake128, shake256 } from '../hashes/sha3.js';
import { cleanBytes, getMask } from './utils.js';
export const genCrystals = (opts)=>{
    const { newPoly, N, Q, F, ROOT_OF_UNITY, brvBits, isKyber } = opts;
    const mod = (a, modulo = Q)=>{
        const result = a % modulo | 0;
        return (result >= 0 ? result | 0 : modulo + result | 0) | 0;
    };
    const smod = (a, modulo = Q)=>{
        const r = mod(a, modulo) | 0;
        return (r > modulo >> 1 ? r - modulo | 0 : r) | 0;
    };
    function getZettas() {
        const out = newPoly(N);
        for(let i = 0; i < N; i++){
            const b = reverseBits(i, brvBits);
            const p = BigInt(ROOT_OF_UNITY) ** BigInt(b) % BigInt(Q);
            out[i] = Number(p) | 0;
        }
        return out;
    }
    const nttZetas = getZettas();
    const inv = (_a)=>{
        throw new Error('not implemented');
    };
    const field = isKyber ? {
        add: (a, b)=>{
            const r = a + b | 0;
            return r >= Q ? r - Q | 0 : r;
        },
        sub: (a, b)=>{
            const r = a - b | 0;
            return r < 0 ? r + Q | 0 : r;
        },
        mul: (a, b)=>mod((a | 0) * (b | 0)) | 0,
        inv
    } : {
        add: (a, b)=>mod((a | 0) + (b | 0)) | 0,
        sub: (a, b)=>mod((a | 0) - (b | 0)) | 0,
        mul: (a, b)=>mod((a | 0) * (b | 0)) | 0,
        inv
    };
    const nttOpts = {
        N,
        roots: nttZetas,
        invertButterflies: true,
        skipStages: isKyber ? 1 : 0,
        brp: false
    };
    const dif = FFTCore(field, {
        dit: false,
        ...nttOpts
    });
    const dit = FFTCore(field, {
        dit: true,
        ...nttOpts
    });
    const NTT = {
        encode: (r)=>{
            return dif(r);
        },
        decode: (r)=>{
            dit(r);
            for(let i = 0; i < r.length; i++)r[i] = mod(F * r[i]);
            return r;
        }
    };
    const bitsCoder = (d, c)=>{
        for(let i = 0, bufLen = 0; i < N; i++){
            bufLen += d;
            if (bufLen > 32) getMask(bufLen);
            bufLen %= 8;
        }
        const mask = getMask(d);
        const bytesLen = d * (N / 8);
        return {
            bytesLen,
            encode: (poly_)=>{
                const poly = poly_;
                const r = new Uint8Array(bytesLen);
                for(let i = 0, buf = 0, bufLen = 0, pos = 0; i < poly.length; i++){
                    buf |= (c.encode(poly[i]) & mask) << bufLen;
                    bufLen += d;
                    for(; bufLen >= 8; bufLen -= 8, buf >>= 8)r[pos++] = buf & 0xff;
                }
                return r;
            },
            decode: (bytes)=>{
                const r = newPoly(N);
                for(let i = 0, buf = 0, bufLen = 0, pos = 0; i < bytes.length; i++){
                    buf |= bytes[i] << bufLen;
                    bufLen += 8;
                    for(; bufLen >= d; bufLen -= d, buf >>= d)r[pos++] = c.decode(buf & mask);
                }
                return r;
            }
        };
    };
    return {
        mod,
        smod,
        nttZetas: nttZetas,
        NTT: {
            encode: (r)=>NTT.encode(r),
            decode: (r)=>NTT.decode(r)
        },
        bitsCoder: bitsCoder
    };
};
const createXofShake = (shake)=>(seed, blockLen)=>{
        if (!blockLen) blockLen = shake.blockLen;
        const _seed = new Uint8Array(seed.length + 2);
        _seed.set(seed);
        const seedLen = seed.length;
        const buf = new Uint8Array(blockLen);
        let h = shake.create({});
        let calls = 0;
        let xofs = 0;
        return {
            stats: ()=>({
                    calls,
                    xofs
                }),
            get: (x, y)=>{
                _seed[seedLen + 0] = x;
                _seed[seedLen + 1] = y;
                h.destroy();
                h = shake.create({}).update(_seed);
                calls++;
                return ()=>{
                    xofs++;
                    return h.xofInto(buf);
                };
            },
            clean: ()=>{
                h.destroy();
                cleanBytes(buf, _seed);
            }
        };
    };
export const XOF128 = createXofShake(shake128);
export const XOF256 = createXofShake(shake256);
