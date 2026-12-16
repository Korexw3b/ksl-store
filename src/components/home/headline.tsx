import { Fragment } from "react";

/** Renders admin-editable headlines: one row per line, *words* highlighted in cobalt. */
export function Headline({ text, highlightClass = "text-cobalt" }: { text: string; highlightClass?: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <span key={i} className="block">
          {line.split(/(\*[^*]+\*)/g).map((part, j) =>
            part.startsWith("*") && part.endsWith("*") ? (
              <span key={j} className={highlightClass}>{part.slice(1, -1)}</span>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </span>
      ))}
    </>
  );
}
