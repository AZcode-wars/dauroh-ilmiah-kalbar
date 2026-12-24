import { z } from "zod";
import { KABUPATEN_KALBAR } from "@/lib/constants";

// Regex untuk memvalidasi format nomor WhatsApp Indonesia (dimulai dengan 08 atau 628)
const nomorWaSchema = z.string().regex(/^(08|628)[0-9]{8,13}$/, "Nomor Whatsapp Tidak Valid!");

// Skema validasi utama untuk pendaftaran peserta menggunakan Zod
export const registerPesertaSchema = z.object({
  nama: z.string().trim().min(1, "Harap Nama Lengkap diisi terlebih dahulu!"),
  nomor_wa: nomorWaSchema,
  menginap: z.boolean(),
  asal: z.enum(KABUPATEN_KALBAR, { message: "Harap Asal diisi terlebih dahulu!" }),
  jenis_kelamin: z.enum(["ikhwan", "akhwat"], { message: "Harap Jenis Kelamin dipilih!" }),
  membawa_rombongan: z.boolean(),
  amir_safar: z.string().trim().max(100).nullable(),
  driver: z.string().trim().max(100).nullable(),
  rombongan_ikhwan_dewasa: z.coerce.number().int().min(0).max(100),
  rombongan_ikhwan_anak: z.coerce.number().int().min(0).max(100),
  rombongan_akhwat_dewasa: z.coerce.number().int().min(0).max(100),
  rombongan_akhwat_anak: z.coerce.number().int().min(0).max(100),
  is_asatidzah: z.boolean(),
  jumlah_asatidzah: z.coerce.number().int().min(0).max(100),
  keterangan: z.string().trim().max(500).nullable(),
  tipe_waktu_berangkat: z.enum(["jam_pasti", "fleksibel"]),
  waktu_berangkat: z.string().nullable(),
  deskripsi_berangkat: z.string().trim().nullable(),
  tipe_waktu_kepulangan: z.enum(["jam_pasti", "fleksibel"]),
  waktu_kepulangan: z.string().nullable(),
  deskripsi_kepulangan: z.string().trim().nullable(),
  jenis_kendaraan: z.enum(["motor", "mobil", "angkutan_umum"]),
}).superRefine((data, ctx) => {
  // Validasi: Jika membawa rombongan, Amir Safar wajib diisi
  if (data.membawa_rombongan && !data.amir_safar) {
    ctx.addIssue({ code: "custom", path: ["amir_safar"], message: "Harap Amir Safar diisi terlebih dahulu!" });
  }

  // Validasi: Driver wajib untuk kendaraan pribadi (motor/mobil) saat membawa rombongan
  if (data.membawa_rombongan && data.jenis_kendaraan !== "angkutan_umum" && !data.driver) {
    ctx.addIssue({ code: "custom", path: ["driver"], message: "Harap Driver diisi terlebih dahulu!" });
  }

  // Validasi: Saat membawa rombongan, minimal satu rincian rombongan harus lebih dari 0
  const totalRombongan =
    data.rombongan_ikhwan_dewasa + data.rombongan_ikhwan_anak + data.rombongan_akhwat_dewasa + data.rombongan_akhwat_anak;
  if (data.membawa_rombongan && totalRombongan <= 0) {
    ctx.addIssue({ code: "custom", path: ["rombongan_ikhwan_dewasa"], message: "Harap rincian rombongan diisi terlebih dahulu!" });
  }

  // Validasi: Asatidzah adalah subset dari orang dewasa dalam rombongan (tidak menambah headcount)
  if (data.jumlah_asatidzah > data.rombongan_ikhwan_dewasa + data.rombongan_akhwat_dewasa) {
    ctx.addIssue({ code: "custom", path: ["jumlah_asatidzah"], message: "Jumlah asatidzah tidak boleh melebihi jumlah dewasa" });
  }

  // Validasi: Jika tidak membawa rombongan, semua rincian rombongan dan asatidzah harus 0 agar headcount tidak ambigu
  if (!data.membawa_rombongan) {
    if (
      data.rombongan_ikhwan_dewasa !== 0 ||
      data.rombongan_ikhwan_anak !== 0 ||
      data.rombongan_akhwat_dewasa !== 0 ||
      data.rombongan_akhwat_anak !== 0
    ) {
      ctx.addIssue({ code: "custom", path: ["rombongan_ikhwan_dewasa"], message: "Rincian rombongan harus 0 jika tidak membawa rombongan" });
    }
    if (data.jumlah_asatidzah !== 0) {
      ctx.addIssue({ code: "custom", path: ["jumlah_asatidzah"], message: "Jumlah asatidzah harus 0 jika tidak membawa rombongan" });
    }
  }

  // Validasi: Berdasarkan tipe yang dipilih, periksa field waktu keberangkatan yang sesuai
  if (data.tipe_waktu_berangkat === "jam_pasti" && !data.waktu_berangkat) {
    ctx.addIssue({ code: "custom", path: ["waktu_berangkat"], message: "Harap Waktu Berangkat diisi terlebih dahulu!" });
  }

  if (data.tipe_waktu_berangkat === "fleksibel" && !data.deskripsi_berangkat) {
    ctx.addIssue({ code: "custom", path: ["deskripsi_berangkat"], message: "Harap Deskripsi Waktu Berangkat diisi terlebih dahulu!" });
  }

  // Validasi: Berdasarkan tipe yang dipilih, periksa field waktu kepulangan yang sesuai
  if (data.tipe_waktu_kepulangan === "jam_pasti" && !data.waktu_kepulangan) {
    ctx.addIssue({ code: "custom", path: ["waktu_kepulangan"], message: "Harap Waktu Kepulangan diisi terlebih dahulu!" });
  }

  if (data.tipe_waktu_kepulangan === "fleksibel" && !data.deskripsi_kepulangan) {
    ctx.addIssue({ code: "custom", path: ["deskripsi_kepulangan"], message: "Harap Deskripsi Waktu Kepulangan diisi terlebih dahulu!" });
  }
});

