"use client";

import { useState } from "react";
import { Checkbox } from "./checkbox";
import { Input, type InputProps } from "./field";

export type PasswordInputProps = Omit<InputProps, "type">;

/** Password input with a 「비밀번호 표시」 checkbox under it that shows the typed text. */
export function PasswordInput(props: PasswordInputProps) {
  const [shown, setShown] = useState(false);
  return (
    <>
      <Input {...props} type={shown ? "text" : "password"} />
      <Checkbox
        label="비밀번호 표시"
        labelClassName="self-start text-12 text-fg-secondary"
        checked={shown}
        aria-controls={props.id}
        onChange={(e) => setShown(e.target.checked)}
      />
    </>
  );
}
