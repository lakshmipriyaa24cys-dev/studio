'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Task } from '@/lib/types';
import { PiggyBank } from 'lucide-react';

interface CharityModalProps {
  task: Task;
  onClose: () => void;
}

export default function CharityModal({ task, onClose }: CharityModalProps) {
  const confirmationPhrase = `I failed and must donate $5 to ${task.punishment.charityDonationThing}`;
  const [inputValue, setInputValue] = useState('');

  const isConfirmed = inputValue === confirmationPhrase;

  return (
    <Dialog open={true} modal={true}>
      <DialogContent hideCloseButton={true} className="sm:max-w-lg">
        <DialogHeader className="items-center text-center">
          <PiggyBank className="h-16 w-16 mb-4 text-destructive" />
          <DialogTitle className="text-2xl font-bold font-headline">Time to Pay Up</DialogTitle>
          <DialogDescription className="text-lg">
            You failed your task. Time for the self-imposed fine.
          </DialogDescription>
        </DialogHeader>
        <div className="my-4 p-4 bg-muted rounded-lg text-center">
          <p className="text-sm text-muted-foreground mb-2">To close this window, type the following phrase exactly:</p>
          <p className="font-semibold text-foreground">"{confirmationPhrase}"</p>
        </div>
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type the phrase here..."
          className="text-center"
        />
        <DialogFooter className="mt-4">
          <Button
            onClick={onClose}
            disabled={!isConfirmed}
            className="w-full"
            variant={isConfirmed ? 'default' : 'secondary'}
          >
            Acknowledge Failure
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
