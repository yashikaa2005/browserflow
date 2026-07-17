import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { Button } from '@/components/ui/button';
import { ArrowRight, Compass, History, Sparkles } from 'lucide-react';

export const Landing = () => {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col relative overflow-hidden">
      {/* Background gradients for premium feel */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-blue-900/20 to-transparent -z-10" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -z-10" />
      <div className="absolute top-1/3 right-1/4 w-[30rem] h-[30rem] bg-purple-600/10 rounded-full blur-3xl -z-10" />

      {/* Navbar */}
      <header className="flex items-center justify-between px-6 py-6 max-w-7xl w-full mx-auto">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
            BF
          </div>
          <span className="text-xl font-bold tracking-tight">BrowserFlow</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to={ROUTES.PUBLIC.LOGIN} className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
            Log in
          </Link>
          <Link to={ROUTES.PUBLIC.REGISTER}>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-4xl mx-auto mt-12 md:mt-0">
        <div className="inline-flex items-center space-x-2 bg-gray-900/50 border border-gray-800 rounded-full px-4 py-1.5 mb-8 backdrop-blur-sm">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span className="text-sm font-medium text-gray-300">Transform your history into decisions</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-gradient-to-br from-white to-gray-500 bg-clip-text text-transparent leading-tight">
          Don't just browse. <br className="hidden md:block" />
          Make decisions.
        </h1>
        
        <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl leading-relaxed">
          BrowserFlow automatically organizes your chaotic browser history into linear, comprehensive research journeys so you can buy, plan, and decide with confidence.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <Link to={ROUTES.PUBLIC.REGISTER}>
            <Button size="lg" className="h-14 px-8 text-lg bg-white text-gray-950 hover:bg-gray-200 rounded-full font-medium">
              Start Your Journey
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>

        {/* Abstract Browser Animation Placeholder */}
        <div className="mt-20 w-full max-w-3xl relative">
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 to-transparent z-10 h-full" />
          <div className="border border-gray-800 rounded-t-2xl bg-gray-900 overflow-hidden shadow-2xl shadow-blue-900/20 aspect-video flex flex-col">
            <div className="h-10 bg-gray-950 border-b border-gray-800 flex items-center px-4 space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/50" />
            </div>
            <div className="flex-1 p-8 flex items-center justify-center relative">
              {/* Concept Visualization */}
              <div className="flex items-center space-x-8 animate-pulse text-gray-500">
                <History className="w-12 h-12" />
                <ArrowRight className="w-8 h-8" />
                <Compass className="w-16 h-16 text-blue-500" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
