/**
 * Kinetic two-layer vertical text roll link/button with optional diagonal arrow dart.
 */
const RollLink = ({
  label,
  href,
  onClick,
  external = false,
  arrow = false,
  arrowUp = false,
  className = "",
  cursorLabel,
}) => {
  const Tag = href ? "a" : "button";

  const content = (
    <>
      <span className="roll-track">
        <span className="roll-primary">{label}</span>
        <span className="roll-clone" aria-hidden="true">
          {label}
        </span>
      </span>
      {arrow && (
        <i
          className="ri-arrow-right-up-line arrow-icon ml-1.5"
          aria-hidden="true"
        />
      )}
      {arrowUp && (
        <i
          className="ri-arrow-up-line ml-1.5 transition-transform duration-300 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      )}
    </>
  );

  return (
    <Tag
      type={href ? undefined : "button"}
      href={href}
      onClick={onClick}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`roll-link arrow-hover group ${className}`}
      data-cursor-pointer={cursorLabel ? undefined : true}
      data-cursor-label={cursorLabel || undefined}
    >
      {content}
    </Tag>
  );
};

export default RollLink;
