import Magnetic from "../ui/Magnetic";

const Button = ({
  label = "Button",
  href,
  download,
  variant = "filled",
  onClick,
  icon = null,
  className = "",
}) => {
  const baseClasses =
    "group relative inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-xs font-bold tracking-widest uppercase overflow-hidden transition-colors duration-300 ease-out";

  const variants = {
    filled:
      "bg-white text-black border border-white hover:bg-neutral-200",
    outline:
      "border border-white/30 text-white hover:border-white hover:bg-white hover:text-black",
  };

  const Tag = href ? "a" : "button";
  const isExternal = href?.startsWith("http");

  return (
    <Magnetic strength={0.22}>
      <Tag
        type={href ? undefined : "button"}
        href={href}
        download={download}
        onClick={onClick}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className={`${baseClasses} ${variants[variant]} ${className}`}
        data-cursor-pointer
      >
        <span>{label}</span>
        {icon && <span className="inline-flex items-center">{icon}</span>}
      </Tag>
    </Magnetic>
  );
};

export default Button;
