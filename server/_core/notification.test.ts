import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { notifyOwner } from "./notification";
import { ENV } from "./env";
import { TRPCError } from "@trpc/server";

describe("notifyOwner", () => {
  const originalFetch = globalThis.fetch;
  const originalWarn = console.warn;
  const originalEnvUrl = ENV.forgeApiUrl;
  const originalEnvKey = ENV.forgeApiKey;

  beforeEach(() => {
    globalThis.fetch = vi.fn();
    console.warn = vi.fn();
    ENV.forgeApiUrl = "http://mock.url";
    ENV.forgeApiKey = "mock-key";
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    console.warn = originalWarn;
    ENV.forgeApiUrl = originalEnvUrl;
    ENV.forgeApiKey = originalEnvKey;
    vi.restoreAllMocks();
  });

  it("should send a notification and return true on success", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue(""),
    });
    globalThis.fetch = mockFetch as any;

    const result = await notifyOwner({ title: "Test Title", content: "Test Content" });

    expect(result).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://mock.url/webdevtoken.v1.WebDevService/SendNotification",
      expect.objectContaining({
        method: "POST",
        headers: {
          accept: "application/json",
          authorization: "Bearer mock-key",
          "content-type": "application/json",
          "connect-protocol-version": "1",
        },
        body: JSON.stringify({ title: "Test Title", content: "Test Content" }),
      })
    );
  });

  it("should return false and log warning on network failure", async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error("Network Error"));
    globalThis.fetch = mockFetch as any;

    const result = await notifyOwner({ title: "Test Title", content: "Test Content" });

    expect(result).toBe(false);
    expect(console.warn).toHaveBeenCalledWith(
      "[Notification] Error calling notification service:",
      expect.any(Error)
    );
  });

  it("should return false and log warning on non-ok response", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      statusText: "Bad Request",
      text: vi.fn().mockResolvedValue("Invalid payload"),
    });
    globalThis.fetch = mockFetch as any;

    const result = await notifyOwner({ title: "Test Title", content: "Test Content" });

    expect(result).toBe(false);
    expect(console.warn).toHaveBeenCalledWith(
      "[Notification] Failed to notify owner (400 Bad Request): Invalid payload"
    );
  });

  it("should throw BAD_REQUEST if title is missing", async () => {
    await expect(notifyOwner({ title: "", content: "Test" })).rejects.toThrowError(
      new TRPCError({ code: "BAD_REQUEST", message: "Notification title is required." })
    );
  });

  it("should throw BAD_REQUEST if content is missing", async () => {
    await expect(notifyOwner({ title: "Test", content: "   " })).rejects.toThrowError(
      new TRPCError({ code: "BAD_REQUEST", message: "Notification content is required." })
    );
  });

  it("should throw BAD_REQUEST if title is too long", async () => {
    const longTitle = "a".repeat(1201);
    await expect(notifyOwner({ title: longTitle, content: "Test" })).rejects.toThrowError(
      new TRPCError({ code: "BAD_REQUEST", message: "Notification title must be at most 1200 characters." })
    );
  });

  it("should throw BAD_REQUEST if content is too long", async () => {
    const longContent = "a".repeat(20001);
    await expect(notifyOwner({ title: "Test", content: longContent })).rejects.toThrowError(
      new TRPCError({ code: "BAD_REQUEST", message: "Notification content must be at most 20000 characters." })
    );
  });

  it("should throw INTERNAL_SERVER_ERROR if forgeApiUrl is not configured", async () => {
    ENV.forgeApiUrl = "";
    await expect(notifyOwner({ title: "Test", content: "Test Content" })).rejects.toThrowError(
      new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Notification service URL is not configured." })
    );
  });

  it("should throw INTERNAL_SERVER_ERROR if forgeApiKey is not configured", async () => {
    ENV.forgeApiKey = "";
    await expect(notifyOwner({ title: "Test", content: "Test Content" })).rejects.toThrowError(
      new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Notification service API key is not configured." })
    );
  });
});
