'use client';

import { useState, useEffect } from 'react';
import type { Task } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Target, ShieldAlert, Calendar, Trash2, CheckCircle2, Pencil } from 'lucide-react';
import { parseISO, format, differenceInSeconds, isAfter } from 'date-fns';

interface TaskItemProps {
  task: Task;
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

const statusVariantMap: { [key in Task['status']]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  pending: 'secondary',
  started: 'default',
  completed: 'outline',
  failed: 'destructive',
};

function Countdown({ targetDate, onEnd }: { targetDate: Date, onEnd: () => void }) {
  const calculateTimeLeft = () => {
    const now = new Date();
    const difference = differenceInSeconds(targetDate, now);

    if (difference <= 0) {
      return { total: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    const hours = Math.floor(difference / 3600);
    const minutes = Math.floor((difference % 3600) / 60);
    const seconds = Math.floor(difference % 60);

    return { total: difference, hours, minutes, seconds };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    if (timeLeft.total <= 0) {
        onEnd();
    }
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft]);

  return (
    <span>
      {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
    </span>
  );
}

export function TaskItem({ task, onComplete, onDelete, onEdit }: TaskItemProps) {
  const [isCompleteEnabled, setIsCompleteEnabled] = useState(false);

  const handleCompletionCheck = () => {
      if(task.status !== 'started' || !task.startTime) return;
      const completionTime = new Date(parseISO(task.startTime).getTime() + task.duration * 60 * 1000);
      if (isAfter(new Date(), completionTime)) {
          setIsCompleteEnabled(true);
      }
  }

  useEffect(() => {
    if (task.status === 'started') {
      setIsCompleteEnabled(true);
    } else {
      setIsCompleteEnabled(false);
    }
  }, [task.status]);


  const punishmentIcon = (type: string) => {
    switch (type) {
      case 'social': return '🗣️';
      case 'lockout': return '🔒';
      case 'charity': return '💸';
      default: return '💪';
    }
  }

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex justify-between items-start">
          <span className="font-headline break-words w-5/6">{task.description}</span>
          <Badge variant={statusVariantMap[task.status]} className="capitalize ml-2 whitespace-nowrap">
            {task.status}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        <div className="flex items-center text-sm text-muted-foreground">
          <Target className="mr-2 h-4 w-4" />
          <span>Duration: {task.duration} minutes</span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <Calendar className="mr-2 h-4 w-4" />
          <span>Deadline: {format(parseISO(task.deadline), "MMM d, yyyy 'at' h:mm a")}</span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <Clock className="mr-2 h-4 w-4 text-accent" />
          <span className="text-accent">Alarm: {format(parseISO(task.alarmTime), "MMM d, h:mm a")}</span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <ShieldAlert className="mr-2 h-4 w-4" />
          <span>Punishment: {task.punishment.description} {punishmentIcon(task.punishment.type)}</span>
        </div>
        {task.status === 'started' && task.startTime && (
          <div className="p-3 bg-primary/10 rounded-md text-center">
            <p className="text-sm font-medium text-primary mb-1">Time Remaining</p>
            <p className="text-2xl font-bold font-mono text-primary">
              <Countdown targetDate={new Date(parseISO(task.startTime).getTime() + task.duration * 60 * 1000)} onEnd={handleCompletionCheck} />
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        {task.status === 'started' ? (
          <Button onClick={() => onComplete(task.id)} disabled={!isCompleteEnabled} className="w-full">
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Mark as Completed
          </Button>
        ) : (
          <div className="w-full" /> 
        )}
        <div className="flex">
            <Button variant="ghost" size="icon" onClick={() => onEdit(task)} className="text-muted-foreground hover:text-primary" disabled={task.status !== 'pending'}>
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Edit Task</span>
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(task.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete Task</span>
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
