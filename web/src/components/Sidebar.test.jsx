
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router";
import Sidebar from "./Sidebar";

describe("Sidebar Component", () => {
  it("renders the Sidebar successfully", () => {
    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>
    );

    expect(screen.getByText("DeepFake Shield")).toBeInTheDocument();
  });

  it("displays all detection navigation links", () => {
    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: /Dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Image Detection/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Video Detection/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Audio Detection/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Scan History/i })).toBeInTheDocument();
  });

  it("displays the system status", () => {
    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>
    );

    expect(screen.getByText("Frontend Demo Mode")).toBeInTheDocument();
  });
});
