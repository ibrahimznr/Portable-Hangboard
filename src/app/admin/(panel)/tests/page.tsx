import { deleteTest, saveTest } from "@/app/admin/actions";
import { PageTitle } from "@/components/admin-ui";
import { ImageUploader } from "@/components/image-uploader";
import { all } from "@/lib/db";
import type { TestResult } from "@/lib/types";

export const metadata = { title: "Dayanıklılık testleri" };

function TestForm({ t }: { t?: TestResult }) {
  return (
    <form action={saveTest} className="card space-y-3 p-4">
      {t && <input type="hidden" name="id" value={t.id} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="title" required defaultValue={t?.title} placeholder="Test adı" className="input font-semibold sm:col-span-2" />
        <input name="metric" defaultValue={t?.metric} placeholder="Öne çıkan değer (ör. 300 lb / 10 min)" className="input" />
      </div>
      <textarea name="method" defaultValue={t?.method} rows={3} placeholder="Yöntem: düzenek, yük, süre" className="input" />
      <textarea name="result" defaultValue={t?.result} rows={3} placeholder="Sonuç: gözlemler" className="input" />
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="tested_on" defaultValue={t?.tested_on} placeholder="Test tarihi (ör. Jan 2027)" className="input" />
      </div>
      <ImageUploader name="image" initial={t?.image ? [t.image] : []} multiple={false} />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={!!t?.published} /> Yayında</label>
        <label className="flex items-center gap-2">Sıra <input name="sort" type="number" defaultValue={t?.sort ?? 99} className="input !w-20 !py-1" /></label>
        <button className="btn btn-primary ml-auto !py-1.5">{t ? "Kaydet" : "Ekle"}</button>
        {t && <button formAction={deleteTest} className="text-red-700 underline">Sil</button>}
      </div>
    </form>
  );
}

export default function TestsAdmin() {
  const tests = all<TestResult>("SELECT * FROM tests ORDER BY sort, id");
  return (
    <div className="max-w-3xl">
      <PageTitle>Dayanıklılık testleri</PageTitle>
      <p className="mb-4 text-sm text-ink/60">
        Örnek kayıtlar taslak olarak gelir. Yalnız gerçekten yaptığınız testlerin ölçülen değerlerini girip yayına alın —
        ABD&apos;de (FTC) performans iddialarının kanıtlanabilir olması gerekir.
      </p>
      <div className="space-y-3">{tests.map((t) => <TestForm key={t.id} t={t} />)}</div>
      <h2 className="mb-2 mt-8 font-semibold">Yeni test</h2>
      <TestForm />
    </div>
  );
}
