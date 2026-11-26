import type {
  AttachmentResponse,
  ControlResponse,
  DirectoryResponse,
  IncidentResponse,
  MeNoteResponse,
  NotificationRecipient,
  Task,
  User,
  UserBrief,
  VacationScheduleResponse,
} from "@/types/api";
import type { JSONContent } from "@tiptap/react";

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

const HOUR = 3600000;
const DAY = 24 * HOUR;
const ago = (days: number, hours = 0) => new Date(Date.now() - days * DAY - hours * HOUR).toISOString();
const ahead = (days: number, hours = 0) => new Date(Date.now() + days * DAY + hours * HOUR).toISOString();
const dateOnly = (iso: string) => iso.slice(0, 10);
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const paginate = <T,>(items: T[], page: number, size: number) => items.slice((page - 1) * size, page * size);

const users: User[] = [
  { id: 1, username: "demo", first_name: "Демо", last_name: "Пользователь", role: "ADMIN", email: "demo@example.com", is_og: false, created_at: ago(300), updated_at: ago(2) },
  { id: 2, username: "aidar.serikov", first_name: "Айдар", last_name: "Сериков", role: "USER", email: "aidar.serikov@example.com", is_og: false, created_at: ago(280), updated_at: ago(10) },
  { id: 3, username: "madina.akhmetova", first_name: "Мадина", last_name: "Ахметова", role: "USER", email: "madina.akhmetova@example.com", is_og: false, created_at: ago(250), updated_at: ago(8) },
  { id: 4, username: "daniyar.kasymov", first_name: "Данияр", last_name: "Касымов", role: "USER", email: "daniyar.kasymov@example.com", is_og: false, created_at: ago(200), updated_at: ago(5) },
  { id: 5, username: "aliya.nurlanova", first_name: "Алия", last_name: "Нурланова", role: "ADMIN", email: "aliya.nurlanova@example.com", is_og: false, created_at: ago(180), updated_at: ago(3) },
  { id: 6, username: "og", first_name: "Оперативная", last_name: "группа", role: "USER", email: "og@example.com", is_og: true, created_at: ago(150), updated_at: ago(1) },
];

const brief = (id: number | null): UserBrief | null => {
  const user = users.find((u) => u.id === id);
  return user
    ? { id: user.id, username: user.username, first_name: user.first_name, last_name: user.last_name, is_og: user.is_og }
    : null;
};

const controlSeed: Array<[ControlResponse["area"], string, string, ControlResponse["frequency"], number, number, string, string]> = [
  ["TF", "Мониторинг SIM-box трафика", "Поиск абонентов с признаками SIM-box по профилю исходящего трафика", "ежедневно", 2, 3, "3", "Финансовый"],
  ["TF", "Контроль международного входящего трафика", "Сверка объёмов входящего международного трафика с данными операторов", "ежедневно", 3, 4, "3", "Финансовый"],
  ["IF", "Проверка подозрительных пополнений", "Выявление серий пополнений с одного источника на разные номера", "ежедневно", 4, 2, "2", "Репутационный"],
  ["IF", "Аномалии мобильных платежей", "Анализ всплесков мобильных платежей и возвратов", "еженедельно", 2, 4, "2", "Финансовый"],
  ["A2P", "Контроль A2P-рассылок по sender-ID", "Проверка новых sender-ID и шаблонов массовых рассылок", "ежедневно", 3, 2, "3", "Репутационный"],
  ["A2P", "Отчёт по спам-кампаниям", "Сводка по заблокированным и подозрительным кампаниям за неделю", "еженедельно", 4, 3, "1", "Операционный"],
  ["RA", "Сверка начислений с биллингом", "Сверка расчётов по тарифам и начислений за месяц", "ежемесячно", 5, 2, "2", "Финансовый"],
  ["RA", "Контроль тарифных изменений", "Проверка корректности применения новых тарифных планов", "ежемесячно", 2, 5, "2", "Операционный"],
  ["RA", "Сверка роуминговых расчётов", "Квартальная сверка расчётов с партнёрами по роумингу", "ежеквартально", 5, 3, "3", "Финансовый"],
  ["DEV", "Проверка качества дашбордов", "Контроль актуальности данных на дашбордах подразделения", "еженедельно", 6, 4, "1", "Операционный"],
  ["TF", "Анализ топ-10 направлений", "Недельный анализ топ-10 международных направлений по объёму", "еженедельно", 3, 2, "2", "Финансовый"],
  ["IF", "Ручной запрос по номерам", "Разовые проверки номеров по запросу подразделений", "по запросу", 4, 6, "1", "Операционный"],
];

const controls: ControlResponse[] = controlSeed.map(([area, name, description, frequency, responsible, backup, priority, risk], index) => ({
  id: index + 1,
  area,
  name,
  description,
  time_estimate: [30, 45, 60, 90, 120][index % 5],
  frequency,
  responsible_id: responsible,
  backup_id: backup,
  original_user_id: null,
  risk,
  priority,
  dashboard_url: `https://dashboards.example.com/control/${index + 1}`,
  status: index === 11 ? "SUSPENDED" : "ACTIVE",
  created_at: ago(200 - index * 5),
  updated_at: ago(index + 1),
}));

const withUsers = (control: ControlResponse) => ({
  ...control,
  responsible: brief(control.responsible_id),
  backup: brief(control.backup_id),
});

