import type {
  ActivityView,
  EventFormInput,
  LogBookConfig,
  LogBookDatabase,
  LogEvent,
  Pic,
  PicFormInput,
  SettingsFormInput,
  Task,
  TaskFormInput,
  TaskView,
  WorkspaceSettings,
} from '@/types/logbook';

const DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

export function taskKey(id: number): string {
  return `AK-${String(id).padStart(3, '0')}`;
}

export function dayText(date: string | null | undefined): string {
  if (!date) return '-';
  return DATE_FORMATTER.format(new Date(`${date}T00:00:00Z`));
}

export function longDateText(date: string): string {
  return LONG_DATE_FORMATTER.format(new Date(`${date}T00:00:00Z`));
}

export function todayInTimezone(timezone: string): string {
  try {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: timezone }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(new Date());
  }
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function requiredText(value: string | null | undefined, limit: number, label: string): string {
  const text = value?.trim() || '';
  if (!text || text.length > limit) {
    throw new Error(`${label} harus diisi (maksimal ${limit} karakter).`);
  }
  return text;
}

export function emailAddress(value: string | null | undefined): string {
  const address = requiredText(value, 254, 'Email').toLowerCase();
  if (!EMAIL_PATTERN.test(address)) {
    throw new Error('Alamat email tidak valid.');
  }
  return address;
}

export function validDate(value: string | null | undefined, label: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
    throw new Error(`${label} tidak valid.`);
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`${label} tidak valid.`);
  }
  return value as string;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function cloneDatabase(data: LogBookDatabase): LogBookDatabase {
  return structuredClone({
    pics: data.pics,
    tasks: data.tasks,
    events: data.events,
  });
}

function requireTask(data: LogBookDatabase, id: number): Task {
  const task = data.tasks.find((item) => item.id === Number(id));
  if (!task) {
    throw new Error('Pekerjaan tidak ditemukan.');
  }
  return task;
}

/**
 * Validates raw config JSON loaded from static config or manual file import,
 * backfilling missing event IDs and default operator metadata.
 */
export function validateConfig(raw: unknown): LogBookConfig {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Isi config.json tidak valid.');
  }

  const candidate = raw as Record<string, unknown>;
  if (
    typeof candidate.timezone !== 'string' ||
    ![
      candidate.categories,
      candidate.statuses,
      candidate.pics,
      candidate.tasks,
      candidate.events,
    ].every(Array.isArray)
  ) {
    throw new Error('Isi config.json tidak valid.');
  }

  const cloned = structuredClone(candidate) as unknown as LogBookConfig;
  const rawOperator = typeof candidate.operatorName === 'string' ? candidate.operatorName.trim() : '';
  const rawName = typeof candidate.name === 'string' ? candidate.name.trim() : '';
  const rawHeadEmail = typeof candidate.headOfficeEmail === 'string' ? candidate.headOfficeEmail.trim().toLowerCase() : '';

  return {
    name: rawName || 'LogBook',
    operatorName: rawOperator || 'Admin Operasional',
    timezone: cloned.timezone || 'Asia/Jakarta',
    headOfficeEmail: rawHeadEmail,
    categories: cloned.categories,
    statuses: cloned.statuses,
    pics: cloned.pics,
    tasks: cloned.tasks,
    events: cloned.events.map((event) => ({
      ...event,
      id: event.id || generateId(),
    })),
  };
}

export function assignedPics(pics: Pic[], picIds: string[]): Pic[] {
  return picIds
    .map((id) => pics.find((pic) => pic.id === id))
    .filter((pic): pic is Pic => Boolean(pic))
    .sort((first, second) => first.name.localeCompare(second.name, 'id'));
}

export function getBlockingTasksForPic(data: LogBookDatabase, picId: string): Task[] {
  return data.tasks.filter((task) => task.picIds.length === 1 && task.picIds[0] === picId);
}

export function saveTask(
  data: LogBookDatabase,
  settings: WorkspaceSettings,
  input: TaskFormInput,
  id?: number
): { data: LogBookDatabase; task: Task } {
  const nextData = cloneDatabase(data);
  const title = requiredText(input.title, 160, 'Nama pekerjaan');
  const start = validDate(input.start, 'Tanggal start');
  const category = input.category;

  if (!settings.categories.includes(category)) {
    throw new Error('Pilih kategori pekerjaan.');
  }

  const picIds = [...new Set(input.picIds)];
  if (!picIds.length || picIds.some((picId) => !nextData.pics.some((pic) => pic.id === picId))) {
    throw new Error('Pilih minimal satu PIC.');
  }

  const task: Task = id
    ? requireTask(nextData, id)
    : {
        id: nextData.tasks.reduce((last, item) => Math.max(last, item.id), 0) + 1,
        title,
        category,
        details: '',
        status: 'Berjalan',
        progress: 0,
        start,
        progress_date: null,
        finish: null,
        updated: new Date().toISOString(),
        picIds,
      };

  if (nextData.events.some((event) => event.task_id === task.id && event.date < start)) {
    throw new Error('Tanggal start melewati tanggal dalam riwayat pekerjaan.');
  }

  Object.assign(task, {
    title,
    category,
    start,
    picIds,
    details: input.details.trim(),
    updated: new Date().toISOString(),
  });

  if (!id) {
    nextData.tasks.push(task);
  }

  return { data: nextData, task };
}

