import { deleteFaq, saveFaq } from "@/app/admin/actions";
import { PageTitle } from "@/components/admin-ui";
import { all } from "@/lib/db";
import type { Faq } from "@/lib/types";

export const metadata = { title: "SSS" };

function FaqForm({ f }: { f?: Faq }) {
  return (
    <form action={saveFaq} className="card space-y-3 p-4">
      {f && <input type="hidden" name="id" value={f.id} />}
      <input name="question" required defaultValue={f?.question} placeholder="Soru (İngilizce)" className="input font-semibold" />
      <textarea name="answer" required defaultValue={f?.answer} rows={3} placeholder="Cevap" className="input" />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={f ? !!f.published : true} /> Yayında</label>
        <label className="flex items-center gap-2">Sıra <input name="sort" type="number" defaultValue={f?.sort ?? 99} className="input !w-20 !py-1" /></label>
        <button className="btn btn-primary ml-auto !py-1.5">{f ? "Kaydet" : "Ekle"}</button>
        {f && <button formAction={deleteFaq} className="text-red-700 underline">Sil</button>}
      </div>
    </form>
  );
}

export default function FaqsPage() {
  const faqs = all<Faq>("SELECT * FROM faqs ORDER BY sort, id");
  return (
    <div className="max-w-3xl">
      <PageTitle>Sıkça sorulan sorular</PageTitle>
      <p className="mb-4 text-sm text-ink/60">[CONFIRM…] ile başlayan cevapları yayına almadan önce kendi bilgilerinizle değiştirin.</p>
      <div className="space-y-3">
        {faqs.map((f) => <FaqForm key={f.id} f={f} />)}
      </div>
      <h2 className="mb-2 mt-8 font-semibold">Yeni soru</h2>
      <FaqForm />
    </div>
  );
}