const controlBrief = (control: ControlResponse) => ({
  id: control.id,
  name: control.name,
  area: control.area,
  frequency: control.frequency,
  dashboard_url: control.dashboard_url ?? undefined,
  responsible_id: control.responsible_id,
  backup_id: control.backup_id,
  time_estimate: control.time_estimate,
  responsible: brief(control.responsible_id),
  priority: control.priority,
  risk: control.risk,
  description: control.description,
});

const taskStatuses = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "OVERDUE", "COMPLETED", "NOT_STARTED", "IN_PROGRESS", "COMPLETED"];
const taskComments = [null, "Проверка начата, ждём выгрузку данных", "Аномалий не выявлено", "Не успели из-за недоступности дашборда", "Найдено 3 подозрительных номера, переданы в ОГ", null, "Сверка в процессе", "Расхождений нет"];

const tasks: Task[] = Array.from({ length: 32 }, (_, index) => {
  const control = controls[index % 11];
  const status = taskStatuses[index % taskStatuses.length];
  const created = ago(Math.floor(index / 2) + (status === "COMPLETED" ? 2 : 0), index % 5);
  return {
    id: index + 1,
    user_id: status === "NOT_STARTED" ? null : control.responsible_id,
    control_id: control.id,
    start_time: status === "NOT_STARTED" ? null : created,
    end_time: status === "COMPLETED" ? ago(Math.floor(index / 2), 1) : null,
    deadline_time: status === "OVERDUE" ? ago(1 + (index % 3)) : status === "NOT_STARTED" && index % 4 === 0 ? ago(1) : ahead(1 + (index % 4), index % 6),
    comments: taskComments[index % taskComments.length],
    status,
    weekend_group_id: null,
    created_at: created,
    updated_at: created,
  };
});

const withControl = (task: Task) => {
  const control = controls.find((c) => c.id === task.control_id)!;
  return { ...task, control: controlBrief(control), user: brief(task.user_id) };
};

const incidents: IncidentResponse[] = [
  { id: 1, username: "aidar.serikov", task_id: 5, status: "Открыт", attachment: null, control_type: "TF", control_subtype: "SIM-box", detected_source: "Мониторинг трафика", reporting_month: "2026-11", occurrence_date: dateOnly(ago(6)), case_type: "Fraud", incident_name: "Серия SIM-box номеров в одном секторе", description: "Выявлено 14 номеров с одинаковым профилем исходящего международного трафика", risk: "Финансовый", category: "Трафик", problem_area: "Международный трафик", solution_date: null, close_date: null, taken_measures: "Номера переданы на блокировку", root_cause: "Нелегальная терминация трафика", estimated_loss: 1250000, opportunity_loss: null, bad_debt: null, prevented_savings: 900000, recovered_savings: null, overchange: null, kpi_calculation: null, service_abused: "Голосовой трафик", count_fraudulent_numbers: 14, confirmed_fraud: "Да", created_at: ago(6), updated_at: ago(5), approved_by_id: null, approved_at: null, rejected_by_id: null, rejected_at: null },
  { id: 2, username: "madina.akhmetova", task_id: 12, status: "На согласовании", attachment: null, control_type: "IF", control_subtype: "Пополнения", detected_source: "Жалоба клиента", reporting_month: "2026-11", occurrence_date: dateOnly(ago(4)), case_type: "Fraud", incident_name: "Подозрительные пополнения с одной карты", description: "Одна карта использовалась для пополнения 40 разных номеров за сутки", risk: "Репутационный", category: "Платежи", problem_area: "Пополнения", solution_date: null, close_date: null, taken_measures: "Карта добавлена в стоп-лист", root_cause: "Мошенничество с платёжными данными", estimated_loss: 480000, opportunity_loss: null, bad_debt: null, prevented_savings: 300000, recovered_savings: null, overchange: null, kpi_calculation: null, service_abused: "Пополнение баланса", count_fraudulent_numbers: 40, confirmed_fraud: "Да", created_at: ago(4), updated_at: ago(2), approved_by_id: null, approved_at: null, rejected_by_id: null, rejected_at: null },
  { id: 3, username: "daniyar.kasymov", task_id: 20, status: "Согласован", attachment: null, control_type: "A2P", control_subtype: "Спам", detected_source: "Контроль sender-ID", reporting_month: "2026-10", occurrence_date: dateOnly(ago(25)), case_type: "Spam", incident_name: "Массовая рассылка с поддельным sender-ID", description: "Рассылка от имени банка с фишинговой ссылкой, около 12 тысяч сообщений", risk: "Репутационный", category: "A2P", problem_area: "Рассылки", solution_date: dateOnly(ago(23)), close_date: dateOnly(ago(22)), taken_measures: "Sender-ID заблокирован, клиент уведомлён", root_cause: "Компрометация учётной записи партнёра", estimated_loss: 0, opportunity_loss: 150000, bad_debt: null, prevented_savings: 600000, recovered_savings: 0, overchange: null, kpi_calculation: null, service_abused: "A2P SMS", count_fraudulent_numbers: 0, confirmed_fraud: "Нет", created_at: ago(25), updated_at: ago(22), approved_by_id: 1, approved_at: ago(22), rejected_by_id: null, rejected_at: null },
  { id: 4, username: "aliya.nurlanova", task_id: 25, status: "Отклонён", attachment: null, control_type: "RA", control_subtype: "Тарифы", detected_source: "Сверка с биллингом", reporting_month: "2026-10", occurrence_date: dateOnly(ago(18)), case_type: "Revenue", incident_name: "Расхождение в начислениях по тарифу", description: "Расхождение 0,3% между биллингом и сверочным отчётом", risk: "Финансовый", category: "Начисления", problem_area: "Тарификация", solution_date: null, close_date: null, taken_measures: "Требуется уточнение данных", root_cause: "Задержка загрузки справочника", estimated_loss: 90000, opportunity_loss: null, bad_debt: null, prevented_savings: null, recovered_savings: null, overchange: 90000, kpi_calculation: null, service_abused: null, count_fraudulent_numbers: null, confirmed_fraud: "Нет", created_at: ago(18), updated_at: ago(15), approved_by_id: null, approved_at: null, rejected_by_id: 1, rejected_at: ago(15) },
  { id: 5, username: "aidar.serikov", task_id: 28, status: "Открыт", attachment: null, control_type: "TF", control_subtype: "Направления", detected_source: "Недельный анализ", reporting_month: "2026-11", occurrence_date: dateOnly(ago(2)), case_type: "Fraud", incident_name: "Всплеск трафика на экзотическое направление", description: "Рост трафика на одно из направлений в 6 раз за 3 дня", risk: "Финансовый", category: "Трафик", problem_area: "Международный трафик", solution_date: null, close_date: null, taken_measures: null, root_cause: null, estimated_loss: null, opportunity_loss: null, bad_debt: null, prevented_savings: null, recovered_savings: null, overchange: null, kpi_calculation: null, service_abused: "Голосовой трафик", count_fraudulent_numbers: 6, confirmed_fraud: null, created_at: ago(2), updated_at: ago(2), approved_by_id: null, approved_at: null, rejected_by_id: null, rejected_at: null },
];

