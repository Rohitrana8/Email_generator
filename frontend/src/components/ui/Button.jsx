export function Button({ children, className = "", disabled, loading, onClick, type = "button", ...props }) {
  return (
    <button
      type={type}
      className={`btn ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading ? "Please wait..." : children}
    </button>
  );
}