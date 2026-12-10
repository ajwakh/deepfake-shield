
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router";
import Sidebar from "./Sidebar";
import { renderWithProviders, signInAs, DEMO_ADMIN, DEMO_USER } from "../test/utils";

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

  it("shows the Admin link only to an admin", () => {
    signInAs(DEMO_ADMIN);
    renderWithProviders(<Sidebar />);
    expect(screen.getByRole("link", { name: /admin/i })).toHaveAttribute("href", "/admin");
  });

  it("hides the Admin link from a normal user", () => {
    signInAs(DEMO_USER);
    renderWithProviders(<Sidebar />);
    expect(screen.queryByRole("link", { name: /^admin$/i })).not.toBeInTheDocument();
  });
});
