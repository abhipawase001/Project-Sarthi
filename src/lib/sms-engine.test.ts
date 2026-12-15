import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { INITIAL_BUSES } from "./mockData";
import { clamp160, composeSms, emptySession, parseSms } from "./sms-engine";

describe("sms engine", () => {
  it("handles route/stop shortcuts and sets alert on follow-up A", () => {
    const etaResult = parseSms("ETA R1 COLLEGE", emptySession, INITIAL_BUSES);
    assert.match(etaResult.reply, /R1 > Sangamner College/);
    assert.equal(etaResult.session.route, "R1");
    assert.equal(etaResult.session.stopId, "s3");
    assert.ok((etaResult.session.lastBuses?.length ?? 0) > 0);

    const alertResult = parseSms("A", etaResult.session, INITIAL_BUSES);
    assert.match(alertResult.reply, /Alert set/);
    assert.equal(alertResult.alert?.stopId, "s3");
  });

  it("supports Hindi and Marathi menu flows", () => {
    const hi = parseSms("H", emptySession, INITIAL_BUSES);
    assert.equal(hi.session.lang, "hi");
    assert.match(hi.reply, /Route no bhejein/);

    const mr = parseSms("MR", emptySession, INITIAL_BUSES);
    assert.equal(mr.session.lang, "mr");
    assert.match(mr.reply, /Route kramank pathva/);
  });

  it("clamps long messages to 160 characters and composes shortcut SMS", () => {
    const longLine = `${"A".repeat(80)}\n${"B".repeat(90)}`;
    assert.ok(clamp160(longLine).length <= 160);
    assert.equal(composeSms("R1", "s3"), "ETA R1 COLLEGE");
    assert.equal(composeSms("R2"), "ETA R2");
  });
});
