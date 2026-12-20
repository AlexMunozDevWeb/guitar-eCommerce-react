import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartProvider } from "../context/CartProvider";
import Header from "./Header";
import { db } from "../data/db";
import { CART_STORAGE_KEY } from "../constants/cart";

const renderHeader = () =>
  render(
    <CartProvider>
      <Header />
      <p>Fuera del carrito</p>
    </CartProvider>
  );

const cartPanel = () => document.getElementById("carrito");

describe("Header", () => {
  it("abre y cierra el carrito con clic", async () => {
    const user = userEvent.setup();
    renderHeader();

    const toggle = screen.getByRole("button", { name: /abrir carrito, 0 productos/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(cartPanel()).not.toHaveClass("is-open");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(cartPanel()).toHaveClass("is-open");
    expect(screen.getByText("El carrito está vacío")).toBeInTheDocument();

    await user.click(toggle);
    expect(cartPanel()).not.toHaveClass("is-open");
  });

  it("se cierra con Escape y devuelve el foco al botón", async () => {
    const user = userEvent.setup();
    renderHeader();

    const toggle = screen.getByRole("button", { name: /abrir carrito/i });
    await user.click(toggle);
    await user.keyboard("{Escape}");

    expect(cartPanel()).not.toHaveClass("is-open");
    expect(toggle).toHaveFocus();
  });

  it("se cierra al hacer clic fuera", async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole("button", { name: /abrir carrito/i }));
    await user.click(screen.getByText("Fuera del carrito"));

    expect(cartPanel()).not.toHaveClass("is-open");
  });

  it("muestra los productos guardados con controles accesibles", async () => {
    const [lukather] = db;
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([{ id: lukather.id, quantity: 5 }])
    );
    const user = userEvent.setup();
    renderHeader();

    const toggle = screen.getByRole("button", { name: /abrir carrito, 5 productos/i });
    await user.click(toggle);

    expect(
      screen.getByRole("button", { name: `Aumentar cantidad de ${lukather.name}` })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: `Disminuir cantidad de ${lukather.name}` })
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: `Eliminar ${lukather.name} del carrito` })
    ).toBeInTheDocument();
  });
});
