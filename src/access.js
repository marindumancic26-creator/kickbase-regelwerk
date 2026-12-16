// A random 100-bit secret is also the input for a separate, opaque login ID.
// The ID is not a mailbox and cannot be used as the password.
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function newAccessCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(bytes, (b) => alphabet[b & 31])
    .join("")
    .match(/.{4}/g)
    .join("-");
}

export async function credentials(value) {
  const password = value
    .replace(/[\s\u2010-\u2015-]/g, "")
    .toUpperCase()
    .replaceAll("O", "0")
    .replace(/[IL]/g, "1");
  if (
    password.length !== 20 ||
    [...password].some((c) => !alphabet.includes(c))
  )
    throw Error("Bitte den vollständigen Zugangscode aus der E-Mail eingeben.");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode("liga-code-v1/" + password),
  );
  const id = Array.from(new Uint8Array(digest).slice(0, 20), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return { email: "rat-" + id + "@login.invalid", password };
}
