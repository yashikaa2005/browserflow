import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { decisionService } from '../services/decisionService';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Plus, Trash2 } from 'lucide-react';

export const RecordDecisionModal = ({ isOpen, onOpenChange, journeyId, existingDecision }) => {
  const [chosenItem, setChosenItem] = useState('');
  const [alternatives, setAlternatives] = useState([]);
  const [newAlternative, setNewAlternative] = useState('');
  const [reason, setReason] = useState('');
  const [price, setPrice] = useState('');
  const [purchaseLink, setPurchaseLink] = useState('');
  const [confidence, setConfidence] = useState(100);
  const [userNotes, setUserNotes] = useState('');

  const queryClient = useQueryClient();

  // Populate form if modifying an existing decision
  useEffect(() => {
    if (existingDecision) {
      setChosenItem(existingDecision.chosenItem || '');
      setAlternatives(existingDecision.alternatives || []);
      setReason(existingDecision.reason || '');
      setPrice(existingDecision.price || '');
      setPurchaseLink(existingDecision.purchaseLink || '');
      setConfidence(existingDecision.confidence || 100);
      setUserNotes(existingDecision.userNotes || '');
    } else {
      setChosenItem('');
      setAlternatives([]);
      setReason('');
      setPrice('');
      setPurchaseLink('');
      setConfidence(100);
      setUserNotes('');
    }
  }, [existingDecision, isOpen]);

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (existingDecision) {
        return decisionService.updateDecision(journeyId, data);
      }
      return decisionService.createDecision(journeyId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['journey', journeyId]);
      queryClient.invalidateQueries(['decision', journeyId]);
      queryClient.invalidateQueries(['journeys']);
      onOpenChange(false);
    },
  });

  const handleAddAlternative = (e) => {
    e.preventDefault();
    if (newAlternative.trim()) {
      setAlternatives([...alternatives, newAlternative.trim()]);
      setNewAlternative('');
    }
  };

  const handleRemoveAlternative = (index) => {
    setAlternatives(alternatives.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!chosenItem.trim()) return;

    const data = {
      chosenItem,
      alternatives,
      reason: reason || null,
      price: price || null,
      purchaseLink: purchaseLink || null,
      confidence: Number(confidence),
      userNotes: userNotes || null,
    };

    saveMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-gray-900 border-gray-800 text-gray-100 max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{existingDecision ? 'Update Decision Snapshot' : 'Record Decision Snapshot'}</DialogTitle>
          <DialogDescription className="text-gray-400">
            Document your final decision, options considered, and your reasoning.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="chosenItem">Final Choice / Decision *</Label>
            <Input
              id="chosenItem"
              placeholder="e.g., MacBook Air M2 (16GB RAM)"
              value={chosenItem}
              onChange={(e) => setChosenItem(e.target.value)}
              className="bg-gray-950 border-gray-800"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Alternatives Considered</Label>
            <div className="flex space-x-2">
              <Input
                placeholder="e.g., Dell XPS 13"
                value={newAlternative}
                onChange={(e) => setNewAlternative(e.target.value)}
                className="bg-gray-950 border-gray-800"
              />
              <Button type="button" onClick={handleAddAlternative} className="bg-gray-800 hover:bg-gray-700 text-white">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {alternatives.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {alternatives.map((alt, idx) => (
                  <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-800 text-gray-200 border border-gray-750">
                    {alt}
                    <button
                      type="button"
                      onClick={() => handleRemoveAlternative(idx)}
                      className="flex-shrink-0 ml-1.5 inline-flex text-gray-400 hover:text-red-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price Paid / Quoted</Label>
              <Input
                id="price"
                placeholder="e.g., $1,199"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="bg-gray-950 border-gray-800"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confidence">Confidence Level *</Label>
              <Select value={String(confidence)} onValueChange={(val) => setConfidence(Number(val))}>
                <SelectTrigger id="confidence" className="bg-gray-950 border-gray-800">
                  <SelectValue placeholder="Select confidence" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-800 text-gray-100">
                  <SelectItem value="100">100% - Extremely Confident</SelectItem>
                  <SelectItem value="75">75% - Confident</SelectItem>
                  <SelectItem value="50">50% - Somewhat Hesitant</SelectItem>
                  <SelectItem value="25">25% - Blind Guess</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="purchaseLink">Purchase Link (Optional)</Label>
            <Input
              id="purchaseLink"
              type="url"
              placeholder="e.g., https://apple.com/shop/..."
              value={purchaseLink}
              onChange={(e) => setPurchaseLink(e.target.value)}
              className="bg-gray-950 border-gray-800"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reasoning / Decision Criteria</Label>
            <Textarea
              id="reason"
              placeholder="Why did you choose this over the alternatives?"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="bg-gray-950 border-gray-800 resize-none h-20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="userNotes">Additional Notes</Label>
            <Textarea
              id="userNotes"
              placeholder="Any other details to document?"
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              className="bg-gray-950 border-gray-800 resize-none h-20"
            />
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="bg-transparent border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending} className="bg-blue-600 hover:bg-blue-700 text-white">
              {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {existingDecision ? 'Save Changes' : 'Record Decision'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
