import { screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Route, Routes } from "react-router";
import Layout from "./Layout";
import { renderWithProviders } from "../test/utils";

function Broken() {
  throw new Error("boom");
}

function renderLayout(page) {
  return renderWithProviders(
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={page} />
      </Route>
    </Routes>
  );
}

describe("Layout Component", () => {
  it("renders Navbar, Sidebar and Footer", () => {
    renderLayout(<h1>Test Page</h1>);
    expect(screen.getByText("Test Page")).toBeInTheDocument();
    expect(screen.getByText("DeepFake Shield")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("renders the child page through Outlet", () => {
    renderLayout(<h1>Welcome to DeepFake Shield</h1>);
    expect(screen.getByText("Welcome to DeepFake Shield")).toBeInTheDocument();
  });

  it("keeps the navigation on screen when a page throws while rendering", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderLayout(<Broken />);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    spy.mockRestore();
  });
});
