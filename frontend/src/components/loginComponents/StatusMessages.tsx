export const LoadingState = () => (
  <div className="mt-6 text-center">
    <div className="inline-flex items-center px-4 py-2 text-blue-600">
      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></div>
      Signing you in...
    </div>
  </div>
);

export const SuccessMessage = () => (
  <div className="mt-6 p-4 bg-green-100 border border-green-300 rounded-lg">
    <div className="flex items-center">
      <div className="text-green-600 text-xl mr-3">✅</div>
      <div className="text-green-800">
        <div className="font-semibold">Welcome back!</div>
        <div className="text-sm">Redirecting to your dashboard...</div>
      </div>
    </div>
  </div>
);

interface ErrorMessageProps {
  message?: string;
}

export const ErrorMessage = ({ message }: ErrorMessageProps) => (
  <div className="mt-6 p-4 bg-red-100 border border-red-300 rounded-lg">
    <div className="flex items-center">
      <div className="text-red-600 text-xl mr-3">❌</div>
      <div className="text-red-800">
        <div className="font-semibold">Login failed</div>
        <div className="text-sm">{message || 'Please check your email and password'}</div>
      </div>
    </div>
  </div>
);