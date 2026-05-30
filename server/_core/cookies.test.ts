import { describe, expect, it } from "vitest";
import { getSessionCookieOptions } from "./cookies";
import type { Request } from "express";

describe("getSessionCookieOptions", () => {
  it("returns secure true when protocol is https", () => {
    const req = {
      protocol: "https",
      headers: {},
    } as Request;

    const options = getSessionCookieOptions(req);

    expect(options).toEqual({
      httpOnly: true,
      path: "/",
      sameSite: "none",
      secure: true,
    });
  });

  it("returns secure false when protocol is http and no x-forwarded-proto header", () => {
    const req = {
      protocol: "http",
      headers: {},
    } as Request;

    const options = getSessionCookieOptions(req);

    expect(options).toEqual({
      httpOnly: true,
      path: "/",
      sameSite: "none",
      secure: false,
    });
  });

  it("returns secure true when x-forwarded-proto is https", () => {
    const req = {
      protocol: "http",
      headers: {
        "x-forwarded-proto": "https",
      },
    } as unknown as Request;

    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(true);
  });

  it("returns secure true when x-forwarded-proto is HTTPS (case-insensitive)", () => {
    const req = {
      protocol: "http",
      headers: {
        "x-forwarded-proto": "HTTPS",
      },
    } as unknown as Request;

    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(true);
  });

  it("returns secure false when x-forwarded-proto is http", () => {
    const req = {
      protocol: "http",
      headers: {
        "x-forwarded-proto": "http",
      },
    } as unknown as Request;

    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(false);
  });

  it("returns secure true when x-forwarded-proto is a list containing https", () => {
    const req = {
      protocol: "http",
      headers: {
        "x-forwarded-proto": "http, https",
      },
    } as unknown as Request;

    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(true);
  });

  it("returns secure true when x-forwarded-proto is an array containing https", () => {
    const req = {
      protocol: "http",
      headers: {
        "x-forwarded-proto": ["http", "https"],
      },
    } as unknown as Request;

    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(true);
  });
});
