import { Loader2 } from 'lucide-react';

export const LoadingScreen = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-gray-100">
    <div className="flex items-center space-x-3 mb-4">
      {/* Placeholder for BrowserFlow logo, using a styled text for now */}
      <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center font-bold text-white shadow-lg">
        BF
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">BrowserFlow</h1>
    </div>
    <div className="flex items-center space-x-2 text-gray-400">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span>Loading workspace...</span>
    </div>
  </div>
);
