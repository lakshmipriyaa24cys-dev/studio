export type PunishmentType = 'social' | 'lockout' | 'charity';

export type TaskStatus = 'pending' | 'started' | 'completed' | 'failed';

export type Punishment = {
  type: PunishmentType;
  socialShamingMessage?: string;
  charityDonationThing?: string;
};

export type Task = {
  id: string;
  description: string;
  duration: number; // in minutes
  deadline: string; // ISO string
  status: TaskStatus;
  punishment: Punishment;
  startTime?: string; // ISO string
  alarmTime: string; // ISO string
  alarmTriggered: boolean;
};
