"use client";

import { Dialog } from "radix-ui";
import { useState } from "react";
import { Button, IconButton, Select, TEXTAREA_CLASS, CONTROL_CLASS } from "@/shared/common";
import { Icon } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { AI_DRAFT_SAMPLE, splitVariables } from "../model/sample";

export interface AiDraftModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * AI 초안 생성 — preview of the planned screen (문구 유형, 참조 정보, 생성 결과) with sample text. 생성하기 shows a
 * 「해당 기능은 준비 중입니다」 notice (닫기 removes it); X, Escape and the scrim close the popup.
 */
// TODO(stub): AI draft generation is not built; 생성하기 does not generate anything and the results are a fixed sample.
export function AiDraftModal({ open, onClose }: AiDraftModalProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 grid place-items-center bg-(--scrim) p-5">
          <Dialog.Content
            aria-modal="true"
            className="relative flex h-[min(600px,90vh)] w-[min(880px,100%)] flex-col overflow-hidden rounded-lg bg-surface shadow-pop outline-none"
          >
            <Dialog.Title className="sr-only">AI 초안 생성</Dialog.Title>
            <Dialog.Description className="sr-only">준비 중인 기능의 미리보기입니다.</Dialog.Description>
            {/* mounted only while open, so the inputs start from the sample each time */}
            <Body onClose={onClose} />
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Body({ onClose }: { onClose: () => void }) {
  const [notice, setNotice] = useState(false);
  const [phraseType, setPhraseType] = useState("body");
  const [reference, setReference] = useState<string>(AI_DRAFT_SAMPLE.reference);
  return (
    <>
      {/* the screen is not usable (and hidden from screen readers) while the notice covers it */}
      <div inert={notice} aria-hidden={notice || undefined} className="flex min-h-0 flex-1 flex-col">
        <div className="grid min-h-0 flex-1 grid-cols-2">
          <section className="flex min-h-0 flex-col gap-4 p-6">
            <div className="flex items-center gap-4 border-b border-line pb-4">
              <span className="shrink-0 text-[14px] font-semibold">문구 유형</span>
              <Select
                aria-label="문구 유형"
                value={phraseType}
                onChange={(e) => setPhraseType(e.target.value)}
                className="flex-1"
              >
                <option value="body">{AI_DRAFT_SAMPLE.phraseType}</option>
              </Select>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="ai-draft-reference" className="text-[14px] font-semibold">
                참조 정보
              </label>
              <span className="text-[12px] text-faint">문구 생성에 필요한 정보를 입력해 주세요.</span>
            </div>
            <textarea
              id="ai-draft-reference"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className={cn(CONTROL_CLASS, TEXTAREA_CLASS, "min-h-0 flex-1 resize-none")}
            />
          </section>
          <section className="flex min-h-0 flex-col gap-3 border-l border-line bg-sunk p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-semibold">생성 결과</span>
              <IconButton label="닫기" className="-my-1.5 -mr-2" onClick={onClose}>
                <Icon name="x" />
              </IconButton>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1">
              {AI_DRAFT_SAMPLE.results.map((r) => (
                <article key={r.title} className="rounded-md border border-line bg-surface p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <b className="text-[13px]">{r.title}</b>
                    <span className="grid size-7 place-items-center rounded-full border border-line text-sub">
                      <Icon name="copy" />
                    </span>
                  </div>
                  <p className="m-0 text-[13px] leading-[1.7] whitespace-pre-line">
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
        <div className="flex shrink-0 justify-end gap-2 border-t border-line px-6 py-3.5">
          <Button
            onClick={() => {
              setPhraseType("body");
              setReference(AI_DRAFT_SAMPLE.reference);
            }}
          >
            초기화
          </Button>
          <Button variant="pri" onClick={() => setNotice(true)}>
            생성하기
          </Button>
        </div>
      </div>
      {notice ? (
        <div className="absolute inset-0 grid place-items-center bg-surface/60">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-surface px-8 py-6 shadow-pop">
            <p className="m-0 text-[15px] font-semibold">해당 기능은 준비 중입니다.</p>
            <Button variant="pri" onClick={() => setNotice(false)}>
              닫기
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
