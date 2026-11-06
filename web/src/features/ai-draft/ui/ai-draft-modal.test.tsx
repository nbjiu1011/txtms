import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { Toaster } from "@/shared/ui";
import { splitVariables } from "../model/sample";
import { AiDraftModal } from "./ai-draft-modal";

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>AI 초안 생성</button>
      <AiDraftModal open={open} onClose={() => setOpen(false)} />
      <Toaster />
    </>
  );
}

test("닫기 removes the 준비 중 notice so the screen can be used; 생성하기 only shows a toast", () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole("button", { name: "AI 초안 생성" }));
  const dialog = screen.getByRole("dialog", { name: "AI 초안 생성" });
  expect(dialog.textContent).toContain("해당 기능은 준비 중입니다.");
  // under the notice only 닫기 is reachable
  expect(screen.queryByRole("button", { name: "생성하기" })).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "닫기" }));
  expect(screen.queryByRole("button", { name: "닫기" })).toBeNull();
  const reference = screen.getByLabelText<HTMLTextAreaElement>("참조 정보");
  fireEvent.change(reference, { target: { value: "메모" } });
  fireEvent.click(screen.getByRole("button", { name: "초기화" }));
  expect(reference.value).toContain("이체 완료 안내");

  fireEvent.click(screen.getByRole("button", { name: "생성하기" }));
  expect(screen.getByText("생성되었습니다")).toBeTruthy();

  // reopening shows the notice again
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "AI 초안 생성" }));
  expect(screen.getByRole("button", { name: "닫기" })).toBeTruthy();
});

test("variables in a sample result are split out for highlighting", () => {
  expect(splitVariables("#{고객명}님, #{이체금액}원")).toEqual([
    { text: "#{고객명}", variable: true },
    { text: "님, ", variable: false },
    { text: "#{이체금액}", variable: true },
    { text: "원", variable: false },
  ]);
});
