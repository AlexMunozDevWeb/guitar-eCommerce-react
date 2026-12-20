import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { toast } from "react-toastify";
import { CartProvider } from "./CartProvider";
import { useCart } from "../hooks/useCart";
import { db } from "../data/db";
import { CART_STORAGE_KEY, MAX_ITEMS_CART } from "../constants/cart";

vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

const [lukather, srv] = db;

const renderCart = () => renderHook(() => useCart(), { wrapper: CartProvider });
const stored = () => JSON.parse(localStorage.getItem(CART_STORAGE_KEY));

describe("CartProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("empieza vacío", () => {
    const { result } = renderCart();
    expect(result.current.cart).toEqual([]);
    expect(result.current.isEmpty).toBe(true);
    expect(result.current.cartTotal).toBe(0);
    expect(result.current.totalItems).toBe(0);
  });

  it("agrega productos y suma cantidades", () => {
    const { result } = renderCart();

    act(() => result.current.addToCart(lukather));
    act(() => result.current.addToCart(lukather));
    act(() => result.current.addToCart(srv));

    expect(result.current.cart).toEqual([
      { ...lukather, quantity: 2 },
      { ...srv, quantity: 1 },
    ]);
    expect(result.current.totalItems).toBe(3);
    expect(result.current.cartTotal).toBe(lukather.price * 2 + srv.price);
    expect(toast.success).toHaveBeenCalledTimes(3);
  });

  it(`no pasa de ${MAX_ITEMS_CART} unidades y avisa`, () => {
    const { result } = renderCart();

    for (let i = 0; i < MAX_ITEMS_CART + 2; i++) {
      act(() => result.current.addToCart(lukather));
    }
    act(() => result.current.increaseQuantity(lukather.id));

    expect(result.current.cart[0].quantity).toBe(MAX_ITEMS_CART);
    expect(toast.info).toHaveBeenCalledTimes(3);
  });

  it("no baja de 1 unidad", () => {
    const { result } = renderCart();

    act(() => result.current.addToCart(lukather));
    act(() => result.current.increaseQuantity(lukather.id));
    act(() => result.current.decreaseQuantity(lukather.id));
    act(() => result.current.decreaseQuantity(lukather.id));

    expect(result.current.cart[0].quantity).toBe(1);
    expect(toast.warning).toHaveBeenCalledTimes(1);
  });

  it("elimina un producto y vacía el carrito", () => {
    const { result } = renderCart();

    act(() => result.current.addToCart(lukather));
    act(() => result.current.addToCart(srv));
    act(() => result.current.removeFromCart(lukather.id));
    expect(result.current.cart.map((item) => item.id)).toEqual([srv.id]);

    act(() => result.current.emptyCart());
    expect(result.current.isEmpty).toBe(true);
    expect(toast.error).toHaveBeenCalledTimes(1);
  });

  it("guarda solo { id, quantity } en localStorage", () => {
    const { result } = renderCart();

    act(() => result.current.addToCart(srv));

    expect(stored()).toEqual([{ id: srv.id, quantity: 1 }]);
  });

  describe("al cargar desde localStorage", () => {
    it("restaura el carrito con los datos actuales del catálogo", () => {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify([{ id: lukather.id, name: "Viejo", price: 1, quantity: 2 }])
      );

      const { result } = renderCart();

      expect(result.current.cart).toEqual([{ ...lukather, quantity: 2 }]);
      expect(stored()).toEqual([{ id: lukather.id, quantity: 2 }]);
    });

    it("ignora un valor corrupto", () => {
      localStorage.setItem(CART_STORAGE_KEY, "{corrupto");
      const { result } = renderCart();
      expect(result.current.cart).toEqual([]);
    });

    it("descarta productos inexistentes y ajusta cantidades fuera de rango", () => {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify([
          { id: 999, quantity: 1 },
          { id: lukather.id, quantity: 50 },
          { id: srv.id, quantity: 0 },
          { id: db[2].id, quantity: "3" },
        ])
      );

      const { result } = renderCart();

      expect(result.current.cart.map(({ id, quantity }) => ({ id, quantity }))).toEqual([
        { id: lukather.id, quantity: MAX_ITEMS_CART },
        { id: srv.id, quantity: 1 },
      ]);
    });
  });

  it("useCart lanza un error fuera de <CartProvider>", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useCart())).toThrow(/CartProvider/);
  });
});
