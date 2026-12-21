"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";

const news = [
  {
    category: "KAMPÜS",
    title: "Akçakent'te gençler için yeni teknoloji atölyesi açıldı",
    summary: "Öğrenciler; yapay zekâ, tasarım ve yazılım eğitimlerine ücretsiz katılabilecek.",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
    time: "18 dk önce"
  },
  {
    category: "EĞİTİM",
    title: "Sınav döneminde verimli çalışma için 7 öneri",
    summary: "Kısa molalar ve doğru planlama ile çalışma rutininizi güçlendirin.",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=85",
    time: "1 saat önce"
  },
  {
    category: "KÜLTÜR SANAT",
    title: "Genç sanatçılar festivalde buluşuyor",
    summary: "Müzik, sinema ve sahne sanatları üç gün boyunca şehre renk katacak.",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=85",
    time: "2 saat önce"
  },
  {
    category: "SPOR",
    title: "Üniversiteler arası turnuva heyecanı başladı",
    summary: "Basketbol ve voleybol karşılaşmalarında ilk hafta tamamlandı.",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=85",
    time: "3 saat önce"
  }
];

const agenda = [
  "Burs başvurularında son hafta",
  "Kütüphane çalışma saatleri uzatıldı",
  "Yeni dönem kulüp kayıtları başladı",
  "Gönüllülük projesine yoğun ilgi"
];

export default function Home() {
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "https://api.akcakent.com/api/v1";

    try {
      const response = await fetch(`${apiUrl}/students`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: formData.get("first_name"),
          last_name: formData.get("last_name"),
          email: formData.get("email"),
          phone: formData.get("phone")
        })
      });
      const result = await response.json();

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : result.message;
        throw new Error(validationMessage || "Kayıt oluşturulamadı.");
      }

      form.reset();
      setSuccess(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Sunucuya ulaşılamadı.");
    } finally {
      setSubmitting(false);
    }
  }

  function closeModal() {
    setOpen(false);
    setSuccess(false);
    setError("");
  }

  return (
    <>
      <div className="ticker">
        <div className="container tickerInner">
          <strong>SON DAKİKA</strong>
          <span>Akçakent&apos;te öğrenciler için bahar etkinlikleri takvimi açıklandı.</span>
          <span className="weather">☀ 18° Akçakent</span>
        </div>
      </div>

      <header>
        <div className="container headerInner">
          <a className="logo" href="#" aria-label="Akçakent Haber ana sayfa">
            <span className="logoMark">A</span>
            <span><b>AKÇAKENT</b><small>HABER</small></span>
          </a>
          <nav aria-label="Ana menü">
            <a className="active" href="#manset">Gündem</a>
            <a href="#haberler">Eğitim</a>
            <a href="#haberler">Kampüs</a>
            <a href="#haberler">Kültür Sanat</a>
            <a href="#haberler">Spor</a>
          </nav>
          <button className="createButton" onClick={() => setOpen(true)}>
            <span>＋</span> Kullanıcı Oluştur
          </button>
        </div>
      </header>

      <main>
        <section className="container hero" id="manset">
          <div className="heroMain">
            <Image src={news[0].image} alt="Kampüste birlikte çalışan öğrenciler" fill priority sizes="(max-width: 900px) 100vw, 65vw" />
            <div className="shade" />
            <div className="heroCopy">
              <span className="tag">{news[0].category}</span>
              <h1>{news[0].title}</h1>
              <p>{news[0].summary}</p>
              <small>● {news[0].time} &nbsp; · &nbsp; 4 dk okuma</small>
            </div>
          </div>
          <aside className="agenda">
            <div className="sectionTitle"><span>GÜNDEM</span><i /></div>
            {agenda.map((item, index) => (
              <article key={item}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <div><h3>{item}</h3><small>{index + 1} saat önce</small></div>
              </article>
            ))}
          </aside>
        </section>

        <section className="container newsSection" id="haberler">
          <div className="sectionHeading">
            <div><span>ŞEHRİN NABZI</span><h2>Öne Çıkan Haberler</h2></div>
            <a href="#haberler">Tümünü gör →</a>
          </div>
          <div className="cards">
            {news.slice(1).map((item) => (
              <article className="card" key={item.title}>
                <div className="cardImage">
                  <Image src={item.image} alt={item.title} fill sizes="(max-width: 700px) 100vw, 33vw" />
                  <span>{item.category}</span>
                </div>
                <div className="cardBody">
                  <small>{item.time}</small>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <a href="#">Haberi oku <b>→</b></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="newsletter">
          <div className="container newsletterInner">
            <div><span>AKÇAKENT BÜLTENİ</span><h2>Gelişmelerden haberdar ol.</h2><p>Şehrin ve kampüsün öne çıkan haberleri haftada bir e-postanda.</p></div>
            <button onClick={() => setOpen(true)}>Topluluğa Katıl →</button>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footerInner"><div className="logo light"><span className="logoMark">A</span><span><b>AKÇAKENT</b><small>HABER</small></span></div><p>Gençliğin sesi, şehrin haberi.</p><small>© 2026 Akçakent Haber · Demo çalışma</small></div>
      </footer>

      {open && (
        <div className="modalBackdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && closeModal()}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="close" onClick={closeModal} aria-label="Pencereyi kapat">×</button>
            {!success ? (
              <>
                <span className="modalIcon">✦</span>
                <p className="eyebrow">AKÇAKENT ÖĞRENCİ TOPLULUĞU</p>
                <h2 id="modal-title">Kullanıcı oluştur</h2>
                <p className="modalLead">Bilgilerini gir, öğrenci topluluğumuza katıl.</p>
                <form onSubmit={submit}>
                  <div className="formRow"><label>Ad<input name="first_name" placeholder="Adınız" required /></label><label>Soyad<input name="last_name" placeholder="Soyadınız" required /></label></div>
                  <label>E-posta adresi<input name="email" type="email" placeholder="ornek@universite.edu.tr" required /></label>
                  <label>Telefon<input name="phone" type="tel" placeholder="05xx xxx xx xx" required /></label>
                  <label className="consent"><input type="checkbox" required /><span>Bilgilerimin kayıt amacıyla işlenmesini kabul ediyorum.</span></label>
                  {error && <p className="formError" role="alert">{error}</p>}
                  <button className="saveButton" type="submit" disabled={submitting}>{submitting ? "Kaydediliyor..." : "Kaydı Tamamla"} <span>→</span></button>
                </form>
                <small className="demoNote">Bilgileriniz güvenli API üzerinden kaydedilir.</small>
              </>
            ) : (
              <div className="success"><span>✓</span><p className="eyebrow">KAYIT TAMAMLANDI</p><h2>Aramıza hoş geldin!</h2><p>Bilgilerin başarıyla kaydedildi. Akçakent&apos;te olup bitenler artık sana daha yakın.</p><button onClick={closeModal}>Haberlere Dön</button></div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
