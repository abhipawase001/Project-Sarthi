import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { verifyTwilioSignature } from "./twilio-webhook";

const token = "0123456789abcdef0123456789abcdef";

function signedRequest(url: string, values: Record<string, string>) {
  const params = new URLSearchParams(values);
  const signatureInput =
    url +
    Object.entries(values)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => `${key}${value}`)
      .join("");
  const signature = createHmac("sha1", token).update(signatureInput).digest("base64");
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-twilio-signature": signature,
    },
    body: params,
  });
}

describe("Twilio webhook signatures", () => {
  it("accepts a matching signature for the exact URL and submitted fields", async () => {
    const request = signedRequest("https://project-sarthi.lovable.app/api/public/sms", {
      From: "+919000000000",
      Body: "ETA R1",
    });

    assert.equal(await verifyTwilioSignature(request, token), true);
  });

  it("rejects a signature when the callback URL changes", async () => {
    const request = signedRequest("https://project-sarthi.lovable.app/api/public/sms", {
      From: "+919000000000",
      Body: "ETA R1",
    });
    const changedUrl = new Request("https://project-sarthi.lovable.app/api/public/ivr", request);

    assert.equal(await verifyTwilioSignature(changedUrl, token), false);
  });

  it("rejects unsigned or non-form requests", async () => {
    const request = new Request("https://project-sarthi.lovable.app/api/public/sms", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ from: "+919000000000", body: "ETA R1" }),
    });

    assert.equal(await verifyTwilioSignature(request, token), false);
  });
});
