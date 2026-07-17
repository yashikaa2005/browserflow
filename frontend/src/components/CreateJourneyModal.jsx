import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { journeyService } from '../services/journeyService';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

const TEMPLATES = [
  { id: 'custom', label: 'Custom Journey' },
  { id: 'buy_product', label: 'Buy Product / Appliance' },
  { id: 'housing_search', label: 'Housing Search' },
  { id: 'trip_plan', label: 'Trip / Travel Planning' },
  { id: 'career_education', label: 'Career / Education Decision' },
  { id: 'entertainment_plan', label: 'Entertainment / Leisure Plan' },
];

export const CreateJourneyModal = ({ isOpen, onOpenChange }) => {
  const [name, setName] = useState('');
  const [template, setTemplate] = useState('custom');
  
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const createMutation = useMutation({
    mutationFn: journeyService.createJourney,
    onSuccess: (data) => {
      // Invalidate journeys to refresh dashboard
      queryClient.invalidateQueries(['journeys']);
      onOpenChange(false);
      // Reset form
      setName('');
      setTemplate('custom');
      // Navigate to the newly created journey detail page (to be implemented)
      if (data && data._id) {
        navigate(`${ROUTES.PROTECTED.ROOT}/journey/${data._id}`);
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    createMutation.mutate({ name, template });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-gray-900 border-gray-800 text-gray-100">
        <DialogHeader>
          <DialogTitle>Create New Journey</DialogTitle>
          <DialogDescription className="text-gray-400">
            Start tracking your research and decisions for a new goal.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Journey Name</Label>
            <Input
              id="name"
              placeholder="e.g., Finding the best mirrorless camera"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-gray-950 border-gray-800"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="template">Template</Label>
            <Select value={template} onValueChange={setTemplate}>
              <SelectTrigger id="template" className="bg-gray-950 border-gray-800">
                <SelectValue placeholder="Select a template" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-800 text-gray-100">
                {TEMPLATES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
            <Button type="submit" disabled={createMutation.isPending} className="bg-blue-600 hover:bg-blue-700 text-white">
              {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Journey
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