// Tipe data output setelah divalidasi dan ditransformasi Zod — untuk canonicalizer, API, dan handler submit
export type RegisterPesertaInput = z.infer<typeof registerPesertaSchema>;
// Tipe data mentah dari form (sebelum transformasi Zod) — untuk useForm generic
export type RegisterPesertaFormValues = z.input<typeof registerPesertaSchema>;
// Tipe data yang diterima handleSubmit setelah Zod menghasilkan output
export type RegisterPesertaOutput = z.output<typeof registerPesertaSchema>;

// Fungsi untuk menormalisasi data dari input user sebelum dimasukkan ke database
// Mencegah data ambigu, contoh: rincian rombongan yang diinput tapi opsi membawa rombongan = false
export function canonicalizeRegisterInput(input: RegisterPesertaInput): RegisterPesertaInput {
  return {
    ...input,
    // Jika tidak membawa rombongan, amir_safar dan driver disimpan null supaya headcount tidak ambigu
    amir_safar: input.membawa_rombongan ? input.amir_safar : null,
    // Driver hanya relevan untuk kendaraan pribadi (motor/mobil) saat membawa rombongan
    driver: input.membawa_rombongan && input.jenis_kendaraan !== "angkutan_umum" ? input.driver : null,
    // Jika tidak membawa rombongan, semua rincian rombongan dan asatidzah dipaksa 0
    rombongan_ikhwan_dewasa: input.membawa_rombongan ? input.rombongan_ikhwan_dewasa : 0,
    rombongan_ikhwan_anak: input.membawa_rombongan ? input.rombongan_ikhwan_anak : 0,
    rombongan_akhwat_dewasa: input.membawa_rombongan ? input.rombongan_akhwat_dewasa : 0,
    rombongan_akhwat_anak: input.membawa_rombongan ? input.rombongan_akhwat_anak : 0,
    jumlah_asatidzah: input.membawa_rombongan ? input.jumlah_asatidzah : 0,
    // Keterangan kosong disimpan null agar tidak ada string kosong di database
    keterangan: input.keterangan ? input.keterangan : null,
    // Jika user memilih jam pasti, field deskripsi harus dikosongkan agar UI/dashboard tidak menampilkan data ganda
    deskripsi_berangkat: input.tipe_waktu_berangkat === "jam_pasti" ? null : input.deskripsi_berangkat,
    waktu_berangkat: input.tipe_waktu_berangkat === "fleksibel" ? null : input.waktu_berangkat,
    deskripsi_kepulangan: input.tipe_waktu_kepulangan === "jam_pasti" ? null : input.deskripsi_kepulangan,
    waktu_kepulangan: input.tipe_waktu_kepulangan === "fleksibel" ? null : input.waktu_kepulangan,
  };
}

// Skema untuk memvalidasi pembaruan pengaturan dari dashboard admin
export const updateSettingsSchema = z.object({
  registration_open_at: z.string().datetime(),
  registration_close_at: z.string().datetime(),
  contact_person_wa: nomorWaSchema,
  event_start_at: z.string().datetime({ message: "Format waktu mulai event tidak valid" }),
  event_date_label: z.string().trim().min(1, "Label tanggal pelaksanaan wajib diisi").max(100, "Label tanggal maksimal 100 karakter"),
  event_location_label: z.string().trim().min(1, "Label lokasi singkat wajib diisi").max(100, "Label lokasi maksimal 100 karakter"),
  event_theme: z.string().trim().min(1, "Tema event wajib diisi").max(200, "Tema event maksimal 200 karakter"),
  event_speaker: z.string().trim().min(1, "Nama pemateri wajib diisi").max(150, "Nama pemateri maksimal 150 karakter"),
}).refine((data) => new Date(data.registration_close_at) > new Date(data.registration_open_at), {
  // Validasi untuk memastikan waktu tutup logic-nya selalu setelah waktu buka
  path: ["registration_close_at"],
  message: "Waktu tutup harus setelah waktu buka pendaftaran",
});

