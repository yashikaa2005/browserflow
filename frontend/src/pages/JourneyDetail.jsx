import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { journeyService } from '../services/journeyService';
import { decisionService } from '../services/decisionService';
import { aiService } from '../services/aiService';
import { noteService } from '../services/noteService';
import { RecordDecisionModal } from '../components/RecordDecisionModal';
import { Skeleton } from '../components/Skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Compass,
  ArrowLeft,
  Clock,
  CheckCircle2,
  Pause,
  Play,
  Brain,
  Award,
  BookOpen,
  Highlighter,
  MessageSquare,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { ROUTES } from '../constants/routes';

export const JourneyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState({});
  const [aiSummary, setAiSummary] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);
  
  // Replay simulator state
  const [isReplaying, setIsReplaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1); // 0.5x, 1x, 2x, 4x
  const [activeNodeId, setActiveNodeId] = useState(null);
  const replayTimerRef = useRef(null);

  // Queries
  const { data: journeyData, isLoading: loadingJourney, error: journeyError } = useQuery({
    queryKey: ['journey', id],
    queryFn: () => journeyService.getJourney(id),
  });

  const isResearching = journeyData?.journey?.status === 'Researching';

  const { data: timelineSessions = [], isLoading: loadingTimeline } = useQuery({
    queryKey: ['timeline', id],
    queryFn: () => journeyService.getTimeline(id),
    refetchInterval: isResearching ? 5000 : false,
  });

  const { data: decision, isLoading: loadingDecision } = useQuery({
    queryKey: ['decision', id],
    queryFn: () => decisionService.getDecision(id),
  });

  const { data: stuckCheck } = useQuery({
    queryKey: ['stuckCheck', id],
    queryFn: () => aiService.getStuckStatus(id),
    enabled: !!journeyData && journeyData.journey.status === 'Researching',
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ status }) => journeyService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['journey', id]);
      queryClient.invalidateQueries(['journeys']);
    },
  });

  // Collect all page visits flat list for replay
  const flatVisits = useMemo(() => {
    return timelineSessions.reduce((acc, session) => {
      return [...acc, ...session.pages];
    }, []);
  }, [timelineSessions]);

  // Replay Effect
  useEffect(() => {
    if (!isReplaying) {
      if (replayTimerRef.current) {
        clearInterval(replayTimerRef.current);
        replayTimerRef.current = null;
      }
      return;
    }

    const intervalMs = (2000 / replaySpeed);
    let currentIndex = flatVisits.findIndex(v => v._id === activeNodeId);
    
    // If we are at the end, or didn't start yet, start from index 0
    if (currentIndex === -1 || currentIndex === flatVisits.length - 1) {
      currentIndex = 0;
      setActiveNodeId(flatVisits[0]?._id);
      setExpandedNodes(prev => ({ ...prev, [flatVisits[0]?._id]: true }));
    }

    replayTimerRef.current = setInterval(() => {
      currentIndex += 1;
      if (currentIndex < flatVisits.length) {
        const nextNode = flatVisits[currentIndex];
        setActiveNodeId(nextNode._id);
        setExpandedNodes(prev => ({ ...prev, [nextNode._id]: true }));
        const element = document.getElementById(`node-${nextNode._id}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } else {
        clearInterval(replayTimerRef.current);
        replayTimerRef.current = null;
        setIsReplaying(false);
      }
    }, intervalMs);

    return () => {
      if (replayTimerRef.current) {
        clearInterval(replayTimerRef.current);
        replayTimerRef.current = null;
      }
    };
  }, [isReplaying, replaySpeed, flatVisits]);

  const handleGenerateAiSummary = async () => {
    setGeneratingAi(true);
    try {
      const summary = await aiService.getJourneySummary(id);
      setAiSummary(summary);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await noteService.deleteNote(noteId);
      queryClient.invalidateQueries(['timeline', id]);
      queryClient.invalidateQueries(['journey', id]); // Recompute score
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (nodeId) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  if (loadingJourney || loadingTimeline || loadingDecision) {
    return (
      <div className="max-w-5xl mx-auto py-8 px-4 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (journeyError || !journeyData) {
    return (
      <div className="max-w-5xl mx-auto py-8 px-4 text-center text-red-500">
        Journey not found or failed to load.
      </div>
    );
  }

  const { journey } = journeyData;

  // Stats calculation
  const totalPages = flatVisits.length;
  const totalNotes = flatVisits.reduce((acc, v) => acc + (v.notes?.length || 0), 0);
  const totalHighlights = flatVisits.reduce((acc, v) => acc + (v.highlights?.length || 0), 0);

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
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-8 text-gray-100">
      {/* Back button */}
      <Link 
        to={ROUTES.PROTECTED.DASHBOARD} 
        className="inline-flex items-center text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Link>

      {/* Stuck Alert Banner */}
      {stuckCheck && stuckCheck.stuck && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-start space-x-3 text-yellow-500">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-sm">AI Assist: stuck detection</h4>
            <p className="text-sm text-yellow-500/80 mt-1">{stuckCheck.message}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-gray-900 border border-gray-800 p-6 rounded-2xl">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/20">
              {getTemplateLabel(journey.template)}
            </Badge>
            <Badge className="bg-gray-800 text-gray-300 border border-gray-700">
              Status: {journey.status}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white truncate">{journey.name}</h1>
          <p className="text-sm text-gray-500">
            Started {format(new Date(journey.createdAt), 'MMM dd, yyyy')} • Updated {formatDistanceToNow(new Date(journey.updatedAt), { addSuffix: true })}
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {journey.status === 'Researching' ? (
            <>
              <Button 
                variant="outline"
                onClick={() => updateStatusMutation.mutate({ status: 'Paused' })}
                className="bg-transparent border-gray-700 hover:bg-gray-800 text-gray-300 hover:text-white"
              >
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </Button>
              <Button 
                onClick={() => setIsDecisionModalOpen(true)}
                className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Record Decision
              </Button>
            </>
          ) : journey.status === 'Paused' ? (
            <>
              <Button 
                onClick={() => updateStatusMutation.mutate({ status: 'Researching' })}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Play className="w-4 h-4 mr-2" />
                Resume
              </Button>
              <Button 
                onClick={() => setIsDecisionModalOpen(true)}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Record Decision
              </Button>
            </>
          ) : (
            <Button 
              onClick={() => setIsDecisionModalOpen(true)}
              className="bg-gray-850 border border-gray-750 text-white hover:bg-gray-800"
            >
              Modify Decision
            </Button>
          )}
        </div>
      </div>

      {/* Research Progress Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="pt-6 flex items-center space-x-4">
            <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Journey Score</p>
              <h3 className="text-2xl font-bold text-white mt-1">{journey.score}/100</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="pt-6 flex items-center space-x-4">
            <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Pages Visited</p>
              <h3 className="text-2xl font-bold text-white mt-1">{totalPages}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="pt-6 flex items-center space-x-4">
            <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Notes Taken</p>
              <h3 className="text-2xl font-bold text-white mt-1">{totalNotes}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="pt-6 flex items-center space-x-4">
            <div className="p-3 bg-amber-500/10 rounded-lg text-amber-400">
              <Highlighter className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Highlights</p>
              <h3 className="text-2xl font-bold text-white mt-1">{totalHighlights}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Replay Controls & Timeline */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="border-b border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <CardTitle className="text-lg">Research Timeline</CardTitle>
            <CardDescription className="text-gray-400">Replay your browsing sessions sequentially</CardDescription>
          </div>
          
          {/* Replay controller */}
          <div className="flex items-center space-x-2 bg-gray-950 border border-gray-850 p-1.5 rounded-lg">
            <Button
              size="icon-sm"
              variant={isReplaying ? "default" : "ghost"}
              onClick={() => setIsReplaying(!isReplaying)}
              className={isReplaying ? "bg-blue-600 hover:bg-blue-700 text-white" : "text-gray-400 hover:text-white"}
              title={isReplaying ? "Pause Replay" : "Play Replay Simulation"}
              disabled={totalPages === 0}
            >
              {isReplaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            
            <div className="h-4 w-px bg-gray-800" />
            
            {/* Speed selectors */}
            {[0.5, 1, 2, 4].map(speed => (
              <button
                key={speed}
                onClick={() => setReplaySpeed(speed)}
                className={`text-xs font-semibold px-2 py-1 rounded transition-colors ${
                  replaySpeed === speed 
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' 
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="p-6 relative max-h-[600px] overflow-y-auto">
          {timelineSessions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Compass className="w-12 h-12 mx-auto mb-4 stroke-1" />
              <p>No browsing history captured yet for this journey.</p>
              <p className="text-sm mt-1">Use the Chrome extension to record your web sessions.</p>
            </div>
          ) : (
            <div className="space-y-8 relative">
              {/* Central vertical line */}
              <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-gray-800 -z-10" />

              {timelineSessions.map((sessionData, sIdx) => (
                <div key={sessionData.session._id} className="space-y-4">
                  {/* Session Header Node */}
                  <div className="flex items-center space-x-4 pl-3">
                    <div className="w-6 h-6 rounded-full bg-blue-900 border-4 border-gray-950 flex items-center justify-center" />
                    <div className="bg-gray-950 border border-gray-850 px-3 py-1 rounded-lg text-xs font-semibold text-blue-400">
                      Session #{sessionData.session.sessionNumber} • {format(new Date(sessionData.session.createdAt), 'MMM dd, h:mm a')}
                    </div>
                  </div>

                  {/* Session Page Visits flat list */}
                  <div className="space-y-4 pl-8">
                    {sessionData.pages.map((page, pIdx) => {
                      const isActive = activeNodeId === page._id;
                      const isExpanded = !!expandedNodes[page._id];
                      const domain = new URL(page.url).hostname.replace('www.', '');

                      return (
                        <div 
                          key={page._id} 
                          id={`node-${page._id}`}
                          className={`relative border rounded-xl p-4 transition-all duration-300 ${
                            isActive 
                              ? 'bg-blue-600/10 border-blue-500 ring-1 ring-blue-500' 
                              : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1 min-w-0 cursor-pointer" onClick={() => toggleExpand(page._id)}>
                              <div className="flex items-center space-x-2 text-xs text-gray-500">
                                <span className="font-semibold text-blue-400/80">{domain}</span>
                                <span>•</span>
                                <span>{format(new Date(page.visitedAt), 'h:mm a')}</span>
                              </div>
                              <h4 className="font-medium text-gray-200 truncate pr-6 hover:text-white transition-colors">
                                {page.title || page.url}
                              </h4>
                            </div>

                            <div className="flex items-center space-x-2 flex-shrink-0">
                              <a 
                                href={page.url} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-gray-500 hover:text-gray-200 p-1"
                                title="Open original tab"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                              <button 
                                onClick={() => toggleExpand(page._id)}
                                className="text-gray-500 hover:text-gray-200 p-1"
                              >
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          {/* Expanded content (Notes, Highlights, URLs) */}
                          {isExpanded && (
                            <div className="mt-4 pt-4 border-t border-gray-800 space-y-4 text-sm text-gray-300">
                              <div>
                                <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-1">Source URL</span>
                                <a 
                                  href={page.url} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className="text-blue-400 hover:underline break-all animate-fade-in"
                                >
                                  {page.url}
                                </a>
                              </div>

                              {/* Highlights */}
                              {page.highlights?.length > 0 && (
                                <div className="space-y-2">
                                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">Captured Highlights</span>
                                  {page.highlights.map(hl => (
                                    <div 
                                      key={hl._id} 
                                      className={`p-3 rounded-lg border leading-relaxed text-gray-200 ${
                                        hl.color === 'green' ? 'bg-green-500/10 border-green-500/20 text-green-300' :
                                        hl.color === 'blue' ? 'bg-blue-500/10 border-blue-500/20 text-blue-300' :
                                        hl.color === 'pink' ? 'bg-pink-500/10 border-pink-500/20 text-pink-300' :
                                        'bg-yellow-500/10 border-yellow-500/20 text-yellow-300'
                                      }`}
                                    >
                                      "{hl.text}"
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Notes & note taking */}
                              <div className="space-y-2">
                                <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">Page Notes</span>
                                {page.notes?.map(note => (
                                  <div key={note._id} className="flex justify-between items-start gap-2 p-3 bg-gray-950 border border-gray-850 rounded-lg text-gray-300 group/note">
                                    <span className="flex-1 whitespace-pre-wrap">{note.content}</span>
                                    <button 
                                      onClick={() => handleDeleteNote(note._id)} 
                                      className="text-gray-500 hover:text-red-400 p-0.5 opacity-0 group-hover/note:opacity-100 transition-opacity"
                                      title="Delete note"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                                
                                <AddNoteForm 
                                  journeyId={journey._id} 
                                  pageVisitId={page._id} 
                                  onSuccess={() => {
                                    queryClient.invalidateQueries(['timeline', id]);
                                    queryClient.invalidateQueries(['journey', id]); // Recompute score
                                  }} 
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dynamic Milestones Section */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg">Key Milestones</CardTitle>
          <CardDescription className="text-gray-400">Important milestones captured along this journey</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Dynamic first milestone: Started */}
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-blue-600/10 border border-blue-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Compass className="w-3 h-3 text-blue-400" />
              </div>
              <div>
                <h5 className="font-semibold text-sm text-gray-200">Journey Initiated</h5>
                <p className="text-xs text-gray-500 mt-0.5">{format(new Date(journey.createdAt), 'MMM dd, yyyy h:mm a')}</p>
              </div>
            </div>

            {/* Note milestones */}
            {flatVisits.filter(v => v.notes?.length > 0).map(v => (
              <div key={`ms-note-${v._id}`} className="flex items-start space-x-3">
                <div className="w-5 h-5 rounded-full bg-emerald-600/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MessageSquare className="w-3 h-3 text-emerald-400" />
                </div>
                <div>
                  <h5 className="font-semibold text-sm text-gray-200">Research Note added</h5>
                  <p className="text-xs text-gray-400 truncate max-w-lg mt-0.5">"{v.notes[0].content}"</p>
                  <p className="text-xs text-gray-500 mt-1">Visit to {new URL(v.url).hostname}</p>
                </div>
              </div>
            ))}

            {/* Decision snapshot milestone */}
            {decision && (
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 rounded-full bg-green-600/10 border border-green-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3 h-3 text-green-400" />
                </div>
                <div>
                  <h5 className="font-semibold text-sm text-gray-200">Decision Snapshot Documented</h5>
                  <p className="text-xs text-green-400 font-medium mt-0.5">Chose: {decision.chosenItem}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{format(new Date(decision.createdAt), 'MMM dd, yyyy h:mm a')}</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Decision Snapshot Display */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle className="text-lg">Decision Snapshot</CardTitle>
            <CardDescription className="text-gray-400">Final choices and trade-off rationales</CardDescription>
          </div>
          {decision && (
            <Button 
              variant="outline"
              onClick={() => setIsDecisionModalOpen(true)}
              className="bg-transparent border-gray-700 hover:bg-gray-800 text-gray-300 hover:text-white"
            >
              Edit Decision
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-6">
          {!decision ? (
            <div className="text-center py-8 text-gray-500">
              <p>No decision recorded yet.</p>
              <Button 
                onClick={() => setIsDecisionModalOpen(true)} 
                className="mt-4 bg-green-600 hover:bg-green-700 text-white rounded-lg"
              >
                Record final decision
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-1">Final Choice</span>
                  <p className="text-lg font-bold text-white">{decision.chosenItem}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-1">Price Paid / Quoted</span>
                  <p className="text-lg font-semibold text-gray-200">{decision.price || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-1">Decision Confidence</span>
                  <p className="text-lg font-semibold text-green-400">{decision.confidence}% Confident</p>
                </div>
              </div>

              {decision.alternatives?.length > 0 && (
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-2">Alternatives Considered</span>
                  <div className="flex flex-wrap gap-2">
                    {decision.alternatives.map((alt, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-950 border border-gray-850 text-gray-300">
                        {alt}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {decision.reason && (
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-1">Reasoning & Criteria</span>
                  <p className="bg-gray-950 border border-gray-850 p-4 rounded-xl text-sm leading-relaxed text-gray-300">
                    {decision.reason}
                  </p>
                </div>
              )}

              {decision.userNotes && (
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-1">Additional Notes</span>
                  <p className="text-sm text-gray-400 bg-gray-950/40 p-4 rounded-xl border border-gray-850/50">
                    {decision.userNotes}
                  </p>
                </div>
              )}

              {decision.purchaseLink && (
                <div>
                  <a 
                    href={decision.purchaseLink} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="inline-flex items-center text-sm text-blue-400 hover:underline"
                  >
                    View Purchase Link
                    <ExternalLink className="w-4 h-4 ml-1.5" />
                  </a>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Summary Section */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle className="text-lg flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-blue-500 animate-pulse" />
              AI Research Summary
            </CardTitle>
            <CardDescription className="text-gray-400">Generate a unified summary of your research patterns</CardDescription>
          </div>
          <Button 
            onClick={handleGenerateAiSummary} 
            disabled={generatingAi || totalPages === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg shadow-blue-600/20"
          >
            {generatingAi ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 mr-2" />
                Analyze Journey
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="p-6">
          {aiSummary ? (
            <div className="bg-gray-950 border border-gray-850 p-6 rounded-xl text-sm leading-relaxed text-gray-300 space-y-4 whitespace-pre-wrap">
              {aiSummary}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <p>No summary generated yet. Click "Analyze Journey" to synthetically cluster your research notes and findings.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <RecordDecisionModal 
        isOpen={isDecisionModalOpen} 
        onOpenChange={setIsDecisionModalOpen} 
        journeyId={id}
        existingDecision={decision}
      />
    </div>
  );
};

const AddNoteForm = ({ journeyId, pageVisitId, onSuccess }) => {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setIsSubmitting(true);
    try {
      await noteService.createNote({ journeyId, pageVisitId, content });
      setContent('');
      onSuccess();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mt-2">
      <Input
        placeholder="Add a research note..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="bg-gray-950 border-gray-800 h-8 text-xs py-1"
      />
      <Button 
        type="submit" 
        disabled={isSubmitting || !content.trim()} 
        className="bg-blue-600 hover:bg-blue-700 text-white h-8 text-xs px-3 rounded-lg"
      >
        {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Add'}
      </Button>
    </form>
  );
};
