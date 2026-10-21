import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Content, FileMeta } from "@/entities/request";
import { FreeformFields } from "./freeform-fields";

const file = (id: number, name: string): FileMeta => ({
  id,
  name,
  ext: "TXT",
  unit: "PAGE",
  sizeBytes: 120,
  totalAmount: null,
  reviewAmount: null,
  rangeNote: null,
  version: 1,
  scanStatus: "SAFE",
  versions: [],
});

describe("FreeformFields attachments (QA_011)", () => {
  it("keeps the add-files box on top and lists the newest upload first", () => {
    const content = {
      key: "C1",
      title: "약관 안내",
      version: 1,
      payload: { title: "", text: "" },
      // the server lists files in upload order
      files: [file(1, "첨부_01.txt"), file(2, "첨부_02.txt"), file(3, "첨부_03.txt")],
      lock: null,
      savedAt: null,
      versions: [],
    } as unknown as Content;
    render(
      <FreeformFields
        requestId="REQ-T"
        content={content}
        payload={{ title: "", text: "" }}
        disabled={false}
        onPayload={vi.fn()}
        attachments={{
          range: () => ({ totalAmount: "", reviewAmount: "", rangeNote: "" }),
          onRange: vi.fn(),
          onUpload: vi.fn(),
          onDelete: vi.fn(),
          busy: false,
        }}
      />,
    );
    const names = screen.getAllByText(/^첨부_0\d\.txt$/).map((el) => el.textContent);
    expect(names).toEqual(["첨부_03.txt", "첨부_02.txt", "첨부_01.txt"]);
    const box = screen.getByText(/파일을 선택해 올립니다/);
    const firstFile = screen.getByText("첨부_03.txt");
    expect(box.compareDocumentPosition(firstFile) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
