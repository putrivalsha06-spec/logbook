export type EventType = 'Progres' | 'Instruksi' | 'Follow-up';

export interface Pic {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  id: number;
  title: string;
  category: string;
  details: string;
  status: string;
  progress: number;
  start: string;
  progress_date: string | null;
  finish: string | null;
  updated: string;
  picIds: string[];
}

export interface MailDraft {
  recipients: string[];
  subject: string;
  body: string;
}

export interface LogEvent {
  id: string;
  task_id: number;
  type: EventType;
  note: string;
  date: string;
  author: string;
  status: string;
  progress: number;
  created: string;
  finish?: string | null;
  mail: MailDraft | null;
}

export interface WorkspaceSettings {
  name: string;
  operatorName: string;
  timezone: string;
  headOfficeEmail: string;
  categories: string[];
  statuses: string[];
}

export interface LogBookDatabase {
  pics: Pic[];
  tasks: Task[];
  events: LogEvent[];
}

export interface LogBookConfig extends WorkspaceSettings, LogBookDatabase {}

export interface TaskView extends Task {
  pics: Pic[];
}

export interface ActivityView extends LogEvent {
  title: string;
}

export interface TaskFormInput {
  title: string;
  category: string;
  start: string;
  picIds: string[];
  details: string;
}

export interface PicFormInput {
  name: string;
  email: string;
}

export interface EventFormInput {
  type: EventType;
  author: string;
  date: string;
  note: string;
  status?: string;
  progress?: number;
  finish?: string | null;
  recipient?: string;
}

export interface SettingsFormInput {
  name: string;
  operatorName: string;
  headOfficeEmail: string;
}