const vacations: VacationScheduleResponse[] = [
  [2, 3, 17, "ANNUAL_LEAVE", "ACTIVE"],
  [3, -2, 5, "SICK_LEAVE", "ACTIVE"],
  [4, 10, 14, "BUSINESS_TRIP", "ACTIVE"],
  [5, 30, 44, "ANNUAL_LEAVE", "ACTIVE"],
  [2, -40, -33, "ANNUAL_LEAVE", "ACTIVE"],
  [4, 20, 22, "BUSINESS_TRIP", "CANCELLED"],
].map(([userId, from, to, type, status], index) => ({
  id: index + 1,
  user_id: userId as number,
  start_date: dateOnly(ahead(from as number)),
  end_date: dateOnly(ahead(to as number)),
  vacation_type: type as VacationScheduleResponse["vacation_type"],
  status: status as VacationScheduleResponse["status"],
  created_at: ago(30),
  updated_at: ago(30),
}));

const notificationSeed: Array<[string, string, string, number | null, boolean, boolean]> = [
  ["Новая задача: Мониторинг SIM-box трафика", "system", "<p>Создана новая задача <b>Мониторинг SIM-box трафика</b>. Срок выполнения — сегодня до 18:00.</p>", null, false, false],
  ["Ошибка на дашборде: Аномалии мобильных платежей", "aidar.serikov", "<p>Дашборд не загружает данные за последние сутки. Нужна помощь ответственного.</p>", 3, false, false],
  ["Обновлён инцидент: Подозрительные пополнения", "madina.akhmetova", "<p>Инцидент отправлен на согласование. Просьба проверить описание и меры.</p>", null, true, true],
  ["Запрос доступа к заметке", "daniyar.kasymov", "<p>Пользователь запрашивает доступ на чтение к заметке <b>Регламент блокировки номеров</b>.</p>", null, false, false],
  ["Задача выполнена: Контроль A2P-рассылок по sender-ID", "system", "<p>Задача завершена без замечаний.</p>", null, true, true],
];

const notifications: NotificationRecipient[] = notificationSeed.map(([title, sender, html, responsible, isRead, withIncident], index) => {
  const created = ago(index, index * 2);
  return {
    id: index + 1,
    notification_id: index + 1,
    recipient_id: 1,
    is_read: isRead,
    read_at: isRead ? created : null,
    user: brief(1),
    notification: {
      id: index + 1,
      notification_type: index === 2 ? "INCIDENT_UPDATED" : "TASK_CREATED",
      responsible_user_id: responsible,
      sender,
      title,
      html_content: html,
      error_message: index === 1 ? "Нет данных за последние 24 часа" : null,
      created_at: created,
      preview: html.replace(/<[^>]+>/g, "").slice(0, 80),
      responsible_user: brief(responsible),
      start_time: null,
      end_time: null,
      is_system_request: index === 3,
      request_note_id: index === 3 ? 2 : null,
      request_edit_mode: false,
      requester_user_id: index === 3 ? 4 : null,
      access_granted: false,
      is_incident_approval: withIncident,
      incident_id: withIncident ? 2 : null,
      incident_status: withIncident ? "На согласовании" : null,
    },
  };
});

const doc = (...content: JSONContent[]): JSONContent => ({ type: "doc", content });
const heading = (text: string): JSONContent => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });
const paragraph = (text: string): JSONContent => ({ type: "paragraph", content: [{ type: "text", text }] });
const bullets = (items: string[]): JSONContent => ({
  type: "bulletList",
  content: items.map((text) => ({ type: "listItem", content: [paragraph(text)] })),
});

