import "./wand-button.css";

/** Puts a scattered page in order. Floats over the page; on phones it sits just above the bottom bar. */
export function WandButton({ waving, onWave }: { waving: boolean; onWave: () => void }) {
  return (
    <button
      type="button"
      aria-label="Put it in order"
      data-tip="Put it in order"
      data-tip-side="top"
      disabled={waving}
      onClick={onWave}
      className="wand-button"
    >
      <svg aria-hidden viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g className="wand" stroke="currentColor" strokeWidth={3}>
          <path d="M6 38L27 17L31.5 21.5L10.5 42.5C8 44.5 4 40.5 6 38Z" />
          <path d="M22 22L26.5 26.5" />
        </g>
        <g fill="currentColor">
          <path className="spark" d="M37 3C37.6 8 39 9.5 44 10.5C39 11.5 37.6 13 37 18C36.4 13 35 11.5 30 10.5C35 9.5 36.4 8 37 3Z" />
          <path className="spark" d="M18 4C18.4 7 19.3 8 22.5 8.5C19.3 9 18.4 10 18 13C17.6 10 16.7 9 13.5 8.5C16.7 8 17.6 7 18 4Z" />
          <path className="spark" d="M40 26C40.4 29 41.3 30 44.5 30.5C41.3 31 40.4 32 40 35C39.6 32 38.7 31 35.5 30.5C38.7 30 39.6 29 40 26Z" />
        </g>
      </svg>
    </button>
  );
}
