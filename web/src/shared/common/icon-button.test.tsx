import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IconButton } from "./button";

describe("IconButton badge", () => {
  it("shows the count, 99+ beyond two digits, and nothing for 0", () => {
    const { rerender, container } = render(
      <IconButton label="알림" badge={17}>
        <svg />
      </IconButton>,
    );
    expect(screen.getByRole("button", { name: "알림" }).textContent).toBe("17");
    rerender(
      <IconButton label="알림" badge={120}>
        <svg />
      </IconButton>,
    );
    expect(container.textContent).toBe("99+");
    rerender(
      <IconButton label="알림" badge={0}>
        <svg />
      </IconButton>,
    );
    expect(container.textContent).toBe("");
  });
});
