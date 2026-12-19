import EventInfoManager from "@/components/admin/EventInfoManager";

export default function InformasiAdminPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="font-serif text-2xl font-bold text-brand-navy">
          Informasi Penting
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola tata tertib peserta, info siaran kajian, dan catatan panitia yang tampil di halaman utama
        </p>
      </div>

      <EventInfoManager />
    </div>
  );
}
