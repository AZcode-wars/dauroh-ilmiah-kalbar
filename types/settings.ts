// Mendefinisikan tipe data untuk pengaturan jadwal pendaftaran dan kontak panitia
export type Settings = {
  id: string;
  registration_open_at: string;
  registration_close_at: string;
  contact_person_wa: string;
  event_start_at: string;
  event_date_label: string;
  event_location_label: string;
  event_theme: string;
  event_speaker: string;
  updated_at: string;
};
