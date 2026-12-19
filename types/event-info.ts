export type EventRule = {
  id: string;
  title: string;
  body: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type EventNote = {
  id: string;
  title: string;
  body: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type BroadcastStatus = "tersedia" | "menyusul" | "offline_only";

export type EventBroadcast = {
  id: string;
  status: BroadcastStatus;
  title: string;
  description: string;
  live_label: string;
  live_url: string | null;
  archive_label: string;
  archive_url: string | null;
  updated_at: string;
};

export type EventInfoPayload = {
  rules: EventRule[];
  notes: EventNote[];
  broadcast: EventBroadcast;
};
