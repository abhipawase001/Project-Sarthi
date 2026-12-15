/** Validate Twilio's signature on URL-encoded webhook requests. */
export async function verifyTwilioSignature(request: Request, authToken: string): Promise<boolean> {
  const signature = request.headers.get("x-twilio-signature");
  const contentType = request.headers.get("content-type") ?? "";
  if (!signature || !contentType.includes("application/x-www-form-urlencoded")) return false;

  const parameters = new URLSearchParams(await request.clone().text());
  const entries = Array.from(parameters.entries()).sort(([left], [right]) =>
    left.localeCompare(right),
  );
  let signedValue = new URL(request.url).href;
  for (const [key, value] of entries) signedValue += key + value;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(authToken),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const digest = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signedValue)),
  );
  let binary = "";
  for (const byte of digest) binary += String.fromCharCode(byte);
  const expected = btoa(binary);

  if (signature.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < signature.length; index += 1) {
    difference |= signature.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}
