import type { Peserta } from "@/types/peserta";

// Membangun URL WhatsApp dengan nomor dan pesan yang sudah diencode
export function buildWhatsAppUrl(nomorWa: string, message: string): string {
  const normalized = nomorWa.startsWith("08") ? `62${nomorWa.slice(1)}` : nomorWa;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

// Menyusun pesan follow-up WhatsApp untuk peserta berstatus pending
export function buildFollowUpMessage(
  peserta: Pick<Peserta, "nama" | "asal" | "nomor_wa">,
  konfirmasiUrl?: string,
): string {
  const linkLine = konfirmasiUrl
    ? `\n\nSilakan perbarui status keberangkatan Anda melalui tautan berikut:\n${konfirmasiUrl}\n(Gunakan nomor WA: ${peserta.nomor_wa})`
    : "";

  return (
    `Assalamu'alaikum warahmatullahi wabarakatuh, ${peserta.nama}.\n\n` +
    `Kami dari Panitia Dauroh Ilmiah Kalbar ingin menindaklanjuti pendaftaran Anda (Asal: ${peserta.asal}) yang saat ini masih berstatus *Menunggu Konfirmasi (Pending)*.\n\n` +
    `Mohon konfirmasinya apakah Anda jadi berangkat atau ada pembaruan data rombongan/kendaraan, agar dapat kami catat untuk keperluan logistik.` +
    linkLine +
    `\n\nJazakumullahu khairan.\n\nTertanda,\nPanitia Pendaftaran Dauroh Kalbar 2027`
  );
}
