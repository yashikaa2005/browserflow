import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { FileQuestion, ArrowLeft } from 'lucide-react';

export const NotFound = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-gray-200 p-6">
    <div className="bg-gray-900 border border-gray-800 p-8 rounded-xl max-w-md w-full shadow-2xl text-center">
      <div className="flex justify-center mb-6">
        <div className="p-4 bg-gray-800 rounded-full">
          <FileQuestion className="w-12 h-12 text-gray-400" />
        </div>
      </div>
      <h1 className="text-4xl font-bold mb-2 tracking-tight text-white">404</h1>
      <h2 className="text-xl font-medium mb-4 text-gray-300">Page Not Found</h2>
      <p className="text-gray-500 mb-8 text-sm">
        We couldn't find the page you're looking for. It might have been moved or deleted.
      </p>
      
      <Link 
        to={ROUTES.PUBLIC.LANDING} 
        className="inline-flex items-center justify-center px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Home
      </Link>
    </div>
  </div>
);
