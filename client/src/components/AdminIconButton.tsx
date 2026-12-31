export const AdminIconButton = ({
  setShowSettings,
  showSettings,
}: {
  setShowSettings: (value: boolean) => void;
  showSettings: boolean;
}) => (
  <button
    type="button"
    className="tg-icon-btn"
    aria-label={showSettings ? "Back to game" : "Admin settings"}
    onClick={() => setShowSettings(!showSettings)}
  >
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
    >
      {showSettings ? (
        <path d="M5 5l14 14M19 5L5 19" />
      ) : (
        <>
          <path d="M3 7h10M19 7h2M3 17h2M11 17h10" />
          <circle cx="16" cy="7" r="3" />
          <circle cx="8" cy="17" r="3" />
        </>
      )}
    </svg>
  </button>
);

export default AdminIconButton;
