// Pen-drawn like the month doodles, on a 24 x 24 grid.
const ICONS = {
  back: "M20 12C15 11.500 10 12.500 4.500 12 M10.500 5.500C8.500 8 6.500 10 4.500 12C6.500 14 8.500 16 10.500 18.500",
  check: "M4.500 13C6.500 14.500 8 16.500 9.500 19C12 13 15.500 8.500 20 5",
  down: "M6 9.500C8 11.500 10 13.500 12 15C14 13.500 16 11.500 18 9.500",
  list: "M9.500 6H20 M9.500 12H19.500 M9.500 18H20 M4.500 6H5 M4.500 12H5 M4.500 18H5",
  undo: "M8.500 4.500C7 6.500 5.500 8 4 9.500C5.500 11 7 12.500 8.500 14.500 M4 9.500H14C21.500 9.500 21.500 19 14 19H9",
  redo: "M15.500 4.500C17 6.500 18.500 8 20 9.500C18.500 11 17 12.500 15.500 14.500 M20 9.500H10C2.500 9.500 2.500 19 10 19H15",
  marker: "M9 13.500L16.500 3.500L20.500 6.500L13 16.500Z M9 13.500L7.500 17.500L13 16.500",
};

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-5">
      <path
        d={ICONS[name]}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
