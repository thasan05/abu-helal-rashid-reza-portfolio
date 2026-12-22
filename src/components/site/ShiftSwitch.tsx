"use client";

/** Day or night. The choice is kept in this browser; layout.tsx applies it before first paint. */
export function ShiftSwitch() {
  return (
    <button type="button" className="shift" aria-label="Switch between day and night colours"
      onClick={() => {
        const root = document.documentElement;
        const next = root.dataset.shift === "night" ? "day" : "night";
        root.dataset.shift = next;
        try { localStorage.setItem("shift", next); } catch { /* private browsing */ }
      }}>
      <span className="shift-day">Day</span>
      <span className="shift-night">Night</span>
    </button>
  );
}
