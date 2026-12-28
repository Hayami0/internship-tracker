"use client";

import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { matching } from "@/lib/suggestions";

type Props = Omit<ComponentProps<"input">, "id" | "list"> & {
  id: string;
  label: string;
  ideas: string[];
};

// A normal text box with a dropdown of ideas. The text in the box is what gets
// saved, so any other text is fine too.
export function SuggestInput({ id, label, ideas, className = "", ...input }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(ideas);
  // The idea marked with the arrow keys. -1 means none.
  const [marked, setMarked] = useState(-1);
  const visible = open && shown.length > 0;

  useEffect(() => {
    if (visible) listRef.current?.children[marked]?.scrollIntoView({ block: "nearest" });
  }, [visible, marked]);

  function show(next: string[], mark = -1) {
    setShown(next);
    setMarked(mark);
    setOpen(true);
  }

  function choose(idea: string) {
    if (inputRef.current) inputRef.current.value = idea;
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent) {
    // While typing Chinese or Japanese, these keys belong to the keyboard.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const down = event.key === "ArrowDown";
      if (!visible) show(ideas, down ? 0 : ideas.length - 1);
      else if (down) setMarked((marked + 1) % shown.length);
      else setMarked(marked <= 0 ? shown.length - 1 : marked - 1);
    } else if (event.key === "Enter" && visible && marked >= 0) {
      event.preventDefault(); // Choose the idea instead of sending the form.
      choose(shown[marked]);
    } else if (event.key === "Escape" && visible) {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <input
        {...input}
        ref={inputRef}
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={visible ? `${id}-list` : undefined}
        aria-activedescendant={visible && marked >= 0 ? `${id}-${marked}` : undefined}
        onClick={() => !visible && show(ideas)}
        onChange={(event) => show(matching(ideas, event.target.value))}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        className={`${className} pr-12`}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Show ideas for ${label}`}
        // Keeps the cursor in the box, which would otherwise close the list.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          inputRef.current?.focus();
          if (visible) setOpen(false);
          else show(ideas);
        }}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center"
      >
        <svg aria-hidden="true" viewBox="0 0 12 8" className="w-3 fill-none stroke-current stroke-2">
          <path d="M1 1.5 6 6.5 11 1.5" />
        </svg>
      </button>
      {visible && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-10 mt-1 max-h-64 overflow-y-auto overscroll-contain rounded-lg border-2 border-line bg-paper py-1"
        >
          {shown.map((idea, index) => (
            <li
              key={idea}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === marked}
              onClick={() => choose(idea)}
              onMouseMove={() => index !== marked && setMarked(index)}
              className="flex min-h-11 cursor-pointer items-center px-3 pt-1 aria-selected:bg-action aria-selected:text-white"
            >
              {idea}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
