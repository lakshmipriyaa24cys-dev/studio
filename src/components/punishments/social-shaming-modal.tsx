'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Task } from '@/lib/types';
import { generateSocialShamingMessage, SocialShamingMessageOutput } from '@/ai/flows/social-shaming-message';
import { Copy, AlertTriangle, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SocialShamingModalProps {
  task: Task;
  onClose: () => void;
}

export default function SocialShamingModal({ task, onClose }: SocialShamingModalProps) {
  const [aiResponse, setAiResponse] = useState<SocialShamingMessageOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    async function getShamingMessage() {
      if (!task.punishment.socialShamingMessage) {
        setError('No embarrassing message was provided for this task.');
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const response = await generateSocialShamingMessage({
          embarrassingMessage: task.punishment.socialShamingMessage,
        });
        setAiResponse(response);
      } catch (err) {
        setError('Failed to generate shaming message. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    getShamingMessage();
  }, [task]);

  const handleCopy = () => {
    if (aiResponse?.message) {
      navigator.clipboard.writeText(aiResponse.message);
      toast({ title: 'Copied to clipboard!', description: 'Now go post your shame.' });
    }
  };

  return (
    <Dialog open={true} modal={true}>
      <DialogContent hideCloseButton={true} className="sm:max-w-lg">
        <DialogHeader className="items-center text-center">
          <Send className="h-16 w-16 mb-4 text-destructive" />
          <DialogTitle className="text-2xl font-bold font-headline">Public Shame</DialogTitle>
          <DialogDescription className="text-lg">
            As punishment for failing your task, you must post this message.
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="space-y-4 my-4">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}

        {error && (
          <Alert variant="destructive" className="my-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {aiResponse && (
          <div className="space-y-4 my-4">
            <div>
              <h3 className="font-semibold mb-1">Platform to Post On:</h3>
              <p className="p-3 bg-muted rounded-md font-mono text-sm">{aiResponse.platform}</p>
            </div>
            <div>
              <h3 className="font-semibold mb-1">Instructions:</h3>
              <p className="p-3 bg-muted rounded-md text-sm">{aiResponse.instructions}</p>
            </div>
            <div>
              <h3 className="font-semibold mb-1">Message to Copy & Paste:</h3>
              <div className="relative">
                <p className="p-3 pr-12 bg-muted rounded-md font-serif text-base border border-destructive/50">
                  {aiResponse.message}
                </p>
                <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={handleCopy}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="mt-4">
          <Button
            onClick={onClose}
            disabled={isLoading || !!error}
            className="w-full"
          >
            I Have Posted My Shame
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
