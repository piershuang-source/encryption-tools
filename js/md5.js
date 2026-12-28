/*
 * Pure-JS MD5 implementation (RFC 1321). No external dependencies.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Md5Crypto = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SHIFTS = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
  ];

  var K = new Uint32Array(64);
  for (var i = 0; i < 64; i++) {
    K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  }

  function leftRotate(x, c) {
    return ((x << c) | (x >>> (32 - c))) >>> 0;
  }

  function toHexLE(word) {
    var s = '';
    for (var i = 0; i < 4; i++) {
      var b = (word >>> (i * 8)) & 0xff;
      s += (b < 16 ? '0' : '') + b.toString(16);
    }
    return s;
  }

  function md5(inputBytes) {
    var bytes = inputBytes instanceof Uint8Array
      ? inputBytes
      : new Uint8Array(inputBytes);

    // padded length: message + 0x80 + zero pad to 56 mod 64 + 8-byte length
    var paddedLen = (((bytes.length + 8) >> 6) + 1) << 6;
    var msg = new Uint8Array(paddedLen);
    msg.set(bytes);
    msg[bytes.length] = 0x80;

    // append bit-length as 64-bit little endian
    var lenBits = bytes.length * 8;
    var lo = lenBits >>> 0;
    var hi = Math.floor(lenBits / 4294967296) >>> 0;
    msg[paddedLen - 8] = lo & 0xff;
    msg[paddedLen - 7] = (lo >>> 8) & 0xff;
    msg[paddedLen - 6] = (lo >>> 16) & 0xff;
    msg[paddedLen - 5] = (lo >>> 24) & 0xff;
    msg[paddedLen - 4] = hi & 0xff;
    msg[paddedLen - 3] = (hi >>> 8) & 0xff;
    msg[paddedLen - 2] = (hi >>> 16) & 0xff;
    msg[paddedLen - 1] = (hi >>> 24) & 0xff;

    var a0 = 0x67452301;
    var b0 = 0xefcdab89;
    var c0 = 0x98badcfe;
    var d0 = 0x10325476;

    var M = new Uint32Array(16);

    for (var chunk = 0; chunk < paddedLen; chunk += 64) {
      for (var j = 0; j < 16; j++) {
        var o = chunk + j * 4;
        M[j] = (msg[o] | (msg[o + 1] << 8) | (msg[o + 2] << 16) | (msg[o + 3] << 24)) >>> 0;
      }

      var A = a0, B = b0, C = c0, D = d0;

      for (var r = 0; r < 64; r++) {
        var F, g;
        if (r < 16) {
          F = (B & C) | ((~B) & D);
          g = r;
        } else if (r < 32) {
          F = (D & B) | ((~D) & C);
          g = (5 * r + 1) % 16;
        } else if (r < 48) {
          F = B ^ C ^ D;
          g = (3 * r + 5) % 16;
        } else {
          F = C ^ (B | (~D));
          g = (7 * r) % 16;
        }
        F = (F + A + K[r] + M[g]) >>> 0;
        A = D;
        D = C;
        C = B;
        B = (B + leftRotate(F, SHIFTS[r])) >>> 0;
      }

      a0 = (a0 + A) >>> 0;
      b0 = (b0 + B) >>> 0;
      c0 = (c0 + C) >>> 0;
      d0 = (d0 + D) >>> 0;
    }

    return toHexLE(a0) + toHexLE(b0) + toHexLE(c0) + toHexLE(d0);
  }

  return { md5: md5 };
});
