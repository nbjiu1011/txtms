"use client";

import { Dialog } from "radix-ui";
import { Button, Select, TEXTAREA_CLASS, CONTROL_CLASS } from "@/shared/common";
import { Icon } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { AI_DRAFT_SAMPLE, splitVariables } from "../model/sample";

export interface AiDraftModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * AI 초안 생성 — preview only. The popup shows the planned screen (문구 유형, 참조 정보, 생성 결과) with fixed sample
 * text under a 「해당 기능은 준비 중입니다」 notice; the screen cannot be used and 닫기 (or Escape / the scrim) closes
 * the popup.
 */
// TODO(stub): AI draft generation is not built; this popup is a static preview of the planned screen.
export function AiDraftModal({ open, onClose }: AiDraftModalProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 grid place-items-center bg-(--surface-dim) p-5">
          <Dialog.Content
            aria-modal="true"
            className="relative flex h-[min(600px,90vh)] w-[min(880px,100%)] flex-col overflow-hidden rounded-card bg-surface-default shadow-deep outline-none"
          >
            <Dialog.Title className="sr-only">AI 초안 생성</Dialog.Title>
            <Dialog.Description className="sr-only">해당 기능은 준비 중입니다.</Dialog.Description>
            <Preview />
            <div className="absolute inset-0 grid place-items-center bg-surface-default/60">
              <div className="flex flex-col items-center gap-3 rounded-card bg-surface-default px-7.5 py-5 shadow-deep">
                <p className="m-0 text-15 font-semibold">해당 기능은 준비 중입니다.</p>
                <Button variant="pri" onClick={onClose}>
                  닫기
                </Button>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The planned screen with sample text; inert (not focusable, not clickable) and hidden from screen readers. */
function Preview() {
  return (
    <div inert aria-hidden="true" className="flex min-h-0 flex-1 flex-col">
      <div className="grid min-h-0 flex-1 grid-cols-2">
        <section className="flex min-h-0 flex-col gap-4 p-5">
          <div className="flex items-center gap-4 border-b border-line-subtle pb-4">
            <span className="shrink-0 text-14 font-semibold">문구 유형</span>
            <Select value="body" onChange={() => {}} className="flex-1">
              <option value="body">{AI_DRAFT_SAMPLE.phraseType}</option>
            </Select>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-14 font-semibold">참조 정보</span>
            <span className="text-12 text-fg-placeholder">문구 생성에 필요한 정보를 입력해 주세요.</span>
          </div>
          <textarea
            readOnly
            tabIndex={-1}
            value={AI_DRAFT_SAMPLE.reference}
            className={cn(CONTROL_CLASS, TEXTAREA_CLASS, "min-h-0 flex-1 resize-none")}
          />
        </section>
        <section className="flex min-h-0 flex-col gap-3 border-l border-line-subtle bg-surface-muted p-5">
          <span className="text-14 font-semibold">생성 결과</span>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1">
            {AI_DRAFT_SAMPLE.results.map((r) => (
              <article key={r.title} className="rounded-card border border-line-subtle bg-surface-default p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <b className="text-13">{r.title}</b>
                  <span className="grid size-7 place-items-center rounded-full border border-line-subtle text-fg-secondary">
                    <Icon name="copy" />
                  </span>
                </div>
                <p className="m-0 text-13 leading-[1.7] whitespace-pre-line">
                  {splitVariables(r.body).map((part, i) =>
                    part.variable ? (
                      <span key={i} className="text-(--s-review)">
                        {part.text}
                      </span>
                    ) : (
                      part.text
                    ),
                  )}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
      <div className="flex shrink-0 justify-end gap-2 border-t border-line-subtle px-5 py-3.5">
        <Button>초기화</Button>
        <Button variant="pri">생성하기</Button>
      </div>
    </div>
  );
}
