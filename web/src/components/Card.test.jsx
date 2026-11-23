import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Card from "./Card";

describe("Card Component", () => {
  it("displays the card title", () => {
    render(
      <Card title="DeepFake Shield">
        Card content
      </Card>
    );

    expect(
      screen.getByText("DeepFake Shield")
    ).toBeInTheDocument();
  });

  it("displays the card content", () => {
    render(
      <Card title="Test Card">
        This is card content
      </Card>
    );

    expect(
      screen.getByText("This is card content")
    ).toBeInTheDocument();
  });
});