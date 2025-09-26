'use client';

import { useEffect, useState, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Task } from '@/lib/types';
import { AlarmClock } from 'lucide-react';
import { parseISO, differenceInSeconds } from 'date-fns';

interface AlarmModalProps {
  task: Task;
  onStart: () => void;
  onDismiss: () => void;
}

const GRACE_PERIOD_SECONDS = 15 * 60;

function GracePeriodCountdown({ alarmTime, onEnd }: { alarmTime: string, onEnd: () => void }) {
    const calculateTimeLeft = () => {
        const gracePeriodEnd = new Date(parseISO(alarmTime).getTime() + GRACE_PERIOD_SECONDS * 1000);
        const now = new Date();
        const difference = differenceInSeconds(gracePeriodEnd, now);
        return difference > 0 ? difference : 0;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        if (timeLeft <= 0) {
            onEnd();
            return;
        }

        const timerId = setTimeout(() => {
            setTimeLeft(prevTime => prevTime - 1);
        }, 1000);

        return () => clearTimeout(timerId);
    }, [timeLeft, onEnd]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <span className="font-mono text-lg font-bold">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
    );
}

export default function AlarmModal({ task, onStart, onDismiss }: AlarmModalProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Ensure this only runs on the client
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
      audioRef.current.loop = true;
      audioRef.current.play().catch(error => console.error("Audio play failed:", error));
    }

    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onDismiss();
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onDismiss]);

  const handleStart = () => {
    audioRef.current?.pause();
    onStart();
  }

  const handleDismiss = () => {
    audioRef.current?.pause();
    onDismiss();
  }


  return (
    <Dialog open={true} modal={true}>
      <DialogContent
        className="sm:max-w-md bg-accent text-accent-foreground border-accent-foreground/20 animate-pulse-intense"
        onInteractOutside={(e) => {
            e.preventDefault();
            handleDismiss();
        }}
        hideCloseButton={true}
      >
        <DialogHeader className="items-center text-center">
          <AlarmClock className="h-16 w-16 mb-4" />
          <DialogTitle className="text-3xl font-bold font-headline">Time's Up!</DialogTitle>
          <DialogDescription className="text-accent-foreground/80 text-lg">
            It's time to start your task:
          </DialogDescription>
          <p className="text-2xl font-semibold pt-2">"{task.description}"</p>
        </DialogHeader>
        <div className="my-4 p-4 bg-accent-foreground/10 rounded-lg text-center">
          <p className="text-sm uppercase tracking-wider">Grace Period Remaining</p>
          <GracePeriodCountdown alarmTime={task.alarmTime} onEnd={handleDismiss} />
        </div>
        <Button
          onClick={handleStart}
          className="w-full h-12 text-lg bg-primary-foreground text-primary hover:bg-primary-foreground/90"
        >
          Start Task
        </Button>
        <p className="text-xs text-center text-accent-foreground/60 mt-2">
            Dismissing this alarm will trigger the punishment.
        </p>
      </DialogContent>
    </Dialog>
  );
}
