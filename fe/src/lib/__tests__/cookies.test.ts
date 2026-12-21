import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { getCookie, setCookie } from "../cookies.ts";

describe("cookies utility", () => {
  let cookieJar: string;

  beforeEach(() => {
    cookieJar = "";
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        get cookie() {
          return cookieJar;
        },
        set cookie(val: string) {
          cookieJar = val;
        },
      },
    });
  });

  it("handles maxAge: 0 without dropping the max-age attribute", () => {
    setCookie("session", "abc", { maxAge: 0 });
    assert.match(cookieJar, /; max-age=0\b/);
  });

  it("handles expires: 0 and does not mutate caller options object", () => {
    const opts: { expires?: Date | number } = { expires: 0 };
    setCookie("session", "abc", opts);
    assert.match(cookieJar, /; expires=/);
    assert.equal(typeof opts.expires, "number");
    assert.equal(opts.expires, 0);
  });

  it("round-trips cookie names that require URI encoding", () => {
    setCookie("auth token", "xyz");
    const pair = cookieJar.split(";")[0];
    cookieJar = pair;
    assert.equal(getCookie("auth token"), "xyz");
  });

  it("does not throw URIError on malformed percent-encoded cookie values", () => {
    cookieJar = "legacy=%E0%A4%A";
    assert.equal(getCookie("legacy"), "%E0%A4%A");
  });
});
