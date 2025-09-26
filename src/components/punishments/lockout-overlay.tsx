'use client';

import { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';

interface LockoutOverlayProps {
  duration: number; // in minutes
  onEnd: () => void;
}

export default function LockoutOverlay({ duration, onEnd }: LockoutOverlayProps) {
  const [timeLeft, setTimeLeft] = useState(duration * 60);

  useEffect(() => {
    if (timeLeft <= 0) {
      onEnd();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, onEnd]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="fixed inset-0 bg-background/95 z-[100] flex flex-col items-center justify-center p-8 text-center backdrop-blur-sm">
      <Lock className="h-24 w-24 text-destructive mb-6 animate-pulse" />
      <h1 className="text-4xl md:text-6xl font-bold font-headline text-destructive mb-4">
        ACCESS DENIED
      </h1>
      <p className="text-lg md:text-xl text-foreground max-w-2xl mb-8">
        You failed to start your task on time. As a consequence, this app is locked.
      </p>
      <div className="bg-destructive/10 p-6 rounded-xl">
        <p className="text-base text-destructive uppercase tracking-widest mb-2">
          Lockout Ends In
        </p>
        <p className="text-6xl md:text-8xl font-bold font-mono text-destructive">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </p>
      </div>
    </div>
  );
}
