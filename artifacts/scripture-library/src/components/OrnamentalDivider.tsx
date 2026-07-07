import React from "react";

export function OrnamentalDivider({ className }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center py-8 opacity-60 ${className || ""}`}>
      <div className="h-px w-24 bg-gradient-to-r from-transparent via-border to-transparent"></div>
      <div className="mx-4 text-primary">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L13 10L21 12L13 14L12 22L11 14L3 12L11 10L12 2Z" fill="currentColor" />
        </svg>
      </div>
      <div className="h-px w-24 bg-gradient-to-l from-transparent via-border to-transparent"></div>
    </div>
  );
}
