import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Layout from "./Layout";

describe("Layout Component", () => {
  it("renders Navbar, Sidebar and Footer", () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<h1>Test Page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Test Page")).toBeInTheDocument();
    expect(screen.getByText("DeepFake Shield")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("renders the child page through Outlet", () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<h1>Welcome to DeepFake Shield</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(
      screen.getByText("Welcome to DeepFake Shield")
    ).toBeInTheDocument();
  });
});