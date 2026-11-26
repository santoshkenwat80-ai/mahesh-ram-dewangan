export const Button = ({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  className = "",
  disabled,
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none whitespace-nowrap shrink-0 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] disabled:hover:translate-y-0";
  const sizeStyles = {
    sm: "text-xs px-3 py-1.5 rounded-lg min-h-[36px]",
    md: "text-sm px-4 py-2 rounded-lg min-h-[42px]",
    lg: "text-base px-6 py-3 rounded-xl min-h-[48px]"
  };
  const variantStyles = {
    primary: "bg-[#641C32] text-white hover:bg-[#3B101F] focus-visible:ring-[#D4AF37] shadow-sm btn-luxury-shimmer border border-[#D4AF37]/30",
    luxury: "bg-gradient-to-r from-[#641C32] to-[#3B101F] text-[#FFF8EE] hover:from-[#7A233E] hover:to-[#4A1426] focus-visible:ring-[#D4AF37] shadow-md btn-luxury-shimmer border border-[#D4AF37]/60",
    secondary: "bg-[#FFF8EE] text-[#3B101F] hover:bg-[#F5E8D3] border border-[#D4AF37]/50 focus-visible:ring-[#D4AF37]",
    outline: "border border-[#D4AF37]/60 text-[#241B1D] bg-white hover:bg-[#FFF8EE] hover:border-[#641C32] hover:text-[#641C32] focus-visible:ring-[#641C32]",
    ghost: "text-[#241B1D] bg-transparent hover:bg-[#FFF8EE] hover:text-[#641C32] focus-visible:ring-[#D4AF37]",
    danger: "bg-rose-700 text-white hover:bg-rose-800 focus-visible:ring-rose-500 shadow-sm"
  };
  return <button
    className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    disabled={disabled || isLoading}
    {...props}
  >
      {isLoading ? <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
    className="opacity-75"
    fill="currentColor"
    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
  />
          </svg>
          <span>Processing...</span>
        </span> : children}
    </button>;
};
