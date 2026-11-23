import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Button from "./Button";

describe("Button Component", () => {
  it("displays button text correctly", () => {
    render(<Button>Click Me</Button>);

    expect(
      screen.getByRole("button", { name: "Click Me" })
    ).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const handleClick = vi.fn();

    render(
      <Button onClick={handleClick}>
        Test Button
      </Button>
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Test Button" })
    );

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});