import React from "react";
import { RefreshCw } from "lucide-react";
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Unexpected rendering error"
    };
  }
  componentDidCatch(error, info) {
    console.error("Application render error:", error, info.componentStack);
  }
  handleReload = () => {
    try {
      localStorage.removeItem("saree_sansar_cart");
      localStorage.removeItem("saree_sansar_wishlist");
    } catch {
    }
    window.location.href = "/";
  };
  render() {
    if (this.state.hasError) {
      return <div className="min-h-screen bg-[#FFF8EE] text-[#241B1D] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#D4AF37]/40 rounded-2xl p-8 text-center shadow-lg space-y-4">
            <h1 className="font-serif text-2xl font-bold text-[#641C32]">
              Maheshram Dewangan &amp; Bros.
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              Something interrupted the page display. Click below to refresh cleanly.
            </p>
            <button
        type="button"
        onClick={this.handleReload}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#641C32] hover:bg-[#3B101F] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
      >
              <RefreshCw className="w-4 h-4 text-[#D4AF37]" />
              <span>Reload Storefront</span>
            </button>
          </div>
        </div>;
    }
    return this.props.children;
  }
}
export default ErrorBoundary;
