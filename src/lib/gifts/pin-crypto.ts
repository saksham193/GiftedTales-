const algorithm = "pbkdf2-sha256";
const iterations = 210_000;
const saltBytes = 16;
const keyBits = 256;

function bytesToBase64Url(bytes: Uint8Array) {
  const binary = String.fromCharCode(...bytes);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string) {
  const padded = input.replaceAll("-", "+").replaceAll("_", "/").padEnd(
    Math.ceil(input.length / 4) * 4,
    "=",
  );
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function toArrayBuffer(bytes: Uint8Array) {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

async function derivePinHash(pin: string, salt: Uint8Array, count: number) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(new TextEncoder().encode(pin)),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: toArrayBuffer(salt),
      iterations: count,
    },
    keyMaterial,
    keyBits,
  );

  return new Uint8Array(bits);
}

function constantTimeEqual(first: Uint8Array, second: Uint8Array) {
  if (first.length !== second.length) {
    return false;
  }

  let diff = 0;

  for (let index = 0; index < first.length; index += 1) {
    diff |= first[index] ^ second[index];
  }

  return diff === 0;
}

export async function hashPin(pin: string) {
  const salt = crypto.getRandomValues(new Uint8Array(saltBytes));
  const hash = await derivePinHash(pin, salt, iterations);

  return `${algorithm}:${iterations}:${bytesToBase64Url(salt)}:${bytesToBase64Url(hash)}`;
}

export async function verifyPin(pin: string, storedHash: string | null) {
  if (!storedHash || !/^\d{4}$/.test(pin)) {
    return false;
  }

  const [version, iterationText, saltText, hashText] = storedHash.split(":");
  const parsedIterations = Number(iterationText);

  if (
    version !== algorithm ||
    !Number.isInteger(parsedIterations) ||
    parsedIterations < 100_000 ||
    !saltText ||
    !hashText
  ) {
    return false;
  }

  try {
    const expected = base64UrlToBytes(hashText);
    const actual = await derivePinHash(pin, base64UrlToBytes(saltText), parsedIterations);
    return constantTimeEqual(actual, expected);
  } catch {
    return false;
  }
}
