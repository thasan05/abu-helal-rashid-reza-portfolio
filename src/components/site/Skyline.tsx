"use client";

import { useState, type CSSProperties } from "react";
import type { Building } from "@/content/types";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function describe(b: Building) {
  const height = `${plural(b.storeys, "storey")}${b.basements ? `, ${plural(b.basements, "basement")}` : ""}`;
  return b.count > 1 ? `${b.count} buildings of ${height}` : height;
}

export function Skyline({ items }: { items: Building[] }) {
  const [active, setActive] = useState(() => Math.max(0, items.findIndex((b) => b.featured)));
  const tallest = Math.max(...items.map((b) => b.storeys));
  const deepest = Math.max(...items.map((b) => b.basements));
  const marks = Array.from({ length: Math.floor(tallest / 5) }, (_, i) => (i + 1) * 5);
  const b = items[Math.min(active, items.length - 1)];

  return (
    <div className="skyline" style={{ "--tallest": tallest, "--deepest": deepest } as CSSProperties}>
      <div className="skyline-detail" aria-live="polite">
        <h3>{b.name}</h3>
        <p className="skyline-height">{describe(b)}</p>
        <p>{b.place}.{b.client && ` Built for ${b.client}.`}</p>
        {b.note && <p className="skyline-note">{b.note}</p>}
      </div>
      <div className="skyline-drawing">
        <div className="skyline-marks" aria-hidden="true">
          {marks.map((m) => <span key={m} style={{ "--at": m } as CSSProperties}>{m}</span>)}
        </div>
        <div className="skyline-lots">
          {items.map((item, i) => (
            <button key={`${item.name}-${i}`} type="button" className="lot" aria-pressed={i === active}
              aria-label={`${item.name}: ${describe(item)}`}
              style={{ "--count": item.count, "--order": i } as CSSProperties}
              onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              <span className="towers">
                {Array.from({ length: item.count }, (_, n) => (
                  <span key={n} className="tower" style={{ "--storeys": item.storeys, "--basements": item.basements } as CSSProperties}>
                    <span className="above" />
                    {item.basements > 0 && <span className="below" />}
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