export function deleteTask(
  data: LogBookDatabase,
  id: number
): { data: LogBookDatabase; deletedEvents: number } {
  const nextData = cloneDatabase(data);
  const targetId = Number(id);
  const exists = nextData.tasks.some((task) => task.id === targetId);
  if (!exists) {
    throw new Error('Pekerjaan tidak ditemukan.');
  }

  const beforeEvents = nextData.events.length;
  nextData.tasks = nextData.tasks.filter((task) => task.id !== targetId);
  nextData.events = nextData.events.filter((event) => event.task_id !== targetId);

  return {
    data: nextData,
    deletedEvents: beforeEvents - nextData.events.length,
  };
}

export function savePic(
  data: LogBookDatabase,
  input: PicFormInput,
  id?: string
): { data: LogBookDatabase; pic: Pic } {
  const nextData = cloneDatabase(data);
  const name = requiredText(input.name, 80, 'Nama PIC');
  const email = emailAddress(input.email);

  if (nextData.pics.some((pic) => pic.email === email && pic.id !== id)) {
    throw new Error('Alamat email sudah digunakan PIC lain.');
  }

  if (id) {
    const pic = nextData.pics.find((item) => item.id === id);
    if (!pic) {
      throw new Error('PIC tidak ditemukan.');
    }
    Object.assign(pic, { name, email });
    return { data: nextData, pic };
  }

  const pic: Pic = { id: generateId(), name, email };
  nextData.pics.push(pic);
  return { data: nextData, pic };
}

/**
 * Removes a PIC after ensuring no task relies on that PIC as its sole assignee.
 */
export function deletePic(data: LogBookDatabase, id: string): LogBookDatabase {
  const nextData = cloneDatabase(data);
  const exists = nextData.pics.some((pic) => pic.id === id);
  if (!exists) {
    throw new Error('PIC tidak ditemukan.');
  }

  const blocking = getBlockingTasksForPic(nextData, id);
  if (blocking.length > 0) {
    const keys = blocking.map((task) => taskKey(task.id)).join(', ');
    throw new Error(`PIC tidak dapat dihapus karena menjadi satu-satunya PIC pada: ${keys}.`);
  }

  nextData.pics = nextData.pics.filter((pic) => pic.id !== id);
  nextData.tasks = nextData.tasks.map((task) => ({
    ...task,
    picIds: task.picIds.filter((picId) => picId !== id),
  }));

  return nextData;
}

/**
 * Recomputes a task's status, progress percentage, progress_date, and finish date
 * from remaining Progres history entries so deleting an erroneous update unblocks future logs.
 */
export function recalculateTaskFromEvents(task: Task, taskEvents: LogEvent[]): Task {
  const progressEvents = taskEvents
    .filter((event) => event.type === 'Progres')
    .sort((a, b) => a.date.localeCompare(b.date) || a.created.localeCompare(b.created));

  const allSorted = [...taskEvents].sort((a, b) => a.created.localeCompare(b.created));
  const latestUpdated = allSorted.at(-1)?.created || new Date().toISOString();

  if (progressEvents.length === 0) {
    return {
      ...task,
      status: 'Berjalan',
      progress: 0,
      progress_date: null,
      finish: null,
      updated: latestUpdated,
    };
  }

  const latest = progressEvents.at(-1)!;
  const finish =
    latest.finish !== undefined
      ? latest.finish
      : latest.status === 'Selesai'
        ? latest.date
        : null;

  return {
    ...task,
    status: latest.status,
    progress: latest.progress,
    progress_date: latest.date,
    finish,
    updated: latestUpdated,
  };
}