const directories: DirectoryResponse[] = [
  { id: 1, name: "Регламенты", created_at: ago(120), updated_at: ago(10) },
  { id: 2, name: "Инструкции по фроду", created_at: ago(100), updated_at: ago(7) },
  { id: 3, name: "Заметки команды", created_at: ago(60), updated_at: ago(1) },
];

const noteSeed: Array<[number, string, number, string[], JSONContent]> = [
  [1, "Регламент блокировки номеров", 1, ["регламент", "mfs"], doc(heading("Когда блокируем номер"), paragraph("Номер блокируется после подтверждения признаков мошенничества двумя независимыми источниками."), bullets(["Проверить номер в MFS", "Добавить комментарий в Atlas", "Зафиксировать инцидент"]))],
  [2, "Чек-лист ежедневных контролей", 1, ["регламент"], doc(heading("Утренний обход"), bullets(["Дашборд SIM-box", "Входящий международный трафик", "Подозрительные пополнения", "A2P sender-ID"]), paragraph("Все отклонения фиксируются в комментарии к задаче."))],
  [3, "Признаки SIM-box", 2, ["фрод", "трафик"], doc(heading("Основные признаки"), bullets(["Высокая доля исходящих звонков за рубеж", "Короткие вызовы без входящих", "Отсутствие мобильности абонента"]), paragraph("При сочетании двух и более признаков номер передаётся в оперативную группу."))],
  [4, "Фишинговые рассылки A2P", 2, ["фрод", "a2p"], doc(heading("Как распознать"), paragraph("Подмена sender-ID банков, короткие ссылки, срочность в тексте."), bullets(["Блокировать sender-ID", "Уведомить партнёра", "Собрать примеры сообщений"]))],
  [5, "Протокол эскалации инцидентов", 2, ["регламент", "фрод"], doc(heading("Уровни эскалации"), bullets(["Уровень 1 — исполнитель", "Уровень 2 — ответственный за контроль", "Уровень 3 — руководитель направления"]))],
  [6, "Идеи по автоматизации", 3, ["идеи"], doc(heading("Что можно автоматизировать"), bullets(["Генерация ежедневных задач", "Уведомления о просрочках", "Выгрузка отчётов в Excel"]))],
  [7, "Заметки со встречи по итогам месяца", 3, ["встречи"], doc(heading("Итоги ноября"), paragraph("Закрыто 94% задач в срок. Основные просрочки связаны с недоступностью дашбордов."), bullets(["Обновить дашборды", "Пересмотреть приоритеты", "Назначить дублёров"]))],
];

const tagIds = new Map<string, number>();
const tagOf = (name: string) => {
  if (!tagIds.has(name)) tagIds.set(name, tagIds.size + 1);
  return { id: tagIds.get(name)!, name };
};

const notes: MeNoteResponse[] = noteSeed.map(([id, name, directoryId, tags, content], index) => ({
  id,
  name,
  content,
  last_version: content,
  directory_id: directoryId,
  creater_id: 1 + (index % 3),
  last_modifier_id: 1 + (index % 3),
  editor_id: null,
  tags: tags.map(tagOf),
  is_editing: false,
  editing_started_at: null,
  can_edit_ids: [1],
  can_read_ids: [1, 2, 3, 4, 5],
  created_at: ago(60 - index * 5),
  updated_at: ago(index),
}));

const noteEdges = [
  { source: 1, target: 2 },
  { source: 1, target: 5 },
  { source: 2, target: 3 },
  { source: 3, target: 4 },
  { source: 3, target: 5 },
  { source: 4, target: 5 },
  { source: 6, target: 2 },
  { source: 7, target: 6 },
  { source: 7, target: 1 },
];

