import { renderHook, act } from "@testing-library/react";
import { useTheme, ThemeProvider } from "./ThemeContext";
import { vi } from "vitest";

describe("ThemeContext", () => {
  describe("useTheme", () => {
    it("throws an error when used outside of ThemeProvider", () => {
      // Suppress the console error from React rendering an error boundary
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(() => renderHook(() => useTheme())).toThrow(
        "useTheme must be used within ThemeProvider"
      );

      consoleSpy.mockRestore();
    });

    it("returns theme context when used within ThemeProvider", () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ThemeProvider>{children}</ThemeProvider>
      );
      const { result } = renderHook(() => useTheme(), { wrapper });

      expect(result.current.theme).toBe("light");
      expect(result.current.switchable).toBe(false);
      expect(result.current.toggleTheme).toBeUndefined();
    });
  });

  describe("ThemeProvider", () => {
    beforeEach(() => {
      localStorage.clear();
      document.documentElement.classList.remove("dark");
    });

    it("provides default theme correctly", () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ThemeProvider defaultTheme="dark">{children}</ThemeProvider>
      );
      const { result } = renderHook(() => useTheme(), { wrapper });

      expect(result.current.theme).toBe("dark");
      expect(document.documentElement.classList.contains("dark")).toBe(true);
    });

    it("supports switchable themes", () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ThemeProvider switchable>{children}</ThemeProvider>
      );
      const { result } = renderHook(() => useTheme(), { wrapper });

      expect(result.current.theme).toBe("light");
      expect(result.current.switchable).toBe(true);
      expect(typeof result.current.toggleTheme).toBe("function");

      act(() => {
        result.current.toggleTheme?.();
      });

      expect(result.current.theme).toBe("dark");
      expect(localStorage.getItem("theme")).toBe("dark");
      expect(document.documentElement.classList.contains("dark")).toBe(true);

      act(() => {
        result.current.toggleTheme?.();
      });

      expect(result.current.theme).toBe("light");
      expect(localStorage.getItem("theme")).toBe("light");
      expect(document.documentElement.classList.contains("dark")).toBe(false);
    });

    it("loads switchable theme from localStorage", () => {
      localStorage.setItem("theme", "dark");
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ThemeProvider switchable>{children}</ThemeProvider>
      );
      const { result } = renderHook(() => useTheme(), { wrapper });

      expect(result.current.theme).toBe("dark");
    });
  });
});
