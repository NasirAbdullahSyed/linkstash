"use client";

interface ToastProps {
  message: string;
  type: "success" | "error";
}

export function Toast({ message, type }: ToastProps) {
  return (
    <div className="toast">
      <div
        className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium shadow-lg ${
          type === "success"
            ? "bg-success/15 border-success/30 text-success"
            : "bg-danger/15 border-danger/30 text-danger"
        }`}
      >
        {type === "success" ? (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        )}
        {message}
      </div>
    </div>
  );
}
