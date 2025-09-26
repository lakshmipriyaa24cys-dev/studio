'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTasks } from '@/hooks/use-tasks';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, setHours, setMinutes, setSeconds, parseISO } from 'date-fns';
import type { Task } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  duration: z.coerce.number().min(1, 'Duration must be at least 1 minute.'),
  deadline: z.date({ required_error: 'Deadline is required.' }),
  alarmTime: z.date({ required_error: 'Alarm time is required.' }),
  punishmentDescription: z.string().min(1, 'A punishment description is required.'),
}).refine(data => data.alarmTime <= data.deadline, {
  message: "Alarm time must be before or at the deadline.",
  path: ["alarmTime"],
});

interface CreateTaskDialogProps {
  taskToEdit?: Task | null;
  onClose: () => void;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function CreateTaskDialog({ taskToEdit, onClose, isOpen, onOpenChange }: CreateTaskDialogProps) {
  const { addTask, updateTask } = useTasks();
  const { toast } = useToast();
  
  const isEditMode = !!taskToEdit;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      duration: 30,
      punishmentDescription: '',
    },
  });

  useEffect(() => {
    if (isEditMode && taskToEdit) {
      form.reset({
        description: taskToEdit.description,
        duration: taskToEdit.duration,
        deadline: parseISO(taskToEdit.deadline),
        alarmTime: parseISO(taskToEdit.alarmTime),
        punishmentDescription: taskToEdit.punishment.description,
      });
    } else {
      form.reset({
        description: '',
        duration: 30,
        deadline: undefined,
        alarmTime: undefined,
        punishmentDescription: '',
      });
    }
  }, [taskToEdit, isEditMode, form]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    if (isEditMode && taskToEdit) {
      const updatedTask: Task = {
        ...taskToEdit,
        description: values.description,
        duration: values.duration,
        deadline: values.deadline.toISOString(),
        alarmTime: values.alarmTime.toISOString(),
        punishment: {
          ...taskToEdit.punishment,
          description: values.punishmentDescription,
        },
      };
      updateTask(taskToEdit.id, updatedTask);
      toast({ title: 'Task Updated!', description: `"${values.description}" has been updated.` });
    } else {
      const newTask: Task = {
        id: crypto.randomUUID(),
        description: values.description,
        duration: values.duration,
        deadline: values.deadline.toISOString(),
        alarmTime: values.alarmTime.toISOString(),
        status: 'pending',
        alarmTriggered: false,
        punishment: {
          type: 'custom',
          description: values.punishmentDescription,
        },
      };
      addTask(newTask);
      toast({ title: 'Task Created!', description: `"${values.description}" has been added.` });
    }
    onClose();
  }

  const getTimeString = (date: Date | undefined) => {
    if (!date) return '';
    return format(date, 'HH:mm');
  }
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
        onClose();
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {!isEditMode && (
        <DialogTrigger asChild>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New Task
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px] md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Task' : 'Create a New Task'}</DialogTitle>
          <DialogDescription>
            {isEditMode ? 'Update the details of your task.' : 'Define your goal and the consequence for failing it.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Description</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Study for 2 hours" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Duration (in minutes)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 120" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="deadline"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Deadline</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                            )}
                            >
                            {field.value ? (
                                format(field.value, "PPP HH:mm")
                            ) : (
                                <span>Pick a date and time</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                                initialFocus
                            />
                            <div className="p-3 border-t border-border">
                                <Input type="time" value={getTimeString(field.value)} onChange={e => {
                                    if (!e.target.value) return;
                                    const [hours, minutes] = e.target.value.split(':');
                                    const newDate = setSeconds(setMinutes(setHours(field.value || new Date(), parseInt(hours)), parseInt(minutes)), 0);
                                    field.onChange(newDate);
                                }}/>
                            </div>
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
                />
               <FormField
                control={form.control}
                name="alarmTime"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Alarm Time</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                            )}
                            >
                            {field.value ? (
                                format(field.value, "PPP HH:mm")
                            ) : (
                                <span>Pick a date and time</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                            initialFocus
                        />
                        <div className="p-3 border-t border-border">
                            <Input type="time" value={getTimeString(field.value)} onChange={e => {
                                if (!e.target.value) return;
                                const [hours, minutes] = e.target.value.split(':');
                                const newDate = setSeconds(setMinutes(setHours(field.value || new Date(), parseInt(hours)), parseInt(minutes)), 0);
                                field.onChange(newDate);
                            }}/>
                        </div>
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            
            <FormField
              control={form.control}
              name="punishmentDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Punishment for Failure</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 20 pushups" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">{isEditMode ? 'Save Changes' : 'Create Task'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
