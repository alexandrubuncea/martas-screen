import "./Value.css";

/**
 * Keyed on its own text, so React swaps the element whenever the number
 * changes and the entrance animation replays. Unchanged values stay put.
 */
export function Value({ children }: { children: string }) {
  return (
    <span className="value" key={children}>
      {children}
    </span>
  );
}
