import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PasswordInput } from "./password-input";

test("비밀번호 표시 shows and hides the typed password", () => {
  render(<PasswordInput id="pw" aria-label="비밀번호" defaultValue="secret!1" />);
  const input = screen.getByLabelText<HTMLInputElement>("비밀번호");
  expect(input.type).toBe("password");

  const toggle = screen.getByRole("checkbox", { name: "비밀번호 표시" });
  fireEvent.click(toggle);
  expect(input.type).toBe("text");
  expect(input.value).toBe("secret!1");

  fireEvent.click(toggle);
  expect(input.type).toBe("password");
});
