'use client';

import type { Task } from '@/lib/types';
import { TaskItem } from '@/components/tasks/task-item';

interface TaskListProps {
  tasks: Task[];
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

export function TaskList({ tasks, onComplete, onDelete, onEdit }: TaskListProps) {
  const activeTasks = tasks.filter(task => task.status === 'pending' || task.status === 'started');
  const completedTasks = tasks.filter(task => task.status === 'completed' || task.status === 'failed');

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold font-headline text-foreground/90 mb-4">Active Tasks</h2>
        {activeTasks.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeTasks.map(task => (
              <TaskItem key={task.id} task={task} onComplete={onComplete} onDelete={onDelete} onEdit={onEdit} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No active tasks. Create one to get started!</p>
        )}
      </div>

      {completedTasks.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold font-headline text-foreground/90 mb-4">History</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {completedTasks.map(task => (
              <TaskItem key={task.id} task={task} onComplete={onComplete} onDelete={onDelete} onEdit={onEdit}/>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
