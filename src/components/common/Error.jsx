export default function Error({ message, onRetry }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md">
        <p className="text-red-600 mb-2">{message}</p>
        {onRetry && (
          <button 
            onClick={onRetry} 
            className="mt-2 text-red-600 underline text-sm font-medium hover:text-red-700"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
