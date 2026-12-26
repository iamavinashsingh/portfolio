const ICON_PATHS = {
  "ri-arrow-right-up-line": (
    <path d="M7 17L17 7M17 7H8M17 7V16" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  ),
  "ri-arrow-down-line": (
    <path d="M12 5V19M12 19L6 13M12 19L18 13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  ),
  "ri-arrow-left-line": (
    <path d="M19 12H5M5 12L11 6M5 12L11 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  ),
  "ri-arrow-up-line": (
    <path d="M12 19V5M12 5L6 11M12 5L18 11" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  ),
  "ri-code-s-slash-line": (
    <path d="M8.5 8L4 12L8.5 16M15.5 8L20 12L15.5 16M13.5 6L10.5 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  ),
  "ri-server-line": (
    <>
      <rect x="4" y="4" width="16" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
      <rect x="4" y="14" width="16" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="8" cy="7" r="1" fill="currentColor" />
      <circle cx="8" cy="17" r="1" fill="currentColor" />
    </>
  ),
  "ri-brain-line": (
    <>
      <path d="M9.5 4.5C7.6 4.5 6 6 6 7.8C4.8 8.3 4 9.5 4 10.9C4 12.1 4.6 13.1 5.5 13.7C5.2 14.3 5 14.9 5 15.6C5 17.5 6.6 19 8.5 19H12V4.5H9.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14.5 4.5C16.4 4.5 18 6 18 7.8C19.2 8.3 20 9.5 20 10.9C20 12.1 19.4 13.1 18.5 13.7C18.8 14.3 19 14.9 19 15.6C19 17.5 17.4 19 15.5 19H12V4.5H14.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </>
  ),
  "ri-cloud-line": (
    <path d="M7.5 18H17C19.2 18 21 16.3 21 14.2C21 12.3 19.6 10.7 17.7 10.4C17.2 7.4 14.6 5.2 11.5 5.2C8.1 5.2 5.4 7.8 5.2 11.1C3.9 11.6 3 12.9 3 14.5C3 16.4 4.6 18 6.5 18H7.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
  ),
  "ri-global-line": (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
      <ellipse cx="12" cy="12" rx="3.8" ry="8.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 9.2H20M4 14.8H20" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  "ri-github-line": (
    <path d="M12 2.5C6.75 2.5 2.5 6.75 2.5 12C2.5 16.2 5.22 19.76 9 21.02C9.47 21.11 9.65 20.82 9.65 20.57C9.65 20.34 9.64 19.57 9.64 18.75C7.25 19.27 6.63 17.74 6.44 17.2C6.33 16.92 5.87 16.06 5.47 15.83C5.14 15.65 4.66 15.2 5.46 15.19C6.21 15.18 6.75 15.88 6.93 16.17C7.79 17.61 9.16 17.21 9.71 16.96C9.79 16.34 10.04 15.92 10.31 15.68C8.19 15.44 5.98 14.62 5.98 10.97C5.98 9.93 6.35 9.07 6.96 8.4C6.86 8.16 6.53 7.19 7.05 5.88C7.05 5.88 7.85 5.62 9.67 6.85C10.43 6.64 11.24 6.53 12.05 6.53C12.86 6.53 13.67 6.64 14.43 6.85C16.25 5.62 17.05 5.88 17.05 5.88C17.57 7.19 17.24 8.16 17.14 8.4C17.75 9.07 18.12 9.92 18.12 10.97C18.12 14.63 15.9 15.44 13.78 15.68C14.12 15.98 14.42 16.55 14.42 17.44C14.42 18.71 14.41 19.74 14.41 20.57C14.41 20.82 14.59 21.12 15.06 21.02C18.84 19.76 21.5 16.2 21.5 12C21.5 6.75 17.25 2.5 12 2.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
  ),
  "ri-send-plane-fill": (
    <path d="M21 3L3 10.5L10.3 13.7L13.5 21L21 3Z" fill="currentColor" />
  ),
};

const Icon = ({ name, className = "", ...props }) => {
  const path = ICON_PATHS[name];
  if (!path) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`inline-block w-[1em] h-[1em] shrink-0 ${className}`}
      {...props}
    >
      {path}
    </svg>
  );
};

export default Icon;