// Skema untuk memvalidasi urutan ulang gambar galeri About dari dashboard admin
export const reorderAboutImagesSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "Urutan gambar wajib diisi"),
});

export const konfirmasiPesertaSchema = z.object({
  nomor_wa: nomorWaSchema,
  action: z.enum(["confirm", "cancel", "update"]),
  menginap: z.boolean().optional(),
  membawa_rombongan: z.boolean().optional(),
  amir_safar: z.string().trim().max(100).nullable().optional(),
  driver: z.string().trim().max(100).nullable().optional(),
  rombongan_ikhwan_dewasa: z.coerce.number().int().min(0).max(100).optional(),
  rombongan_ikhwan_anak: z.coerce.number().int().min(0).max(100).optional(),
  rombongan_akhwat_dewasa: z.coerce.number().int().min(0).max(100).optional(),
  rombongan_akhwat_anak: z.coerce.number().int().min(0).max(100).optional(),
  is_asatidzah: z.boolean().optional(),
  jumlah_asatidzah: z.coerce.number().int().min(0).max(100).optional(),
  keterangan: z.string().trim().max(500).nullable().optional(),
  jenis_kendaraan: z.enum(["motor", "mobil", "angkutan_umum"]).optional(),
  tipe_waktu_berangkat: z.enum(["jam_pasti", "fleksibel"]).optional(),
  waktu_berangkat: z.string().nullable().optional(),
  deskripsi_berangkat: z.string().trim().nullable().optional(),
  tipe_waktu_kepulangan: z.enum(["jam_pasti", "fleksibel"]).optional(),
  waktu_kepulangan: z.string().nullable().optional(),
  deskripsi_kepulangan: z.string().trim().nullable().optional(),
});

export type KonfirmasiPesertaInput = z.infer<typeof konfirmasiPesertaSchema>;

// Skema validasi URL opsional (hanya izinkan http/https) untuk kanal siaran kajian
const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500, "URL maksimal 500 karakter")
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .refine(
    (val) => {
      if (val === null) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL harus diawali http:// atau https://" }
  );

// Skema untuk menambah/mengedit item Tata Tertib dan Catatan Panitia
export const createEventTextItemSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi").max(160, "Judul maksimal 160 karakter"),
  body: z.string().trim().max(600, "Deskripsi maksimal 600 karakter").default(""),
  is_active: z.boolean().default(true),
});

export const updateEventTextItemSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi").max(160, "Judul maksimal 160 karakter").optional(),
  body: z.string().trim().max(600, "Deskripsi maksimal 600 karakter").optional(),
  is_active: z.boolean().optional(),
});

export const reorderEventItemsSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "Urutan item wajib diisi"),
});

// Skema untuk memperbarui konfigurasi Info Siaran Kajian
export const updateEventBroadcastSchema = z.object({
  status: z.enum(["tersedia", "menyusul", "offline_only"]),
  title: z.string().trim().min(1, "Judul siaran wajib diisi").max(120, "Judul maksimal 120 karakter"),
  description: z.string().trim().max(500, "Deskripsi maksimal 500 karakter").default(""),
  live_label: z.string().trim().max(80, "Label siaran langsung maksimal 80 karakter").default(""),
  live_url: optionalHttpUrlSchema.optional().default(null),
  archive_label: z.string().trim().max(80, "Label rekaman maksimal 80 karakter").default(""),
  archive_url: optionalHttpUrlSchema.optional().default(null),
});

// Skema langganan Web Push yang dikirim browser admin saat mengaktifkan notifikasi
export const pushSubscriptionSchema = z.object({
  endpoint: z
    .string()
    .refine((value) => {
      try {
        return new URL(value).protocol === "https:";
      } catch {
        return false;
      }
    }, "Endpoint push tidak valid")
    .max(2000, "Endpoint push terlalu panjang"),
  keys: z.object({
    p256dh: z.string().trim().min(1, "Kunci p256dh wajib diisi").max(255),
    auth: z.string().trim().min(1, "Kunci auth wajib diisi").max(255),
  }),
});

export type PushSubscriptionInput = z.infer<typeof pushSubscriptionSchema>;
