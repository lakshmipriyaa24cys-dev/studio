'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Task } from '@/lib/types';
import { ShieldAlert } from 'lucide-react';

interface CustomPunishmentModalProps {
  task: Task;
  onClose: () => void;
}

export default function CustomPunishmentModal({ task, onClose }: CustomPunishmentModalProps) {
  return (
    <Dialog open={true} modal={true}>
      <DialogContent hideCloseButton={true} className="sm:max-w-lg">
        <DialogHeader className="items-center text-center">
          <ShieldAlert className="h-16 w-16 mb-4 text-destructive" />
          <DialogTitle className="text-2xl font-bold font-headline">Punishment Due</DialogTitle>
          <DialogDescription className="text-lg">
            You failed your task. Time to face the consequences.
          </DialogDescription>
        </DialogHeader>
        <div className="my-4 p-4 bg-muted rounded-lg text-center">
          <p className="text-sm text-muted-foreground mb-2">Your self-defined punishment is:</p>
          <p className="font-semibold text-foreground text-xl">"{task.punishment.description}"</p>
        </div>
        <DialogFooter className="mt-4">
          <Button
            onClick={onClose}
            className="w-full"
          >
            Acknowledge Failure
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
