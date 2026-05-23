import { describe, it, expect } from "vitest";
import { getSessionCookieOptions } from "./cookies";
import type { Request } from "express";

describe("getSessionCookieOptions", () => {
  const createMockRequest = (overrides: Partial<Request> = {}): Request => {
    return {
      protocol: "http",
      headers: {},
      ...overrides,
    } as unknown as Request;
  };

  it("should return basic cookie options", () => {
    const req = createMockRequest();
    const options = getSessionCookieOptions(req);

    expect(options).toEqual({
      httpOnly: true,
      path: "/",
      sameSite: "none",
      secure: false,
    });
  });

  it("should return secure: true if protocol is https", () => {
    const req = createMockRequest({ protocol: "https" });
    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(true);
  });

  it("should return secure: true if x-forwarded-proto header is https", () => {
    const req = createMockRequest({
      headers: { "x-forwarded-proto": "https" },
    });
    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(true);
  });

  it("should return secure: false if x-forwarded-proto header is http", () => {
    const req = createMockRequest({
      headers: { "x-forwarded-proto": "http" },
    });
    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(false);
  });

  it("should return secure: true if x-forwarded-proto is an array containing https", () => {
    const req = createMockRequest({
      headers: { "x-forwarded-proto": ["http", "https"] },
    });
    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(true);
  });

  it("should return secure: true if x-forwarded-proto is a comma-separated string containing https", () => {
    const req = createMockRequest({
      headers: { "x-forwarded-proto": "http, https, ftp" },
    });
    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(true);
  });

  it("should handle missing headers robustly", () => {
    const req = createMockRequest({ headers: {} });
    const options = getSessionCookieOptions(req);

    expect(options.secure).toBe(false);
  });
});
