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

test("생성하기 shows the 준비 중 notice, 닫기 removes it and X closes the popup", () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole("button", { name: "AI 초안 생성" }));
  expect(screen.getByRole("dialog", { name: "AI 초안 생성" }).textContent).not.toContain("해당 기능은 준비 중입니다.");

  const reference = screen.getByLabelText<HTMLTextAreaElement>("참조 정보");
  fireEvent.change(reference, { target: { value: "메모" } });
  fireEvent.click(screen.getByRole("button", { name: "초기화" }));
  expect(reference.value).toContain("이체 완료 안내");

  fireEvent.click(screen.getByRole("button", { name: "생성하기" }));
  expect(screen.getByRole("dialog").textContent).toContain("해당 기능은 준비 중입니다.");
  // under the notice only its 닫기 is reachable
  expect(screen.queryByRole("button", { name: "생성하기" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "닫기" }));
  expect(screen.getByRole("dialog").textContent).not.toContain("해당 기능은 준비 중입니다.");

  // X (also labelled 닫기) closes the popup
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