export function saveEvent(
  data: LogBookDatabase,
  settings: WorkspaceSettings,
  taskId: number,
  input: EventFormInput
): { data: LogBookDatabase; task: Task; event: LogEvent } {
  const nextData = cloneDatabase(data);
  const task = requireTask(nextData, taskId);
  const pics = assignedPics(nextData.pics, task.picIds);
  const author = pics.find((pic) => pic.id === input.author)?.name;

  if (!author) {
    throw new Error('Pilih PIC yang mencatat pembaruan.');
  }

  const date = validDate(input.date, 'Tanggal pembaruan');
  if (date < task.start) {
    throw new Error('Tanggal pembaruan mendahului tanggal start.');
  }

  const note = requiredText(input.note, 3000, 'Catatan');
  const type = input.type;
  const recipients = new Set(pics.map((pic) => pic.email));

  if (type === 'Follow-up') {
    recipients.add(emailAddress(input.recipient));
  }

  let eventFinish: string | null | undefined;
  if (type === 'Progres') {
    const progress = Number(input.progress);
    const status = input.status || '';
    if (
      !settings.statuses.includes(status) ||
      !Number.isInteger(progress) ||
      progress < 0 ||
      progress > 100 ||
      (status === 'Selesai') !== (progress === 100)
    ) {
      throw new Error('Pekerjaan selesai harus 100%. Status lain memakai progres 0-99%.');
    }
    if (task.progress_date && date < task.progress_date) {
      throw new Error('Tanggal progres mendahului progres terakhir.');
    }
    const finish = status === 'Selesai' ? validDate(input.finish, 'Tanggal finish') : null;
    if (finish && finish < date) {
      throw new Error('Tanggal finish mendahului tanggal progres.');
    }
    Object.assign(task, { status, progress, progress_date: date, finish });
    eventFinish = finish;
  }

  const created = new Date().toISOString();
  task.updated = created;

  const subject = `[${taskKey(task.id)}] ${type} - ${task.title}`;
  const bodyLines = [
    task.title,
    `Kategori: ${task.category}`,
    `Dicatat oleh: ${author}`,
    `Tanggal: ${dayText(date)}`,
    `Status: ${task.status} (${task.progress}%)`,
    ...(task.finish ? [`Tanggal finish: ${dayText(task.finish)}`] : []),
    '',
    note,
  ];

  const event: LogEvent = {
    id: generateId(),
    task_id: task.id,
    type,
    note,
    date,
    author,
    status: task.status,
    progress: task.progress,
    created,
    ...(type === 'Progres' ? { finish: eventFinish ?? null } : {}),
    mail: {
      recipients: [...recipients],
      subject,
      body: bodyLines.join('\r\n'),
    },
  };

  nextData.events.push(event);
  return { data: nextData, task, event };
}

export function deleteEvent(data: LogBookDatabase, eventId: string): LogBookDatabase {
  const nextData = cloneDatabase(data);
  const target = nextData.events.find((event) => event.id === eventId);
  if (!target) {
    throw new Error('Riwayat pekerjaan tidak ditemukan.');
  }

  nextData.events = nextData.events.filter((event) => event.id !== eventId);

  if (target.type === 'Progres') {
    const taskIndex = nextData.tasks.findIndex((task) => task.id === target.task_id);
    if (taskIndex !== -1) {
      const remainingTaskEvents = nextData.events.filter((event) => event.task_id === target.task_id);
      nextData.tasks[taskIndex] = recalculateTaskFromEvents(
        nextData.tasks[taskIndex],
        remainingTaskEvents
      );
    }
  }

  return nextData;
}

export function updateSettings(
  current: WorkspaceSettings,
  input: SettingsFormInput
): WorkspaceSettings {
  const name = requiredText(input.name, 80, 'Nama ruang kerja');
  const operatorName = requiredText(input.operatorName, 80, 'Nama operator');
  const rawHeadEmail = input.headOfficeEmail.trim();
  const headOfficeEmail = rawHeadEmail ? emailAddress(rawHeadEmail) : '';

  return {
    ...current,
    name,
    operatorName,
    headOfficeEmail,
  };
}

export function filterTasks(
  data: LogBookDatabase,
  filters: { category?: string; status?: string; query?: string }
): TaskView[] {
  const query = (filters.query || '').toLocaleLowerCase('id').trim();
  return data.tasks
    .map((task) => ({
      ...task,
      pics: assignedPics(data.pics, task.picIds),
    }))
    .sort((first, second) => second.updated.localeCompare(first.updated) || second.id - first.id)
    .filter(
      (task) =>
        (!filters.category || task.category === filters.category) &&
        (!filters.status || task.status === filters.status) &&
        (!query ||
          [task.title, taskKey(task.id), ...task.pics.map((pic) => pic.name)].some((item) =>
            item.toLocaleLowerCase('id').includes(query)
          ))
    );
}

export function recentActivity(data: LogBookDatabase, category?: string): ActivityView[] {
  const taskMap = new Map(data.tasks.map((task) => [task.id, task]));
  return data.events
    .map((event) => {
      const task = taskMap.get(event.task_id);
      if (!task) return null;
      if (category && task.category !== category) return null;
      return {
        ...event,
        title: task.title,
      };
    })
    .filter((item): item is ActivityView => Boolean(item))
    .sort((first, second) => second.created.localeCompare(first.created));
}

function csvCell(value: string | number | null | undefined): string {
  let text = String(value ?? '');
  if (/^\s*[=+\-@]/.test(text) || /^[\r\n\t]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function buildTasksCsv(tasks: TaskView[]): string {
  const header = [
    'ID',
    'Pekerjaan',
    'Kategori',
    'PIC',
    'Status',
    'Progres (%)',
    'Tanggal Start',
    'Tanggal Progres',
    'Tanggal Finish',
    'Deskripsi',
  ];

  const rows = [
    header,
    ...tasks.map((task) => [
      taskKey(task.id),
      task.title,
      task.category,
      task.pics.map((pic) => pic.name).join('; '),
      task.status,
      task.progress,
      task.start,
      task.progress_date || '',
      task.finish || '',
      task.details,
    ]),
  ];

  return `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
}
