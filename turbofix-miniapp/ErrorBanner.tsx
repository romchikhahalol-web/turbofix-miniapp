interface ErrorBannerProps {
  message: string
  onRetry?: () => void
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="mx-4 mt-2 rounded-[14px] bg-red-500/10 border border-red-500/30 p-4 animate-fade-in">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center mt-0.5">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path
              d="M6 4v3M6 8.5v.01"
              stroke="#f87171"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="6" cy="6" r="5" stroke="#f87171" strokeWidth="1.2" />
          </svg>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-red-400 mb-0.5">
            Не удалось отправить заявку
          </p>
          <p className="text-xs text-red-400/70 leading-relaxed">{message}</p>
        </div>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 w-full py-2.5 rounded-[10px] bg-red-500/15 border border-red-500/25
                     text-sm font-semibold text-red-400 hover:bg-red-500/20
                     active:scale-[0.98] transition-all duration-150"
        >
          Попробовать снова
        </button>
      )}
    </div>
  )
}
