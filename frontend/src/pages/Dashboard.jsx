import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { journeyService } from '../services/journeyService';
import { CreateJourneyModal } from '../components/CreateJourneyModal';
import { Skeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Compass, Clock, CheckCircle2, ChevronRight, PauseCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ROUTES } from '../constants/routes';

export const Dashboard = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [greeting, setGreeting] = useState('Good Evening');
  const navigate = useNavigate();

  useEffect(() => {
    const hrs = new Date().getHours();
    if (hrs < 12) setGreeting('Good Morning');
    else if (hrs < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  const { data: journeys = [], isLoading, error } = useQuery({
    queryKey: ['journeys'],
    queryFn: () => journeyService.getJourneys(),
  });

  const activeStatuses = ['Researching', 'Comparing', 'Shortlisted'];
  const activeJourneys = journeys.filter(j => activeStatuses.includes(j.status));
  const pausedJourneys = journeys.filter(j => j.status === 'Paused');
  const completedJourneys = journeys.filter(j => ['Completed', 'Purchased'].includes(j.status));

  if (error) {
    return (
      <div className="p-8 text-center text-red-500 bg-gray-950 min-h-screen flex items-center justify-center">
        <div>
          <h2 className="text-xl font-bold mb-2">Error Loading Journeys</h2>
          <p className="text-gray-400 mb-4">{error.message || 'Failed to load journeys. Please try again.'}</p>
          <Button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-700 text-white">
            Reload Page
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-8 text-gray-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{greeting}</h1>
          <p className="text-gray-400 mt-1">Track your decisions and research journeys</p>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Journey
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : journeys.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No journeys yet"
          description="Start tracking your first decision or research project by creating a journey."
          action={
            <Button onClick={() => setIsModalOpen(true)} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6">
              Create your first journey
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {activeJourneys.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-200 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-blue-500" />
                Active Journeys
              </h2>
              <div className="grid gap-3">
                {activeJourneys.map(journey => (
                  <JourneyCard 
                    key={journey._id} 
                    journey={journey} 
                    onClick={() => navigate(ROUTES.PROTECTED.JOURNEY_DETAIL.replace(':id', journey._id))}
                  />
                ))}
              </div>
            </div>
          )}

          {pausedJourneys.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-200 flex items-center">
                <PauseCircle className="w-5 h-5 mr-2 text-yellow-500" />
                Paused
              </h2>
              <div className="grid gap-3">
                {pausedJourneys.map(journey => (
                  <JourneyCard 
                    key={journey._id} 
                    journey={journey} 
                    onClick={() => navigate(ROUTES.PROTECTED.JOURNEY_DETAIL.replace(':id', journey._id))}
                  />
                ))}
              </div>
            </div>
          )}

          {completedJourneys.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-200 flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2 text-green-500" />
                Completed
              </h2>
              <div className="grid gap-3">
                {completedJourneys.map(journey => (
                  <JourneyCard 
                    key={journey._id} 
                    journey={journey} 
                    onClick={() => navigate(ROUTES.PROTECTED.JOURNEY_DETAIL.replace(':id', journey._id))}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <CreateJourneyModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
      />
    </div>
  );
};

const JourneyCard = ({ journey, onClick }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Researching':
        return <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/20">Researching</Badge>;
      case 'Comparing':
        return <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20">Comparing</Badge>;
      case 'Shortlisted':
        return <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">Shortlisted</Badge>;
      case 'Paused':
        return <Badge className="bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">Paused</Badge>;
      case 'Completed':
      case 'Purchased':
        return <Badge className="bg-green-500/10 text-green-400 border border-green-500/20">Completed</Badge>;
      default:
        return <Badge className="bg-gray-500/10 text-gray-400 border border-gray-500/20">{status}</Badge>;
    }
  };

  const getTemplateLabel = (template) => {
    const labels = {
      custom: 'Custom Journey',
      buy_product: 'Buy Product / Appliance',
      housing_search: 'Housing Search',
      trip_plan: 'Trip / Travel Planning',
      career_education: 'Career / Education Decision',
      entertainment_plan: 'Entertainment / Leisure Plan',
    };
    return labels[template] || 'Custom';
  };

  return (
    <Card 
      onClick={onClick}
      className="bg-gray-900 border-gray-800 hover:border-gray-700 hover:bg-gray-800/40 transition-all cursor-pointer group rounded-xl shadow-md"
    >
      <CardContent className="p-4 sm:p-5 flex items-center justify-between">
        <div className="flex items-center space-x-4 min-w-0">
          <div className="p-3 bg-gray-800 rounded-lg group-hover:bg-gray-700 transition-colors">
            <Compass className="w-6 h-6 text-gray-400 group-hover:text-blue-400 transition-colors" />
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-medium text-gray-100 truncate group-hover:text-white transition-colors">{journey.name}</h3>
            <div className="flex items-center space-x-3 mt-1 text-sm text-gray-500">
              <span>{getTemplateLabel(journey.template)}</span>
              <span>•</span>
              <span>Updated {formatDistanceToNow(new Date(journey.updatedAt), { addSuffix: true })}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 flex-shrink-0">
          {getStatusBadge(journey.status)}
          <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-gray-300 transition-colors" />
        </div>
      </CardContent>
    </Card>
  );
};
