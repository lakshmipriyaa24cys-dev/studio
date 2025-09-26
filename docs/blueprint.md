# **App Name**: Habit Enforcer

## Core Features:

- Task Definition: Allow users to define a task with a description, deadline, and alarm time.
- Alarm Trigger: Trigger a persistent alarm at the set time, which cannot be dismissed until the user marks the task as Started or Completed.
- Grace Period: Implement a 15-minute grace period after the alarm, after which the Punishment is triggered if the task is not marked as Started.
- Social Shaming: Upon failure, use an AI tool that displays an embarrassing message, pre-written by the user. The app displays the text in a large, unavoidable popup. LLM will choose details of when and how the prewritten embarrassing message is posted to various social media platforms.
- Lockout Penalty: Implement a full-screen overlay for 30 minutes, preventing access to the app. Simulate this with a persistent, non-closable modal.
- Charity Donation Simulation: Simulate a mandatory self-imposed fine. Display a screen requiring the user to type in a phrase like 'I failed and must donate $5 to [Least Favorite Thing]' to close the screen.
- Task Completion and Lock: Enable the Complete button only after the Started button was pressed and the duration of the task has passed, to prevent cheating.

## Style Guidelines:

- Primary color: Saturated blue (#29ABE2) for a focused and disciplined feel, like a digital coach.
- Background color: Very light blue (#E0F7FA), close to white, but in the same family as the primary color.
- Accent color: Vivid magenta (#E91E63) for alarms and action alerts; analogous to blue but contrasting, ensuring it grabs attention.
- Body and headline font: 'Inter' sans-serif for a modern, objective, readable feel.
- Use sharp, geometric icons to represent tasks, deadlines, and consequences, reinforcing a sense of precision and accountability.
- Employ a minimalist layout with a clear hierarchy, ensuring the user's attention is immediately drawn to the most critical information (time remaining, next alarm).
- Incorporate stark, attention-grabbing animations for alarms and punishment triggers, enhancing the sense of urgency and consequence.