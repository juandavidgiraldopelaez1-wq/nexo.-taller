// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { EstadoCatalogo } from "../labs/vite/src/EstadoCatalogo";

const sinAccion = () => {};

describe("EstadoCatalogo (componente con carga, error y vacío)", () => {
  it("muestra la carga con role=status", () => {
    render(<EstadoCatalogo estado="cargando" heroes={[]} onReintentar={sinAccion} onSeleccionar={sinAccion} />);
    expect(screen.getByRole("status")).toHaveTextContent("Buscando héroes");
  });

  it("muestra el error y Reintentar llama al callback", () => {
    const reintentar = vi.fn();
    render(
      <EstadoCatalogo
        estado="error"
        heroes={[]}
        error="Servidor ocupado"
        onReintentar={reintentar}
        onSeleccionar={sinAccion}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Servidor ocupado");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(reintentar).toHaveBeenCalledTimes(1);
  });

  it("muestra el estado vacío", () => {
    render(<EstadoCatalogo estado="listo" heroes={[]} onReintentar={sinAccion} onSeleccionar={sinAccion} />);
    expect(screen.getByText("Sin héroes")).toBeInTheDocument();
  });

  it("seleccionar un héroe envía su id", () => {
    const seleccionar = vi.fn();
    const heroes = [
      { id: 37, nombre: "Raíz" },
      { id: 91, nombre: "Lumbre" },
    ];
    render(<EstadoCatalogo estado="listo" heroes={heroes} onReintentar={sinAccion} onSeleccionar={seleccionar} />);
    fireEvent.click(screen.getByRole("button", { name: "Lumbre" }));
    expect(seleccionar).toHaveBeenCalledWith(91);
  });
});
