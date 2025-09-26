'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Task, PunishmentType } from '@/lib/types';
import { useTasks } from '@/hooks/use-tasks';
import { Header } from '@/components/layout/header';
import { CreateTaskDialog } from '@/components/tasks/create-task-dialog';
import { TaskList } from '@/components/tasks/task-list';
import AlarmModal from '@/components/alarms/alarm-modal';
import LockoutOverlay from '@/components/punishments/lockout-overlay';
import CharityModal from '@/components/punishments/charity-modal';
import SocialShamingModal from '@/components/punishments/social-shaming-modal';
import { parseISO, isAfter } from 'date-fns';
import CustomPunishmentModal from '@/components/punishments/custom-punishment-modal';

const GRACE_PERIOD_MINUTES = 15;
const LOCKOUT_DURATION_MINUTES = 30;

export default function Home() {
  const { tasks, updateTask, deleteTask } = useTasks();
  const [activeAlarmTask, setActiveAlarmTask] = useState<Task | null>(null);
  const [activePunishment, setActivePunishment] = useState<{ task: Task; type: PunishmentType } | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const triggerPunishment = useCallback((task: Task) => {
    if (task.status === 'failed') {
      setActivePunishment({ task, type: task.punishment.type });
    }
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const timer = setInterval(() => {
      const now = new Date();
      tasks.forEach(task => {
        // Trigger alarm
        if (task.status === 'pending' && !task.alarmTriggered && isAfter(now, parseISO(task.alarmTime))) {
          const updatedTask = { ...task, alarmTriggered: true };
          updateTask(task.id, updatedTask);
          setActiveAlarmTask(updatedTask);
        }

        // Check for grace period failure
        if (task.alarmTriggered && task.status === 'pending') {
          const gracePeriodEnd = new Date(parseISO(task.alarmTime).getTime() + GRACE_PERIOD_MINUTES * 60 * 1000);
          if (isAfter(now, gracePeriodEnd)) {
            const failedTask = { ...task, status: 'failed' as const };
            updateTask(task.id, failedTask);
            setActiveAlarmTask(null); // Close alarm modal if it's for this task
            triggerPunishment(failedTask);
          }
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [tasks, updateTask, triggerPunishment, isMounted]);

  const handleStartTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      updateTask(taskId, { status: 'started', startTime: new Date().toISOString() });
      setActiveAlarmTask(null);
    }
  };

  const handleCompleteTask = (taskId: string) => {
    updateTask(taskId, { status: 'completed' });
  };
  
  const handleFailTask = (task: Task) => {
     const failedTask = { ...task, status: 'failed' as const };
     updateTask(task.id, failedTask);
     setActiveAlarmTask(null);
     triggerPunishment(failedTask);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsCreateDialogOpen(true);
  };
  
  const handleCloseDialog = () => {
    setEditingTask(null);
    setIsCreateDialogOpen(false);
  };


  const closePunishment = () => {
    setActivePunishment(null);
  };

  if (!isMounted) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="flex justify-between items-start mb-6">
          <h1 className="text-4xl md:text-5xl font-bold font-headline text-foreground">Your<br/>Tasks</h1>
          <CreateTaskDialog
            isOpen={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
            onClose={handleCloseDialog}
            taskToEdit={editingTask}
          />
        </div>
        <TaskList tasks={tasks} onComplete={handleCompleteTask} onDelete={deleteTask} onEdit={handleEditTask} />
      </main>

      {activeAlarmTask && (
        <AlarmModal
          task={activeAlarmTask}
          onStart={() => handleStartTask(activeAlarmTask.id)}
          onDismiss={() => handleFailTask(activeAlarmTask)}
        />
      )}

      {activePunishment && activePunishment.type === 'lockout' && (
        <LockoutOverlay duration={LOCKOUT_DURATION_MINUTES} onEnd={closePunishment} />
      )}
      
      {activePunishment && activePunishment.type === 'charity' && (
        <CharityModal
          task={activePunishment.task}
          onClose={closePunishment}
        />
      )}

      {activePunishment && activePunishment.type === 'social' && (
        <SocialShamingModal
          task={activePunishment.task}
          onClose={closePunishment}
        />
      )}

      {activePunishment && activePunishment.type === 'custom' && (
        <CustomPunishmentModal
            task={activePunishment.task}
            onClose={closePunishment}
        />
      )}
    </div>
  );
}
