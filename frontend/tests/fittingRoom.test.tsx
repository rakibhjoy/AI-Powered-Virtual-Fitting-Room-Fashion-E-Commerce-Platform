import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { GarmentCarousel } from "../src/components/fitting-room/GarmentCarousel";
import { FALLBACK_PRODUCTS } from "../src/data/fallbackCatalog";
import { CartProvider } from "../src/context/CartContext";
import { AuthProvider } from "../src/context/AuthContext";
import { VirtualFittingRoomPage } from "../src/pages/VirtualFittingRoomPage";

// Mock MediaPipe so jsdom tests run fast without loading remote WASM
vi.mock("@mediapipe/tasks-vision", () => ({
  FilesetResolver: { forVisionTasks: vi.fn().mockResolvedValue({}) },
  PoseLandmarker: {
    createFromOptions: vi.fn().mockResolvedValue({
      detectForVideo: vi.fn().mockReturnValue({ landmarks: [] }),
      close: vi.fn(),
    }),
  },
}));

describe("GarmentCarousel instant switching & filtering", () => {
  it("filters garments by category and triggers selection callback", () => {
    const onSelect = vi.fn();
    const onFilter = vi.fn();

    render(
      <GarmentCarousel
        products={FALLBACK_PRODUCTS}
        selectedProduct={FALLBACK_PRODUCTS[0]}
        activeFilter="all"
        onFilterChange={onFilter}
        onSelectProduct={onSelect}
      />
    );

    const dressFilterBtn = screen.getByRole("button", { name: "Dresses" });
    fireEvent.click(dressFilterBtn);
    expect(onFilter).toHaveBeenCalledWith("dresses");

    const blazerOption = screen.getByText("Charcoal Tailored Wool Blazer");
    fireEvent.click(blazerOption);
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ slug: "charcoal-tailored-wool-blazer" }));
  });
});

describe("VirtualFittingRoomPage camera permissions & outfit switching", () => {
  it("does not auto-start camera without user interaction and handles permission denial gracefully", async () => {
    const getUserMediaMock = vi
      .fn()
      .mockRejectedValue(new DOMException("Permission denied", "NotAllowedError"));

    Object.defineProperty(navigator, "mediaDevices", {
      value: { getUserMedia: getUserMediaMock, enumerateDevices: vi.fn().mockResolvedValue([]) },
      configurable: true,
    });

    render(
      <MemoryRouter initialEntries={["/fitting-room"]}>
        <AuthProvider>
          <CartProvider>
            <VirtualFittingRoomPage />
          </CartProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    // Camera must NOT be requested before user clicks Start Live Camera
    expect(getUserMediaMock).not.toHaveBeenCalled();

    const startBtn = screen.getByRole("button", { name: /Start Live Camera/i });
    fireEvent.click(startBtn);

    await waitFor(() => {
      expect(getUserMediaMock).toHaveBeenCalledTimes(1);
      expect(screen.getByText(/Camera permission was denied/i)).toBeInTheDocument();
    });
  });
});