const attachments: AttachmentResponse[] = [
  { id: 1, note_id: 1, path: "demo/scheme.pdf", original_name: "Схема блокировки.pdf", mime_type: "application/pdf", size_bytes: 184320 },
  { id: 2, note_id: 3, path: "demo/traffic.xlsx", original_name: "Пример профиля трафика.xlsx", mime_type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", size_bytes: 52480 },
];

const noteWithAll = (note: MeNoteResponse) => ({
  ...note,
  creater: brief(note.creater_id),
  last_modifier: brief(note.last_modifier_id),
  editor: brief(note.editor_id),
  can_read: users.filter((u) => note.can_read_ids.includes(u.id)).map((u) => brief(u.id)!),
  can_edit: users.filter((u) => note.can_edit_ids.includes(u.id)).map((u) => brief(u.id)!),
});

const mfsLog = [
  { id: 1, username: "aidar.serikov", action: "BLOCK", msisdns_text: "77010000001\n77010000002\n77010000003", summary_ok: 3, summary_skipped: 0, summary_error: 0, created_at: ago(0, 3) },
  { id: 2, username: "madina.akhmetova", action: "CHECK", msisdns_text: "77020000011\n77020000012", summary_ok: 2, summary_skipped: 0, summary_error: 0, created_at: ago(1) },
  { id: 3, username: "demo", action: "NOTE_ADD_FULL", msisdns_text: "77010000001\n77010000002", summary_ok: 2, summary_skipped: 0, summary_error: 0, created_at: ago(2) },
  { id: 4, username: "daniyar.kasymov", action: "UNBLOCK", msisdns_text: "77030000021", summary_ok: 1, summary_skipped: 0, summary_error: 0, created_at: ago(4) },
  { id: 5, username: "aidar.serikov", action: "BLOCK", msisdns_text: "77010000031\n77010000032\n77010000033\n77010000034", summary_ok: 2, summary_skipped: 1, summary_error: 1, created_at: ago(6) },
];

const tele2Logs = [
  { id: 1, numbers: ["77010000101", "77010000102"], name: "tele2_export_1.csv", status: "SUCCESS" },
  { id: 2, numbers: ["77010000111"], name: "tele2_export_2.csv", status: "SUCCESS" },
  { id: 3, numbers: ["77010000121", "77010000122", "77010000123"], name: null, status: "PENDING" },
  { id: 4, numbers: ["77010000131"], name: null, status: "ERROR" },
];

const numberLogs = [
  { id: 1, sql_request: "SELECT full_name, iin, balance\nFROM subscribers\nWHERE phone_number IN ('77010000001', '77010000002');", created_at: ago(1) },
  { id: 2, sql_request: "SELECT tariff_plan_id, name_of_tariff_plan\nFROM subscriber_tariffs\nWHERE phone_number = '77020000011';", created_at: ago(3) },
  { id: 3, sql_request: "SELECT payment_date, payment_amount\nFROM payments\nWHERE phone_number = '77030000021'\n  AND payment_date >= CURRENT_DATE - INTERVAL '1 year';", created_at: ago(5) },
];

const nextId = (items: Array<{ id: number }>) => items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
const num = (value: string | null, fallback: number) => (value ? Number(value) : fallback);
const asRecord = (value: unknown) => (value ?? {}) as Record<string, unknown>;

const parseNumbers = (text: unknown) =>
  String(text ?? "")
    .split(/[\s,;]+/)
    .filter(Boolean);

export const demoBlob = (text: string, type = "text/plain") =>
  new Blob(["﻿" + text], { type: `${type};charset=utf-8` });

export const demoDownload = (filename: string) => {
  const url = URL.createObjectURL(demoBlob("Демо-режим: файл создан для примера.\nДанные вымышленные.\n"));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

export const demoOpenFile = () => {
  const url = URL.createObjectURL(demoBlob("Демо-режим: вложение создано для примера.\n"));
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

export async function demoRequest(endpoint: string, method: string, rawBody: unknown): Promise<unknown> {
  await pause(150);
  const url = new URL(endpoint, "http://demo");
  const path = url.pathname.replace(/\/+$/, "");
  const query = url.searchParams;
  const body = asRecord(rawBody);
  const page = num(query.get("page"), 1);

  type Handler = (m: RegExpMatchArray) => unknown;
  const routes: Array<[string, RegExp, Handler]> = [
    ["POST", /^\/auth\/login$/, () => ({ access_token: "demo-access", refresh_token: "demo-refresh", token_type: "bearer" })],
    ["GET", /^\/auth\/me$/, () => ({ ...users[0], must_change_password: false })],

    ["GET", /^\/user$/, () => paginate(users, page, num(query.get("limit"), 20))],
    ["GET", /^\/user\/by_username\/(.+)$/, (m) => users.find((u) => u.username === m[1]) ?? null],
    ["PATCH", /^\/user\/\d+\/password$/, () => null],
    ["GET", /^\/user\/(\d+)$/, (m) => users.find((u) => u.id === Number(m[1])) ?? null],

    ["GET", /^\/controls$/, () => {
      const search = (query.get("search") ?? "").toLowerCase();
      const filtered = controls
        .filter((c) => !query.get("area") || c.area === query.get("area"))
        .filter((c) => !query.get("control_status") || c.status === query.get("control_status"))
        .filter((c) => !query.get("frequency") || c.frequency === query.get("frequency"))
        .filter((c) => !query.get("responsible_id") || c.responsible_id === Number(query.get("responsible_id")))
        .filter((c) => !search || c.name.toLowerCase().includes(search));
      const perPage = num(query.get("per_page"), 20);
      return { controls: paginate(filtered, page, perPage).map(withUsers), offset: (page - 1) * perPage, limit: perPage, total: filtered.length };
    }],
    ["POST", /^\/controls$/, () => {
      const created = { ...body, id: nextId(controls), status: "ACTIVE", original_user_id: null, created_at: ago(0), updated_at: ago(0) } as unknown as ControlResponse;
      controls.unshift(created);
      return created;
    }],
    ["PATCH", /^\/controls\/(\d+)\/change-status$/, (m) => {
      const control = controls.find((c) => c.id === Number(m[1]));
      if (control) control.status = control.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
      return null;
    }],
    ["GET", /^\/controls\/(\d+)$/, (m) => controls.find((c) => c.id === Number(m[1])) ?? null],
    ["PATCH", /^\/controls\/(\d+)$/, (m) => {
      const control = controls.find((c) => c.id === Number(m[1]));
      if (control) Object.assign(control, body, { updated_at: ago(0) });
      return control ?? null;
    }],
    ["DELETE", /^\/controls\/(\d+)$/, (m) => {
      const index = controls.findIndex((c) => c.id === Number(m[1]));
      if (index >= 0) controls.splice(index, 1);
      return null;
    }],

    ["GET", /^\/tasks\/tasks-with-controls$/, () => {
      const search = (query.get("search") ?? "").toLowerCase();
      const statuses = query.getAll("status");
      const areas = query.getAll("area");
      const filtered = tasks
        .map(withControl)
        .filter((t) => !statuses.length || statuses.includes(t.status))
        .filter((t) => !areas.length || areas.includes(t.control.area))
        .filter((t) => !query.get("frequency") || t.control.frequency === query.get("frequency"))
        .filter((t) => !query.get("user_id") || t.user_id === Number(query.get("user_id")))
        .filter((t) => !query.get("responsible_id") || t.control.responsible_id === Number(query.get("responsible_id")))
        .filter((t) => !search || t.control.name.toLowerCase().includes(search) || (t.comments ?? "").toLowerCase().includes(search))
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
      const limit = num(query.get("limit"), 20);
      return { task_list: paginate(filtered, page, limit), offset: (page - 1) * limit, limit, total: filtered.length };
    }],
    ["POST", /^\/tasks\/trigger-tasks-generator$/, () => ({ daily: 4, weekly: 2, monthly: 0, quarterly: 0, overdue_updated: 1, total_created: 6 })],
    ["GET", /^\/tasks\/not-started$/, () => tasks.filter((t) => t.status === "NOT_STARTED")],
    ["GET", /^\/tasks\/in-progress$/, () => tasks.filter((t) => t.status === "IN_PROGRESS")],
    ["GET", /^\/tasks\/completed$/, () => tasks.filter((t) => t.status === "COMPLETED")],
    ["GET", /^\/tasks\/overdue$/, () => tasks.filter((t) => t.status === "OVERDUE")],
    ["GET", /^\/tasks\/(\d+)\/with-controls$/, (m) => {
      const task = tasks.find((t) => t.id === Number(m[1]));
      return task ? withControl(task) : null;
    }],
    ["POST", /^\/tasks\/(\d+)\/start$/, (m) => {
      const task = tasks.find((t) => t.id === Number(m[1]));
      if (task) Object.assign(task, { status: "IN_PROGRESS", user_id: 1, start_time: ago(0), updated_at: ago(0) });
      return task ?? null;
    }],
    ["POST", /^\/tasks\/(\d+)\/complete$/, (m) => {
      const task = tasks.find((t) => t.id === Number(m[1]));
      if (task) Object.assign(task, { status: "COMPLETED", end_time: ago(0), updated_at: ago(0) });
      return task ?? null;
    }],
    ["GET", /^\/tasks\/(\d+)$/, (m) => tasks.find((t) => t.id === Number(m[1])) ?? null],
    ["PATCH", /^\/tasks\/(\d+)$/, (m) => {
      const task = tasks.find((t) => t.id === Number(m[1]));
      if (task) Object.assign(task, body, { updated_at: ago(0) });
      return task ?? null;
    }],

    ["GET", /^\/vacation-schedule$/, () => {
      const search = (query.get("search") ?? "").toLowerCase();
      const filtered = vacations
        .filter((v) => !query.get("status") || v.status === query.get("status"))
        .filter((v) => !query.get("vacation_type") || v.vacation_type === query.get("vacation_type"))
        .map((v) => ({ ...v, user: brief(v.user_id) }))
        .filter((v) => !search || `${v.user?.first_name} ${v.user?.last_name}`.toLowerCase().includes(search));
      const limit = num(query.get("limit"), 20);
      return { vacations: paginate(filtered, page, limit), offset: (page - 1) * limit, limit, total: filtered.length };
    }],
    ["POST", /^\/vacation-schedule$/, () => {
      const created = { vacation_type: "ANNUAL_LEAVE", status: "ACTIVE", ...body, id: nextId(vacations), created_at: ago(0), updated_at: ago(0) } as unknown as VacationScheduleResponse;
      vacations.push(created);
      return created;
    }],
    ["GET", /^\/vacation-schedule\/(\d+)$/, (m) => vacations.find((v) => v.id === Number(m[1])) ?? null],
    ["PATCH", /^\/vacation-schedule\/(\d+)$/, (m) => {
      const vacation = vacations.find((v) => v.id === Number(m[1]));
      if (vacation) Object.assign(vacation, body, { updated_at: ago(0) });
      return vacation ?? null;
    }],
    ["DELETE", /^\/vacation-schedule\/(\d+)$/, (m) => {
      const index = vacations.findIndex((v) => v.id === Number(m[1]));
      if (index >= 0) vacations.splice(index, 1);
      return null;
    }],

    ["GET", /^\/incidents$/, () => {
      const filtered = incidents
        .filter((i) => !query.get("status") || i.status === query.get("status"))
        .filter((i) => !query.get("case_type") || i.case_type === query.get("case_type"));
      return paginate(filtered, page, num(query.get("limit"), 20));
    }],
    ["POST", /^\/incidents$/, () => {
      const created = { status: "Открыт", ...body, id: nextId(incidents), username: "demo", attachment: null, created_at: ago(0), updated_at: ago(0), approved_by_id: null, approved_at: null, rejected_by_id: null, rejected_at: null } as unknown as IncidentResponse;
      incidents.unshift(created);
      return created;
    }],
    ["PATCH", /^\/incidents\/(\d+)\/status$/, (m) => {
      const incident = incidents.find((i) => i.id === Number(m[1]));
      if (incident) Object.assign(incident, { status: body.status, updated_at: ago(0) });
      return incident ?? null;
    }],
    ["GET", /^\/incidents\/(\d+)$/, (m) => incidents.find((i) => i.id === Number(m[1])) ?? null],
    ["PATCH", /^\/incidents\/(\d+)$/, (m) => {
      const incident = incidents.find((i) => i.id === Number(m[1]));
      if (incident) Object.assign(incident, body, { updated_at: ago(0) });
      return incident ?? null;
    }],
    ["DELETE", /^\/incidents\/(\d+)$/, (m) => {
      const index = incidents.findIndex((i) => i.id === Number(m[1]));
      if (index >= 0) incidents.splice(index, 1);
      return null;
    }],

    ["GET", /^\/mfs$/, () => mfsLog],
    ["POST", /^\/mfs\/action$/, () => {
      const action = String(body.action ?? "CHECK");
      const msisdns = parseNumbers(body.msisdns);
      const statusByAction: Record<string, [string, string]> = {
        BLOCK: ["blocked", "Номер заблокирован"],
        UNBLOCK: ["unblocked", "Номер разблокирован"],
        CHECK: ["blocked", "Номер в чёрном списке"],
      };
      const results = msisdns.map((msisdn, index) => {
        if (index % 5 === 4) return { msisdn, status: "not_found", message: "Номер не найден" };
        const [status, message] = statusByAction[action] ?? ["blocked", "Выполнено"];
        return { msisdn, status: action === "CHECK" && index % 3 === 2 ? "not_blocked" : status, message };
      });
      const ok = results.filter((r) => r.status !== "not_found").length;
      mfsLog.unshift({ id: nextId(mfsLog), username: "demo", action, msisdns_text: msisdns.join("\n"), summary_ok: ok, summary_skipped: results.length - ok, summary_error: 0, created_at: ago(0) });
      return { action, results, summary: { total: results.length, ok, skipped: results.length - ok, error: 0 } };
    }],
    ["GET", /^\/mfs\/(\d+)$/, (m) => mfsLog.find((l) => l.id === Number(m[1])) ?? null],

    ["GET", /^\/atlas\/status$/, () => ({ status: "ok" })],
    ["POST", /^\/atlas\/note$/, () => ({ status: "ok" })],

    ["GET", /^\/tele2$/, () => {
      const limit = num(query.get("limit"), 20);
      return { log_list: paginate(tele2Logs, page, limit), offset: (page - 1) * limit, limit, total: tele2Logs.length };
    }],
    ["POST", /^\/tele2$/, () => {
      const created = { id: nextId(tele2Logs), numbers: parseNumbers(body.numbers), name: null, status: "PENDING" };
      tele2Logs.unshift(created);
      return created;
    }],

    ["GET", /^\/notifications\/unread-count$/, () => ({ unread_count: notifications.filter((n) => !n.is_read).length })],
    ["GET", /^\/notifications$/, () => {
      const isRead = query.get("is_read");
      const filtered = notifications.filter((n) => isRead === null || n.is_read === (isRead === "true"));
      const limit = num(query.get("limit"), 20);
      return { notifications: paginate(filtered, page, limit), offset: (page - 1) * limit, limit, total: filtered.length };
    }],
    ["POST", /^\/notifications\/create_task_error_notification$/, () => notifications[1].notification],
    ["POST", /^\/notifications\/system-notification\/\d+\/note$/, () => notifications[3].notification],
    ["POST", /^\/notifications\/(\d+)\/read$/, (m) => {
      const item = notifications.find((n) => n.id === Number(m[1]));
      if (item) Object.assign(item, { is_read: true, read_at: ago(0) });
      return { status: "ok" };
    }],
    ["PATCH", /^\/notifications\/(\d+)\/become_responsible_user$/, (m) => {
      const item = notifications.find((n) => n.id === Number(m[1]));
      if (item) Object.assign(item.notification, { responsible_user_id: 1, responsible_user: brief(1), start_time: ago(0) });
      return { status: "ok" };
    }],
    ["PATCH", /^\/notifications\/(\d+)\/end_notificaiton_task$/, (m) => {
      const item = notifications.find((n) => n.id === Number(m[1]));
      if (item) item.notification.end_time = ago(0);
      return { status: "ok" };
    }],
    ["POST", /^\/notifications$/, () => ({ status: "ok" })],
    ["GET", /^\/notifications\/(\d+)$/, (m) => notifications.find((n) => n.id === Number(m[1])) ?? null],

    ["GET", /^\/me-note\/search$/, () => {
      const q = (query.get("q") ?? "").toLowerCase();
      return notes
        .filter((n) => (n.name ?? "").toLowerCase().includes(q))
        .slice(0, num(query.get("limit"), 10))
        .map((n) => ({ id: n.id, name: n.name }));
    }],
    ["GET", /^\/me-note\/graph$/, () => ({ nodes: notes.map((n) => ({ id: n.id, name: n.name })), edges: noteEdges })],
    ["GET", /^\/me-note$/, () => {
      const perPage = num(query.get("per_page"), 20);
      return { list: paginate(notes, page, perPage), offset: (page - 1) * perPage, limit: perPage, total: notes.length };
    }],
    ["POST", /^\/me-note$/, () => {
      const created: MeNoteResponse = {
        name: null, content: null, last_version: null, directory_id: 1, ...body,
        id: nextId(notes), creater_id: 1, last_modifier_id: 1, editor_id: null,
        tags: ((body.tags as string[] | undefined) ?? []).map(tagOf),
        is_editing: false, editing_started_at: null, can_edit_ids: [1], can_read_ids: [1], created_at: ago(0), updated_at: ago(0),
      } as MeNoteResponse;
      notes.push(created);
      return created;
    }],
    ["DELETE", /^\/me-note$/, () => {
      query.getAll("note_ids").forEach((id) => {
        const index = notes.findIndex((n) => n.id === Number(id));
        if (index >= 0) notes.splice(index, 1);
      });
      return null;
    }],
    ["GET", /^\/me-note\/(\d+)\/backlinks$/, (m) =>
      notes.filter((n) => noteEdges.some((e) => e.target === Number(m[1]) && e.source === n.id))],
    ["PATCH", /^\/me-note\/(\d+)\/(start-edit|stop-edit)$/, () => null],
    ["PATCH", /^\/me-note\/(\d+)\/give-(reader|editor)-root$/, (m) => {
      const note = notes.find((n) => n.id === Number(m[1]));
      const userId = Number(query.get("user_id"));
      const key = m[2] === "reader" ? "can_read_ids" : "can_edit_ids";
      if (note && !note[key].includes(userId)) note[key].push(userId);
      return note ? noteWithAll(note) : null;
    }],
    ["DELETE", /^\/me-note\/(\d+)\/(reader|editor)-root$/, (m) => {
      const note = notes.find((n) => n.id === Number(m[1]));
      const userId = Number(query.get("user_id"));
      const key = m[2] === "reader" ? "can_read_ids" : "can_edit_ids";
      if (note) note[key] = note[key].filter((id) => id !== userId);
      return note ? noteWithAll(note) : null;
    }],
    ["GET", /^\/me-note\/(\d+)\/attachments$/, (m) => attachments.filter((a) => a.note_id === Number(m[1]))],
    ["POST", /^\/me-note\/(\d+)\/attachments$/, (m) => {
      const added = ((rawBody as FormData).getAll("files") as File[]).map((file, index) => ({
        id: nextId(attachments) + index, note_id: Number(m[1]), path: `demo/${file.name}`,
        original_name: file.name, mime_type: file.type || "application/octet-stream", size_bytes: file.size,
      }));
      attachments.push(...added);
      return added;
    }],
    ["DELETE", /^\/me-note\/(\d+)\/attachments\/(\d+)$/, (m) => {
      const index = attachments.findIndex((a) => a.id === Number(m[2]));
      if (index >= 0) attachments.splice(index, 1);
      return null;
    }],
    ["GET", /^\/me-note\/(\d+)$/, (m) => {
      const note = notes.find((n) => n.id === Number(m[1]));
      return note ? noteWithAll(note) : null;
    }],
    ["PATCH", /^\/me-note\/(\d+)$/, (m) => {
      const note = notes.find((n) => n.id === Number(m[1]));
      if (!note) return null;
      const { tags, ...rest } = body;
      Object.assign(note, rest, { updated_at: ago(0), last_modifier_id: 1 });
      if (Array.isArray(tags)) note.tags = (tags as string[]).map(tagOf);
      return note;
    }],

    ["GET", /^\/directory$/, () => {
      const perPage = num(query.get("per_page"), 20);
      return { list: paginate(directories, page, perPage), offset: (page - 1) * perPage, limit: perPage, total: directories.length };
    }],
    ["POST", /^\/directory$/, () => {
      const created = { name: String(body.name ?? "Новая папка"), id: nextId(directories), created_at: ago(0), updated_at: ago(0) };
      directories.push(created);
      return created;
    }],
    ["GET", /^\/directory\/(\d+)\/with-files$/, (m) => {
      const directory = directories.find((d) => d.id === Number(m[1]));
      return directory ? { ...directory, files: notes.filter((n) => n.directory_id === directory.id) } : null;
    }],
    ["GET", /^\/directory\/(\d+)$/, (m) => directories.find((d) => d.id === Number(m[1])) ?? null],
    ["PATCH", /^\/directory\/(\d+)$/, (m) => {
      const directory = directories.find((d) => d.id === Number(m[1]));
      if (directory) Object.assign(directory, body, { updated_at: ago(0) });
      return directory ?? null;
    }],
    ["DELETE", /^\/directory\/(\d+)$/, (m) => {
      const index = directories.findIndex((d) => d.id === Number(m[1]));
      if (index >= 0) directories.splice(index, 1);
      return null;
    }],

    ["POST", /^\/number_information\/get-info$/, () => ({
      id: 1, phone_number: String(body.phone_number ?? "77010000001"), full_name: "Иванов Иван Иванович", iin: "000000000000",
      account_number: "100200300", client_type: "B2C", client_category: "Массовый", payment_type: "Предоплата", client_status: "Активен",
      subscriber_status: "Активен", number_status: "Занят", name_of_tariff_plan: "Демо-тариф", balance: "1250.50",
    })],
    ["GET", /^\/number_information\/logs$/, () => numberLogs],
    ["GET", /^\/number_information\/logs\/(\d+)$/, (m) => numberLogs.find((l) => l.id === Number(m[1])) ?? null],
  ];

  for (const [routeMethod, pattern, handler] of routes) {
    if (routeMethod !== method) continue;
    const match = path.match(pattern);
    if (match) return structuredClone(handler(match));
  }

  return null;
}
