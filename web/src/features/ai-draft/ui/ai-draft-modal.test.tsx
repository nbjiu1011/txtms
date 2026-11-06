import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { splitVariables } from "../model/sample";
import { AiDraftModal } from "./ai-draft-modal";

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>AI 초안 생성</button>
      <AiDraftModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

test("the preview popup opens with the 준비 중 notice and 닫기 closes it", () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole("button", { name: "AI 초안 생성" }));
  const dialog = screen.getByRole("dialog", { name: "AI 초안 생성" });
  expect(dialog.textContent).toContain("해당 기능은 준비 중입니다.");
  // the planned screen is shown but cannot be used: only 닫기 is a reachable button
  expect(screen.queryByRole("button", { name: "생성하기" })).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "닫기" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("variables in a sample result are split out for highlighting", () => {
  expect(splitVariables("#{고객명}님, #{이체금액}원")).toEqual([
    { text: "#{고객명}", variable: true },
    { text: "님, ", variable: false },
    { text: "#{이체금액}", variable: true },
    { text: "원", variable: false },
  ]);
});
