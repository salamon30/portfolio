/**
 * Projeler — iş başvurularında kullanacağın asıl vitrin.
 *
 * YENİ PROJE EKLEMEK İÇİN:
 *   1) Aşağıdaki PROJECTS dizisinin başına yeni bir {} objesi ekle.
 *   2) Dilediğin kategoriyi seç:
 *        "uni"       → Üniversite projeleri / okul ödevleri
 *        "work"      → Staj / iş projeleri (Vodafone, KPMG vb.)
 *        "personal"  → Kişisel / hobi projeleri
 *        "research"  → Araştırma / tez / akademik
 *   3) titles, summaries, descriptions → her dilde yaz (EN/TR/DE).
 *   4) tech → stack chip'leri olarak çıkar.
 *   5) links → varsa GitHub / demo / paper URL'leri.
 *   6) cover → /public/projects/<slug>.jpg veya benzeri. İstersen boş bırak,
 *       kart otomatik gradient kapak üretir.
 *   7) featured: true → karta "Öne çıkan" vurgusu gelir. 4 proje featured tut.
 *
 * Kategori renkleri: uni=yeşil, work=mavi, personal=mor, research=amber.
 */

import type { Locale } from "./i18n";

export type ProjectCategory = "uni" | "work" | "personal" | "research";

export type Project = {
  slug: string;
  year: string;
  category: ProjectCategory;
  featured?: boolean;
  titles: Record<Locale, string>;
  summaries: Record<Locale, string>;        // 1-2 cümle kart özeti
  descriptions?: Record<Locale, string>;    // opsiyonel, daha uzun
  tech: string[];                            // ["Python", "SQL", ...]
  tags?: string[];                           // ["Data Viz", "NLP"] vb.
  links?: { github?: string; demo?: string; paper?: string; api?: string };
  cover?: string;                            // "/projects/<slug>.jpg"
  role?: Record<Locale, string>;             // "Lead dev", "Team of 3" gibi
  highlights?: { value: string; label: Record<Locale, string> }[]; // detay sayfasında sonuç kutuları
  media?: string;                            // detay sayfasında kapak yerine gösterilir (ör. demo GIF)
  videos?: { src: string; poster?: string; caption: Record<Locale, string>; narrow?: boolean }[]; // açıklamanın altında
};

export const CATEGORY_COLORS: Record<ProjectCategory, string> = {
  uni: "#10b981",       // emerald
  work: "#378ADD",      // accent blue
  personal: "#8b5cf6",  // violet
  research: "#f59e0b",  // amber
};

export const PROJECTS: Project[] = [
  /* ──────────── RESEARCH ──────────── */
  {
    slug: "ariel",
    year: "2026",
    category: "research",
    featured: true,
    titles: {
      en: "Project Ariel — Low-Altitude Aerial Detection",
      tr: "Proje Ariel — Alçak İrtifa Hava Tespiti",
      de: "Projekt Ariel — Niedrigflug-Objekterkennung",
    },
    summaries: {
      en: "Team of 4 at THD × THI × Fraunhofer IVI: a YOLOv8n model that finds people, bicycles and vehicles in drone video shot at 3–9 m, with 91.8% mAP@0.5 at 4.2 ms per image. My part was the data (video filtering, frame extraction, background sampling), and I contributed to the inference backend for more stable detections.",
      tr: "THD × THI × Fraunhofer IVI'de 4 kişilik ekip: 3–9 m yükseklikten çekilen drone videolarında insan, bisiklet ve araç bulan bir YOLOv8n modeli; %91,8 mAP@0.5, görüntü başına 4,2 ms. Benim payım veri tarafıydı (video filtreleme, kare çıkarma, arka plan örnekleme); ayrıca daha kararlı tespitler için inference backend'ine katkı verdim.",
      de: "4er-Team an THD × THI × Fraunhofer IVI: ein YOLOv8n-Modell, das Menschen, Fahrräder und Fahrzeuge in Drohnenvideos aus 3–9 m Höhe erkennt, mit 91,8 % mAP@0.5 bei 4,2 ms pro Bild. Mein Teil waren die Daten (Videofilterung, Frame-Extraktion, Hintergrund-Sampling); außerdem habe ich am Inferenz-Backend für stabilere Erkennungen mitgearbeitet.",
    },
    tech: ["Python", "YOLOv8n", "PyTorch", "OpenCV", "Roboflow", "X-AnyLabeling", "ONNX", "Google Colab"],
    tags: ["Research", "Computer Vision", "Edge AI"],
    role: {
      en: "Team of 4 · my part: data pipeline and inference backend",
      tr: "4 kişilik ekip · benim payım: veri hattı ve inference backend",
      de: "4er-Team · mein Teil: Datenpipeline und Inferenz-Backend",
    },
    links: {
      github: "https://github.com/BUAksakal/low-altitude-aerial-detection",
      paper: "/projects/ariel/report.pdf",
    },
    cover: "/projects/ariel/cover.jpg",
  },

  /* ──────────── WORK ──────────── */
  {
    slug: "vodafone-kpi-dashboard",
    year: "2025",
    category: "work",
    titles: {
      en: "Broadband KPI Analytics @ Vodafone",
      tr: "Vodafone'da Geniş Bant KPI Analitiği",
      de: "Breitband-KPI-Analytik bei Vodafone",
    },
    summaries: {
      en: "End-to-end KPI and performance analytics for Mobile and Fixed Broadband, used in senior-management decision-making.",
      tr: "Mobil ve Sabit Geniş Bant için uçtan uca KPI ve performans analitiği; üst yönetimin karar süreçlerinde kullanıldı.",
      de: "End-to-End-KPI- und Performance-Analytik für Mobil- und Festnetzbreitband, eingesetzt in Entscheidungsprozessen des Senior Managements.",
    },
    descriptions: {
      en: "Designed reusable SQL queries in DBeaver and built Tableau dashboards for the Finance organisation: Mobile and Fixed Broadband performance by technology and speed tier, 5G readiness (compatible device, SIM and opt-in), device-base shares, daily ARPU, and postpaid port-out and customer-lifecycle views. Worked with the Data and Analytics team to convert open-ended business questions into concrete metrics and reports referenced by senior leadership in their weekly business reviews.\n\nReliability was part of the job. Every morning I checked that the SAP BusinessObjects ETL loads had finished before the 08:30 cutoff, and looked for implausible values coming from upstream systems. One example: an SQL check found customers recorded as 150 years old. I traced the error to an upstream source field, followed it up every week with the owning team until it was fixed, and closed it only after the next loads were checked.\n\nNo company data is shown on this site.",
      tr: "DBeaver'da tekrar kullanılabilir SQL sorguları tasarladım ve Finans organizasyonu için Tableau panoları geliştirdim: teknolojiye ve hız paketine göre Mobil ve Sabit Geniş Bant performansı, 5G hazırlığı (uyumlu cihaz, SIM ve opt-in), cihaz dağılımı, günlük ARPU, faturalı hattan operatör değiştirme (port-out) ve müşteri yaşam döngüsü görünümleri. Data & Analytics ekibiyle birlikte açık uçlu iş sorularını somut metriklere ve raporlara dönüştürdüm; bu çıktılar üst yönetim tarafından haftalık iş değerlendirmelerinde kullanıldı.\n\nGüvenilirlik işin bir parçasıydı. Her sabah SAP BusinessObjects ETL yüklemelerinin 08:30'dan önce bitip bitmediğini kontrol ettim ve kaynak sistemlerden gelen mantıksız değerleri aradım. Bir örnek: bir SQL kontrolü 150 yaşında kayıtlı müşteriler buldu. Hatayı kaynak sistemdeki bir alana kadar izledim, düzelene kadar sorumlu ekiple her hafta takip ettim ve ancak sonraki yüklemeler kontrol edildikten sonra kapattım.\n\nBu sitede hiçbir şirket verisi gösterilmiyor.",
      de: "Wiederverwendbare SQL-Abfragen in DBeaver entworfen und Tableau-Dashboards für die Finanzorganisation entwickelt: Performance von Mobil- und Festnetzbreitband nach Technologie und Geschwindigkeitsstufe, 5G-Readiness (kompatibles Gerät, SIM und Opt-in), Geräteanteile, tägliche ARPU sowie Postpaid-Port-out- und Kundenlebenszyklus-Ansichten. Gemeinsam mit dem Data-and-Analytics-Team offene Geschäftsfragen in konkrete Metriken und Berichte überführt, die von der Führungsebene in den wöchentlichen Business Reviews verwendet wurden.\n\nZuverlässigkeit gehörte zur Aufgabe. Jeden Morgen habe ich geprüft, ob die SAP-BusinessObjects-ETL-Ladeläufe vor 08:30 Uhr abgeschlossen waren, und nach unplausiblen Werten aus vorgelagerten Systemen gesucht. Ein Beispiel: Eine SQL-Prüfung fand Kunden, die mit 150 Jahren erfasst waren. Ich habe den Fehler bis zu einem Feld im Quellsystem zurückverfolgt, ihn jede Woche mit dem verantwortlichen Team nachverfolgt, bis er behoben war, und ihn erst geschlossen, nachdem die nächsten Ladeläufe geprüft waren.\n\nAuf dieser Seite werden keine Unternehmensdaten gezeigt.",
    },
    tech: ["SQL", "DBeaver", "Tableau", "SAP BusinessObjects", "Data Modeling"],
    tags: ["Analytics", "Reporting"],
    role: {
      en: "Data Science Intern · Istanbul",
      tr: "Veri Bilimi Stajyeri · İstanbul",
      de: "Data Science Praktikant · Istanbul",
    },
    cover: "/projects/vodafone-kpi-dashboard.svg",
  },
  {
    slug: "kpmg-automation",
    year: "2024",
    category: "work",
    titles: {
      en: "Data & Automation Solutions @ KPMG",
      tr: "KPMG'de Veri & Otomasyon Çözümleri",
      de: "Daten- & Automatisierungslösungen bei KPMG",
    },
    summaries: {
      en: "Analytics and automation engagements supporting client operating-model and data-strategy transformations.",
      tr: "Müşterilerin operasyon modeli ve veri stratejisi dönüşümlerini destekleyen analitik ve otomasyon projeleri.",
      de: "Analytics- und Automatisierungsprojekte zur Unterstützung von Betriebsmodell- und Datenstrategie-Transformationen bei Kunden.",
    },
    descriptions: {
      en: "Worked in Agile/Scrum project teams on client engagements, with tasks planned and tracked in Jira and documented in Confluence.\n\nA typical task: a client's figures lived in many separate Excel files, kept by different people. I consolidated them into one Power BI dashboard that became the single source of truth, so reporting no longer depended on copying numbers between files by hand.\n\nNo client data is shown on this site.",
      tr: "Müşteri projelerinde Agile/Scrum ekiplerinde çalıştım; görevler Jira'da planlanıp takip edildi, Confluence'ta belgelendi.\n\nTipik bir görev: bir müşterinin rakamları, farklı kişilerin tuttuğu birçok ayrı Excel dosyasındaydı. Bunları tek bir Power BI panosunda birleştirdim; pano tek doğru kaynak (single source of truth) oldu ve raporlama artık dosyalar arasında elle rakam kopyalamaya bağlı kalmadı.\n\nBu sitede hiçbir müşteri verisi gösterilmiyor.",
      de: "In Agile/Scrum-Projektteams bei Kundenprojekten gearbeitet; Aufgaben wurden in Jira geplant und verfolgt und in Confluence dokumentiert.\n\nEine typische Aufgabe: Die Zahlen eines Kunden lagen in vielen einzelnen Excel-Dateien, gepflegt von verschiedenen Personen. Ich habe sie in einem Power-BI-Dashboard zusammengeführt, das zur Single Source of Truth wurde, sodass das Reporting nicht mehr davon abhing, Zahlen von Hand zwischen Dateien zu kopieren.\n\nAuf dieser Seite werden keine Kundendaten gezeigt.",
    },
    tech: ["SQL", "Python", "Power BI", "Jira", "Confluence", "Agile"],
    tags: ["Consulting", "Automation"],
    role: {
      en: "Data Analyst & Digital Trainee · Istanbul",
      tr: "Veri Analisti & Dijital Trainee · İstanbul",
      de: "Data Analyst & Digital Trainee · Istanbul",
    },
    cover: "/projects/kpmg-automation.svg",
  },

  /* ──────────── M.ENG. COURSEWORK ──────────── */
  {
    slug: "helmet-detection",
    year: "2026",
    category: "uni",
    titles: {
      en: "PPE Helmet Detection — Live Cloud Deploy",
      tr: "Baret Tespiti — Canlı Cloud Deploy",
      de: "Helmerkennung — Live-Cloud-Deploy",
    },
    summaries: {
      en: "YOLOv8s fine-tuned for construction-site PPE compliance: 94.9% mAP@50, 103 FPS. Packaged as a FastAPI REST API + Streamlit dashboard, containerised in Docker, and deployed on Render with GitHub Actions CI/CD.",
      tr: "İnşaat alanı KKD uyumu için ince ayarlı YOLOv8s: %94,9 mAP@50, 103 FPS. FastAPI REST API + Streamlit dashboard olarak paketlendi, Docker'da containerize edildi ve GitHub Actions CI/CD ile Render'da deploy edildi.",
      de: "Feinabgestimmtes YOLOv8s für Baustellen-PSA-Compliance: 94,9 % mAP@50, 103 FPS. Als FastAPI REST API + Streamlit-Dashboard verpackt, in Docker containerisiert und mit GitHub Actions CI/CD auf Render deployed.",
    },
    descriptions: {
      en: "Final case study for the Machine Learning and Deep Learning course at THD Deggendorf — extended beyond coursework requirements into a full production deployment.\n\nModel: YOLOv8s trained on a curated PPE dataset. Achieved 94.9% mAP@50 at 103 FPS on GPU. Dataset quality and augmentation (mosaic, lighting shifts, perspective transforms) proved more impactful than model scaling.\n\nDeployment stack: inference wrapped in a FastAPI REST API, paired with an interactive Streamlit dashboard for live video upload and annotation preview. Both services containerised with Docker and deployed on Render. GitHub Actions handles CI/CD — every push to main triggers a rebuild and redeploy automatically.\n\nKey learning: the gap between held-out test accuracy and live-camera performance closed significantly after adding 200 frames from the actual deployment environment to the training set.",
      tr: "THD Deggendorf'ta Makine Öğrenmesi ve Derin Öğrenme dersi için nihai vaka çalışması — ders gerekliliklerinin ötesine geçilerek tam production deployment'a uzatıldı.\n\nModel: Özenle hazırlanmış bir KKD veri setinde eğitilmiş YOLOv8s. GPU'da 103 FPS'de %94,9 mAP@50 elde edildi. Model ölçeklendirmesinden çok veri seti kalitesi ve augmentasyon (mozaik, aydınlatma kaymaları, perspektif dönüşümler) belirleyici oldu.\n\nDeploy stack'i: çıkarım, FastAPI REST API'ya sarıldı; canlı video yükleme ve anotasyon önizlemesi için interaktif bir Streamlit dashboard ile eşleştirildi. Her iki servis Docker ile containerize edilerek Render'da deploy edildi. GitHub Actions CI/CD'yi yönetiyor — main'e her push yeniden build ve deploy'u tetikliyor.\n\nTemel öğrenim: Gerçek deployment ortamından 200 kare eğitim setine eklendikten sonra test doğruluğu ile canlı kamera performansı arasındaki uçurum önemli ölçüde kapandı.",
      de: "Abschließende Fallstudie für den Kurs Machine Learning and Deep Learning an der THD Deggendorf — über die Kursanforderungen hinaus zu einem vollständigen Produktions-Deployment ausgebaut.\n\nModell: YOLOv8s auf einem kuratierten PSA-Datensatz trainiert. 94,9 % mAP@50 bei 103 FPS auf GPU erreicht. Datensatzqualität und Augmentierung (Mosaik, Beleuchtungsverschiebungen, Perspektivtransformationen) erwiesen sich als wirkungsvoller als Model-Skalierung.\n\nDeployment-Stack: Inferenz in einer FastAPI REST API gekapselt, kombiniert mit einem interaktiven Streamlit-Dashboard für Live-Video-Upload und Annotationsvorschau. Beide Services in Docker containerisiert und auf Render deployed. GitHub Actions verwaltet CI/CD — jeder Push auf main löst automatisch einen Rebuild und Redeploy aus.\n\nKernlernpunkt: Die Lücke zwischen Test-Accuracy und Live-Kamera-Performance schloss sich deutlich, nachdem 200 Frames aus der tatsächlichen Deployment-Umgebung in den Trainingssatz aufgenommen wurden.",
    },
    tech: ["Python", "YOLOv8s", "PyTorch", "OpenCV", "FastAPI", "Docker", "Render", "GitHub Actions", "Streamlit"],
    tags: ["CV", "MLOps", "Edge AI", "Deploy"],
    role: {
      en: "Solo · M.Eng. coursework extended to full production deploy",
      tr: "Bireysel · Y.L. ders projesi → production deploy",
      de: "Einzelarbeit · M.Eng.-Kursarbeit bis zum produktiven Deploy",
    },
    links: {
      github: "https://github.com/salamon30/helmet-detection",
      demo: "https://helmet-streamlit.onrender.com",
      api: "https://helmet-detection-6kf7.onrender.com/docs",
    },
    cover: "/projects/helmet-detection/still-1.jpg",
  },

  /* ──────────── PERSONAL / OPEN-SOURCE ──────────── */
  {
    slug: "predictive-maintenance",
    year: "2026",
    category: "personal",
    featured: true,
    titles: {
      en: "Turbofan Maintenance Copilot — Predictive Maintenance + LLM Agent",
      tr: "Turbofan Bakım Asistanı — Kestirimci Bakım + LLM Ajanı",
      de: "Turbofan-Wartungscopilot — Predictive Maintenance + LLM-Agent",
    },
    summaries: {
      en: "Predicts how many cycles a jet engine has left before failure from its sensors (NASA C-MAPSS), explains every prediction per sensor with SHAP, and lets a LangGraph agent turn it into a maintenance plan with manual citations and a ticket that a human approves.",
      tr: "Bir jet motorunun arızaya kaç döngüsü kaldığını sensörlerinden tahmin ediyor (NASA C-MAPSS), her tahmini SHAP ile sensör bazında açıklıyor; bir LangGraph ajanı da bunu kılavuz atıflarıyla bir bakım planına ve bir insanın onayladığı bir bakım biletine dönüştürüyor.",
      de: "Sagt aus den Sensordaten voraus, wie viele Zyklen ein Strahltriebwerk bis zum Ausfall noch hat (NASA C-MAPSS), erklärt jede Vorhersage pro Sensor mit SHAP, und ein LangGraph-Agent macht daraus einen Wartungsplan mit Handbuchzitaten und einem Ticket, das ein Mensch freigibt.",
    },
    descriptions: {
      en: "Two stages, each measured before the next.\n\nRemaining-life model: on NASA's C-MAPSS FD001 run-to-failure data, a mean baseline, linear regression and LightGBM were compared on the official test set. Most of the gain came from the features, not the model: each sensor's recent level and trend took LightGBM from 17.2 to 14.2 cycles RMSE (baseline 41.9, NASA score 349), in the range of published deep-learning results. Validation is split by engine: shuffling rows lets the model recognise an engine instead of learning wear, and looked 37 % better than reality (8.8 vs 14.2 on the test set), while grouped validation predicted the test score within 0.3 cycles. SHAP splits each prediction into a contribution per sensor; for engine 34, T50 has drifted 4.1 standard deviations above its healthy range and lowers the predicted life by 22.6 cycles. Every explanation says that SHAP explains the model, not the root cause.\n\nAgent: one LangGraph agent with four tools (engines at risk, engine status, manual search, maintenance ticket). Safety is structural, not a prompt instruction: the ticket tool calls interrupt() and nothing is written until a human approves; priority comes from the predicted life, not the LLM; a ticket citing a page the manual does not have is refused. The manual is the turbine chapter of the FAA Powerplant Handbook. Keyword search found the right page in the top 3 for 85 % of 20 test questions but only half of the paraphrased ones; hybrid search (TF-IDF + bge-small embeddings, reciprocal rank fusion) found all 20.\n\nEvaluation with the real LLM: 7 scenarios checked by code, not by another LLM (status fetched first, numbers match the tools, cited pages were retrieved, no causal claims, no claimed tickets that were not written). The first failures were bugs in my checks; a new check then showed the agent prescribing inspections for healthy engines, which was fixed in code by a policy-set recommended action. Final run: 48 of 49 checks pass, and the remaining miss is reported rather than tuned away.\n\nEngineering: 29 offline tests drive the whole graph with a scripted fake LLM; Docker Compose; GitHub Actions runs lint, tests and the retrieval check, builds the image and waits for its health check; a Streamlit demo shows the fleet, SHAP per sensor and the agent with approve/reject buttons.",
      tr: "İki aşama; her biri bir sonrakine geçmeden ölçüldü.\n\nKalan ömür modeli: NASA'nın C-MAPSS FD001 arızaya kadar çalışma verisinde ortalama tahmini, doğrusal regresyon ve LightGBM resmi test setinde karşılaştırıldı. Kazancın çoğu modelden değil özelliklerden geldi: her sensörün son dönemdeki seviyesi ve eğilimi LightGBM'in hatasını 17,2'den 14,2 döngüye indirdi (taban 41,9, NASA skoru 349); bu, yayınlanmış derin öğrenme sonuçlarıyla aynı aralıkta. Doğrulama motora göre bölündü: satırları karıştırmak modelin aşınmayı öğrenmek yerine motoru tanımasına izin veriyor ve sonucu gerçekte olduğundan %37 iyi gösterdi (test setinde 14,2'ye karşı 8,8); motora göre bölünmüş doğrulama ise test skorunu 0,3 döngü farkla tahmin etti. SHAP her tahmini sensör başına katkılara ayırıyor: motor 34'te T50 sağlıklı aralığının 4,1 standart sapma üstüne çıkmış ve tahmini ömrü 22,6 döngü düşürüyor. Her açıklama, SHAP'in arızanın nedenini değil modeli açıkladığını belirtiyor.\n\nAjan: dört araçlı tek bir LangGraph ajanı (riskli motorlar, motor durumu, kılavuz araması, bakım bileti). Güvenlik prompt talimatıyla değil yapıyla sağlanıyor: bilet aracı interrupt() çağırıyor ve bir insan onaylayana kadar hiçbir şey yazılmıyor; öncelik LLM'den değil tahmini ömürden geliyor; kılavuzda olmayan bir sayfaya atıf yapan bilet reddediliyor. Kılavuz, FAA Powerplant el kitabının türbin bölümü. Anahtar kelime araması 20 test sorusunun %85'inde doğru sayfayı ilk 3'te buldu, ama başka kelimelerle sorulanların sadece yarısında; hibrit arama (TF-IDF + bge-small embedding, reciprocal rank fusion) 20'sinin hepsini buldu.\n\nGerçek LLM ile değerlendirme: 7 senaryo başka bir LLM tarafından değil kodla kontrol edildi (önce durum alındı mı, sayılar araçlarla tutuyor mu, atıf yapılan sayfalar gerçekten getirildi mi, nedensellik iddiası var mı, yazılmamış bir bilet iddia ediliyor mu). İlk hatalar benim kontrollerimdeki hatalardı; ardından yeni bir kontrol, ajanın sağlıklı motorlara muayene önerdiğini gösterdi ve bu, kuralla belirlenen bir önerilen eylemle kodda düzeltildi. Son çalıştırma: 49 kontrolün 48'i geçiyor; kalan hata, teste uydurulmak yerine olduğu gibi raporlandı.\n\nMühendislik: 29 çevrimdışı test, senaryolu sahte bir LLM ile tüm grafı çalıştırıyor; Docker Compose; GitHub Actions lint, test ve arama kontrolünü çalıştırıyor, imajı derleyip sağlık kontrolünü bekliyor; bir Streamlit demosu filoyu, sensör bazında SHAP'i ve onay/ret düğmeli ajanı gösteriyor.",
      de: "Zwei Stufen, jede gemessen, bevor es weiterging.\n\nRestlebensdauer-Modell: Auf NASAs C-MAPSS-FD001-Daten (Triebwerke bis zum Ausfall) wurden eine Mittelwert-Baseline, lineare Regression und LightGBM auf dem offiziellen Testset verglichen. Der Großteil des Gewinns kam von den Features, nicht vom Modell: Niveau und Trend jedes Sensors über die letzten Zyklen senkten den RMSE von LightGBM von 17,2 auf 14,2 Zyklen (Baseline 41,9, NASA-Score 349), im Bereich veröffentlichter Deep-Learning-Ergebnisse. Die Validierung ist nach Triebwerk getrennt: Gemischte Zeilen lassen das Modell ein Triebwerk wiedererkennen, statt Verschleiß zu lernen, und sahen 37 % besser aus als die Realität (8,8 gegenüber 14,2 auf dem Testset); die gruppierte Validierung traf den Testwert auf 0,3 Zyklen genau. SHAP zerlegt jede Vorhersage in einen Beitrag pro Sensor: Bei Triebwerk 34 liegt T50 4,1 Standardabweichungen über seinem gesunden Bereich und senkt die vorhergesagte Lebensdauer um 22,6 Zyklen. Jede Erklärung weist darauf hin, dass SHAP das Modell erklärt, nicht die Ursache.\n\nAgent: ein LangGraph-Agent mit vier Tools (gefährdete Triebwerke, Triebwerksstatus, Handbuchsuche, Wartungsticket). Die Sicherheit steckt in der Struktur, nicht im Prompt: Das Ticket-Tool ruft interrupt() auf, und nichts wird geschrieben, bevor ein Mensch zustimmt; die Priorität kommt aus der vorhergesagten Lebensdauer, nicht vom LLM; ein Ticket mit einer Seite, die es im Handbuch nicht gibt, wird abgelehnt. Das Handbuch ist das Turbinenkapitel des FAA Powerplant Handbook. Die Stichwortsuche fand bei 85 % von 20 Testfragen die richtige Seite in den Top 3, bei umformulierten Fragen aber nur bei der Hälfte; die hybride Suche (TF-IDF + bge-small-Embeddings, Reciprocal Rank Fusion) fand alle 20.\n\nEvaluation mit dem echten LLM: 7 Szenarien, geprüft durch Code statt durch ein anderes LLM (Status zuerst abgefragt, Zahlen stimmen mit den Tools überein, zitierte Seiten wurden abgerufen, keine Kausalbehauptungen, keine behaupteten Tickets, die nicht geschrieben wurden). Die ersten Fehler lagen in meinen Prüfungen; eine neue Prüfung zeigte dann, dass der Agent gesunden Triebwerken Inspektionen verordnete. Das wurde im Code behoben, mit einer von der Wartungsregel festgelegten Empfehlung. Letzter Lauf: 48 von 49 Prüfungen bestanden; der verbleibende Fehler wird berichtet statt wegoptimiert.\n\nEngineering: 29 Offline-Tests steuern den ganzen Graphen mit einem geskripteten Fake-LLM; Docker Compose; GitHub Actions führt Lint, Tests und die Suchprüfung aus, baut das Image und wartet auf dessen Health Check; eine Streamlit-Demo zeigt die Flotte, SHAP pro Sensor und den Agenten mit Freigabe- und Ablehnen-Buttons.",
    },
    tech: ["Python", "LightGBM", "SHAP", "LangGraph", "fastembed", "NVIDIA NIM", "Streamlit", "Docker", "pytest", "GitHub Actions"],
    tags: ["Predictive Maintenance", "LLM Agent", "Explainable AI"],
    role: {
      en: "Solo · design, implementation and evaluation",
      tr: "Bireysel · tasarım, geliştirme ve değerlendirme",
      de: "Einzelarbeit · Design, Umsetzung und Evaluation",
    },
    links: { github: "https://github.com/salamon30/predictive-maintenance" },
    cover: "/projects/predictive-maintenance.png",
    highlights: [
      { value: "41.9 → 14.2", label: { en: "Test RMSE in cycles, baseline to LightGBM with sensor trends", tr: "Döngü cinsinden test hatası, tabandan sensör eğilimli LightGBM'e", de: "Test-RMSE in Zyklen, von der Baseline zu LightGBM mit Sensortrends" } },
      { value: "37 %", label: { en: "How much better shuffled validation looked than reality", tr: "Karıştırılmış doğrulamanın gerçekten ne kadar iyi göründüğü", de: "So viel besser sah gemischte Validierung aus als die Realität" } },
      { value: "85 → 100 %", label: { en: "Right manual page in the top 3, keyword to hybrid search", tr: "Doğru kılavuz sayfası ilk 3'te, anahtar kelimeden hibrit aramaya", de: "Richtige Handbuchseite in den Top 3, Stichwort- zu hybrider Suche" } },
      { value: "48 / 49", label: { en: "Code checks passed by the agent with the real LLM", tr: "Ajanın gerçek LLM ile geçtiği kod kontrolü", de: "Code-Prüfungen, die der Agent mit dem echten LLM besteht" } },
    ],
  },
  {
    slug: "flight-deal-alert",
    year: "2026",
    category: "personal",
    titles: {
      en: "Flight Deal Alert — Error Fares on Telegram",
      tr: "Uçuş Fırsatı Alarmı — Telegram'a Fiyat Hataları",
      de: "Flugdeal-Alarm — Error Fares per Telegram",
    },
    summaries: {
      en: "A bot that checks about 20,000 flight routes and two deal sites several times a day and sends a Telegram message only when a fare is really cheap: far below that route's own usual price and cheap for its region. Runs on GitHub Actions, no server.",
      tr: "Günde birkaç kez yaklaşık 20.000 uçuş rotasını ve iki fırsat sitesini kontrol eden, sadece bir bilet gerçekten ucuzsa Telegram'a mesaj atan bir bot: fiyat o rotanın kendi normalinin çok altında ve bölgesi için de ucuz olmalı. Sunucu olmadan GitHub Actions'ta çalışıyor.",
      de: "Ein Bot, der mehrmals am Tag rund 20.000 Flugrouten und zwei Deal-Seiten prüft und nur dann eine Telegram-Nachricht schickt, wenn ein Flug wirklich günstig ist: weit unter dem üblichen Preis der Route und günstig für ihre Region. Läuft ohne Server auf GitHub Actions.",
    },
    descriptions: {
      en: "Built to answer one question: when a flight such as Istanbul–Seoul suddenly costs a fraction of its usual price, how do you hear about it in time?\n\nSources: the open options were checked first. Skyscanner's API is limited to approved large partners, Google Flights has no public API, Kiwi.com takes partners by invitation only and Amadeus closed its free tier in 2026. Travelpayouts (Aviasales) is open, and one request per airport returns prices to every destination. The bot uses it in two directions: round trips from 15 airports near Regensburg and in Turkey to everywhere, and one-way flights from everywhere to 9 home airports, 6 months ahead. That is about 130 requests and 20,000 routes per run. The RSS feeds of two deal sites, where people post error fares by hand, are read as well.\n\nDeciding what is cheap: each route keeps its recent prices, and a fare alerts when it is at least 40 % below the route's median and also cheap in absolute terms for its region, or so cheap for the region that it is a likely error fare. The median, not the mean, so one odd cached price does not move the baseline. Domestic routes are skipped, and each city gets one message with the other cheap airports and months listed in it. Long-haul fares and drops of 60 % or more are sent at once; other short-haul fares wait for one silent message in the evening. Each fare links to a live Google Flights search.\n\nTuned on live data: a first dry run flagged 60 fares, mostly ordinary short-haul prices and the same city repeated across months. A cap per region and grouping by city cut that to 3. After more airports were added, Gulf and Central Asian routes still looked cheap next to India and Africa, so they moved to the short-haul caps: first-run messages went from 9 to 4. Parsing the deal sites had its own bugs: \"from Poland to Mexico\" was read as a European deal until the destination was taken from the end of the title.\n\nEngineering: Python standard library only, 67 tests, a GitHub Actions cron job scheduled three times an hour (GitHub skips most scheduled runs, so it runs several times a day). What was already sent is committed to the repository; the price history changes every run, so it lives in the Actions cache. Exchange rates come from the European Central Bank.",
      tr: "Tek bir soruya cevap için yapıldı: İstanbul–Seul gibi bir uçuş bir anda normal fiyatının çok altına düştüğünde bunu zamanında nasıl duyarsın?\n\nKaynaklar: önce açık seçenekler kontrol edildi. Skyscanner'ın API'si sadece onaylı büyük ortaklara açık, Google Flights'ın herkese açık bir API'si yok, Kiwi.com ortakları sadece davetle alıyor, Amadeus da ücretsiz bölümünü 2026'da kapattı. Travelpayouts (Aviasales) açık ve havalimanı başına tek bir istek her yere giden fiyatları getiriyor. Bot bunu iki yönde kullanıyor: Regensburg'a yakın ve Türkiye'deki 15 havalimanından her yere gidiş-dönüş ve her yerden 9 havalimanına tek yön dönüş, 6 ay ileriye kadar. Her çalıştırmada yaklaşık 130 istek ve 20.000 rota. Ayrıca insanların fiyat hatalarını elle paylaştığı iki fırsat sitesinin RSS akışları da okunuyor.\n\nNeyin ucuz olduğuna karar vermek: her rota son fiyatlarını saklıyor. Bir bilet, rotanın medyan fiyatının en az %40 altındaysa ve bölgesi için mutlak olarak da ucuzsa ya da bölgesi için fiyat hatası sayılacak kadar ucuzsa alarm veriyor. Ortalama değil medyan, çünkü önbellekteki tek bir garip fiyat normali kaydırmasın. Yurt içi rotalar atlanıyor ve her şehir için tek mesaj gidiyor; diğer ucuz havalimanları ve aylar mesajın içinde listeleniyor. Uzun mesafeli biletler ve %60 ya da daha fazla düşüşler hemen gönderiliyor; diğer kısa mesafeli biletler akşam tek bir sessiz mesajda toplanıyor. Her bilet canlı bir Google Flights aramasına bağlanıyor.\n\nGerçek veriyle ayarlandı: ilk deneme çalıştırması 60 bilet işaretledi; çoğu sıradan kısa mesafe fiyatlarıydı ve aynı şehir farklı aylarda tekrar ediyordu. Bölge başına bir üst sınır ve şehre göre gruplama bunu 3'e indirdi. Havalimanları artırılınca Körfez ve Orta Asya rotaları Hindistan ve Afrika'nın yanında hâlâ ucuz görünüyordu; kısa mesafe sınırlarına taşındılar ve ilk çalıştırmadaki mesajlar 9'dan 4'e indi. Fırsat sitelerini okumanın da kendi hataları vardı: başlıktaki varış noktası sondan okunana kadar \"Polonya'dan Meksika'ya\" Avrupa fırsatı sayılıyordu.\n\nMühendislik: sadece Python standart kütüphanesi, 67 test, saatte üç kez zamanlanmış bir GitHub Actions görevi (GitHub çoğu zamanlanmış çalıştırmayı atlıyor, bu yüzden günde birkaç kez çalışıyor). Gönderilenler depoya kaydediliyor; fiyat geçmişi her çalıştırmada değiştiği için Actions önbelleğinde tutuluyor. Döviz kurları Avrupa Merkez Bankası'ndan geliyor.",
      de: "Gebaut für eine Frage: Wenn ein Flug wie Istanbul–Seoul plötzlich nur einen Bruchteil des üblichen Preises kostet, wie erfährt man rechtzeitig davon?\n\nQuellen: Zuerst wurden die offenen Optionen geprüft. Die API von Skyscanner ist nur für zugelassene große Partner offen, Google Flights hat keine öffentliche API, Kiwi.com nimmt Partner nur auf Einladung auf, und Amadeus hat sein kostenloses Angebot 2026 eingestellt. Travelpayouts (Aviasales) ist offen, und eine Anfrage pro Flughafen liefert Preise zu allen Zielen. Der Bot nutzt das in zwei Richtungen: Hin- und Rückflüge von 15 Flughäfen in der Nähe von Regensburg und in der Türkei zu allen Zielen sowie Einzelflüge von überall zu 9 Heimatflughäfen, jeweils 6 Monate im Voraus. Das sind pro Lauf etwa 130 Anfragen und 20.000 Routen. Dazu kommen die RSS-Feeds von zwei Deal-Seiten, auf denen Menschen Error Fares von Hand veröffentlichen.\n\nWas ist günstig? Jede Route speichert ihre letzten Preise. Ein Flug löst einen Alarm aus, wenn er mindestens 40 % unter dem Median der Route liegt und auch absolut für seine Region günstig ist, oder wenn er für die Region so günstig ist, dass es wahrscheinlich ein Preisfehler ist. Der Median statt des Mittelwerts, damit ein einzelner seltsamer Preis im Cache die Basis nicht verschiebt. Inlandsrouten werden übersprungen, und jede Stadt bekommt eine Nachricht, in der die anderen günstigen Flughäfen und Monate aufgelistet sind. Langstrecken und Preisstürze ab 60 % werden sofort gesendet; andere Kurzstreckenpreise kommen abends in einer stummen Nachricht. Jeder Preis verlinkt auf eine aktuelle Google-Flights-Suche.\n\nMit echten Daten abgestimmt: Ein erster Testlauf markierte 60 Flüge, meist normale Kurzstreckenpreise und dieselbe Stadt in mehreren Monaten. Eine Obergrenze pro Region und die Gruppierung nach Stadt brachten das auf 3. Nachdem mehr Flughäfen dazukamen, wirkten Routen in den Golf und nach Zentralasien neben Indien und Afrika immer noch günstig; sie bekamen die Kurzstrecken-Obergrenzen, und die Nachrichten im ersten Lauf sanken von 9 auf 4. Auch das Lesen der Deal-Seiten hatte Fehler: \"from Poland to Mexico\" galt als Europa-Deal, bis das Ziel vom Ende des Titels gelesen wurde.\n\nEngineering: nur die Python-Standardbibliothek, 67 Tests, ein GitHub-Actions-Cronjob, dreimal pro Stunde geplant (GitHub lässt die meisten geplanten Läufe aus, er läuft also mehrmals am Tag). Bereits Gesendetes wird im Repository gespeichert; der Preisverlauf ändert sich bei jedem Lauf und liegt deshalb im Actions-Cache. Die Wechselkurse kommen von der Europäischen Zentralbank.",
    },
    tech: ["Python", "GitHub Actions", "Telegram Bot API", "Travelpayouts API", "RSS", "pytest"],
    tags: ["Automation", "Anomaly Detection", "Bot"],
    role: {
      en: "Solo · personal tool, in daily use",
      tr: "Bireysel · kişisel araç, her gün kullanımda",
      de: "Einzelarbeit · persönliches Tool, im täglichen Einsatz",
    },
    links: { github: "https://github.com/salamon30/flight-deal-alert" },
    cover: "/projects/flight-deal-alert.svg",
    highlights: [
      { value: "~20,000", label: { en: "Routes priced per check", tr: "Her kontrolde fiyatına bakılan rota", de: "Routen pro Prüfung" } },
      { value: "60 → 3", label: { en: "Fares flagged in the first dry run, before and after tuning", tr: "İlk deneme çalıştırmasında işaretlenen bilet, ayardan önce ve sonra", de: "Markierte Flüge im ersten Testlauf, vor und nach dem Abstimmen" } },
      { value: "0", label: { en: "Dependencies: Python standard library only", tr: "Bağımlılık: sadece Python standart kütüphanesi", de: "Abhängigkeiten: nur Python-Standardbibliothek" } },
      { value: "67", label: { en: "Tests in CI", tr: "CI'da test", de: "Tests in CI" } },
    ],
  },
  {
    slug: "car-assistant-eval",
    year: "2026",
    category: "personal",
    featured: true,
    titles: {
      en: "In-Car Voice Assistant — Multi-Fidelity Evaluation",
      tr: "Araç İçi Sesli Asistan — Çok Seviyeli Değerlendirme",
      de: "Sprachassistent im Auto — Multi-Fidelity-Evaluation",
    },
    summaries: {
      en: "An LLM car assistant tested at three levels of realism: clean text, simulated speech-recognition errors, and synthesised speech with added noise transcribed by Whisper. 270 recorded runs show that text tests catch 1 of 20 real bugs, and a budget simulation shows when cheap screening is worth it.",
      tr: "Bir LLM araç asistanı üç gerçekçilik seviyesinde test edildi: temiz metin, taklit edilmiş ses tanıma hataları ve üzerine gürültü eklenmiş sentetik konuşmanın Whisper ile yazıya çevrilmesi. Kaydedilen 270 çalıştırma, metin testlerinin 20 gerçek hatadan sadece 1'ini yakaladığını; bütçe simülasyonu da ucuz ön elemenin ne zaman işe yaradığını gösteriyor.",
      de: "Ein LLM-Autoassistent, getestet auf drei Realismusstufen: sauberer Text, simulierte Spracherkennungsfehler und synthetische Sprache mit zugemischtem Rauschen, transkribiert von Whisper. 270 aufgezeichnete Läufe zeigen, dass Texttests nur 1 von 20 echten Fehlern finden, und eine Budget-Simulation zeigt, wann günstiges Vorfiltern sich lohnt.",
    },
    descriptions: {
      en: "A prototype of the question behind automotive voice-assistant testing: how much realism does a test need, and how should a limited test budget be spent?\n\nSystem: an LLM on NVIDIA NIM controls a mock car through three tools (temperature, navigation, volume) in a tool-calling loop. 30 test commands each define the car state expected afterwards: normal values, boundaries, refusals, off-topic questions and two requests in one sentence.\n\nThree levels: level 0 sends the clean text. Level 1 applies rule-based speech-recognition errors (\"to\" → \"two\", digits as words). Level 2 synthesises the command as speech, mixes in cabin noise with ffmpeg and lets faster-whisper transcribe it. Every test ran 3 times per level; all 270 outcomes are stored. Pass rates fall from 97 % to 81 % to 47 %.\n\nFindings: the levels find different bugs. Level 1 raised false alarms that the audio level did not reproduce, and missed errors that only the audio level caused: Regensburg heard as \"Raven's place\", Augsburg as \"Oxford\", and \"28 degrees\" heard as \"78\", which the model silently converted from Fahrenheit to 25.6 °C. A budget simulation over the recorded runs compares four strategies: text-only testing finds one bug whatever it spends; when audio tests cost 20× more, screening with simulated errors first finds 2.2× more bugs on a small budget than testing everything with audio.\n\nFix and engineering: three failures shared one root cause, the model choosing a value instead of calling the tool. One system-prompt rule took level 0 from 86/90 to 90/90 and turned the silent Fahrenheit conversion into a visible refusal. 21 offline tests, including the tool loop with a scripted fake LLM, run in GitHub Actions.",
      tr: "Araç içi sesli asistan testinin arkasındaki sorunun bir prototipi: bir test ne kadar gerçekçi olmalı ve sınırlı bir test bütçesi nasıl harcanmalı?\n\nSistem: NVIDIA NIM üzerindeki bir LLM, tool-calling döngüsüyle üç araç (sıcaklık, navigasyon, ses) üzerinden sahte bir arabayı kontrol ediyor. 30 test komutunun her biri, sonrasında beklenen araba durumunu tanımlıyor: normal değerler, sınırlar, reddedilmesi gerekenler, konu dışı sorular ve tek cümlede iki istek.\n\nÜç seviye: Level 0 temiz metni gönderiyor. Level 1 kurala dayalı ses tanıma hataları ekliyor (\"to\" → \"two\", rakamlar yazıyla). Level 2 komutu sese çeviriyor, ffmpeg ile araç içi gürültü ekliyor ve faster-whisper ile yazıya döktürüyor. Her test her seviyede 3 kez çalıştı, 270 sonucun hepsi kaydedildi. Başarı oranı %97'den %81'e ve %47'ye düşüyor.\n\nBulgular: seviyeler farklı hatalar buluyor. Level 1, ses seviyesinde tekrarlanmayan sahte alarmlar verdi ve sadece ses seviyesinin yol açtığı hataları kaçırdı: Regensburg \"Raven's place\", Augsburg \"Oxford\" diye duyuldu; \"28 derece\" \"78\" olarak duyulunca model bunu sessizce Fahrenhayttan çevirip 25,6 °C yaptı. Kayıtlı sonuçlar üzerinde bir bütçe simülasyonu dört stratejiyi karşılaştırıyor: sadece metinle test etmek ne kadar harcanırsa harcansın tek bir hata buluyor; ses testleri 20 kat pahalıyken önce taklit hatalarla ön eleme yapmak, küçük bir bütçede her şeyi sesle test etmekten 2,2 kat fazla hata buluyor.\n\nDüzeltme ve mühendislik: üç hatanın kök nedeni aynıydı: model aracı çağırmak yerine değeri kendisi seçiyordu. Sistem talimatına eklenen tek bir kural Level 0'ı 86/90'dan 90/90'a çıkardı ve sessiz Fahrenhayt dönüşümünü görünür bir redde çevirdi. Senaryolu sahte bir LLM ile araç döngüsü dahil 21 çevrimdışı test GitHub Actions'ta koşuyor.",
      de: "Ein Prototyp der Frage hinter dem Testen von Sprachassistenten im Auto: Wie realistisch muss ein Test sein, und wie sollte ein begrenztes Testbudget eingesetzt werden?\n\nSystem: Ein LLM auf NVIDIA NIM steuert in einer Tool-Calling-Schleife ein simuliertes Auto über drei Tools (Temperatur, Navigation, Lautstärke). 30 Testbefehle legen jeweils den erwarteten Fahrzeugzustand fest: normale Werte, Grenzwerte, Ablehnungen, themenfremde Fragen und zwei Wünsche in einem Satz.\n\nDrei Stufen: Stufe 0 sendet den sauberen Text. Stufe 1 fügt regelbasierte Spracherkennungsfehler ein (\"to\" → \"two\", Zahlen als Wörter). Stufe 2 synthetisiert den Befehl als Sprache, mischt mit ffmpeg Innenraumgeräusch hinzu und lässt faster-whisper transkribieren. Jeder Test lief 3-mal pro Stufe; alle 270 Ergebnisse sind gespeichert. Die Erfolgsquote sinkt von 97 % über 81 % auf 47 %.\n\nErgebnisse: Die Stufen finden unterschiedliche Fehler. Stufe 1 meldete Fehlalarme, die die Audio-Stufe nicht reproduzierte, und übersah Fehler, die nur die Audio-Stufe verursachte: Regensburg wurde als \"Raven's place\" gehört, Augsburg als \"Oxford\", und \"28 degrees\" als \"78\", was das Modell stillschweigend von Fahrenheit in 25,6 °C umrechnete. Eine Budget-Simulation über die aufgezeichneten Läufe vergleicht vier Strategien: Reines Texttesten findet einen Fehler, egal wie viel es ausgibt; kosten Audiotests 20-mal mehr, findet Vorfiltern mit simulierten Fehlern bei kleinem Budget 2,2-mal mehr Fehler als alles mit Audio zu testen.\n\nFix und Engineering: Drei Fehler hatten eine gemeinsame Ursache: Das Modell wählte selbst einen Wert, statt das Tool aufzurufen. Eine Regel im System-Prompt hob Stufe 0 von 86/90 auf 90/90 und machte aus der stillen Fahrenheit-Umrechnung eine sichtbare Ablehnung. 21 Offline-Tests, darunter die Tool-Schleife mit einem geskripteten Fake-LLM, laufen in GitHub Actions.",
    },
    tech: ["Python", "LLM tool calling", "NVIDIA NIM", "faster-whisper", "ffmpeg", "pytest", "GitHub Actions"],
    tags: ["LLM Evaluation", "Speech", "Automotive"],
    role: {
      en: "Solo · design, implementation and evaluation",
      tr: "Bireysel · tasarım, geliştirme ve değerlendirme",
      de: "Einzelarbeit · Design, Umsetzung und Evaluation",
    },
    links: { github: "https://github.com/salamon30/car-assistant-eval" },
    cover: "/projects/car-assistant-eval.svg",
    media: "/projects/car-assistant-eval/strategies.svg",
    highlights: [
      { value: "1 of 20", label: { en: "Real bugs that clean-text tests alone can find", tr: "Sadece metin testlerinin bulabildiği gerçek hata", de: "Echte Fehler, die reine Texttests finden" } },
      { value: "2.2×", label: { en: "More bugs from screening when audio tests are expensive", tr: "Ses testleri pahalıyken ön elemeyle bulunan fazla hata", de: "Mehr Fehler durch Vorfiltern bei teuren Audiotests" } },
      { value: "86 → 90", label: { en: "Level 0 passes out of 90, after a one-rule prompt fix", tr: "Tek kurallık talimat düzeltmesiyle 90 üzerinden Level 0", de: "Stufe 0 von 90, nach einer Prompt-Regel" } },
      { value: "270", label: { en: "Recorded runs across 3 test levels", tr: "3 test seviyesinde kaydedilen çalıştırma", de: "Aufgezeichnete Läufe auf 3 Teststufen" } },
    ],
  },
  {
    slug: "medical-ai-paper-qa",
    year: "2026",
    category: "personal",
    featured: true,
    titles: {
      en: "Medical AI Paper QA — Evaluated RAG Pipeline",
      tr: "Medical AI Paper QA — Değerlendirilmiş RAG Sistemi",
      de: "Medical AI Paper QA — Evaluierte RAG-Pipeline",
    },
    summaries: {
      en: "Question answering over 10 medical-AI papers that cites the exact passage and page for every claim, or says \"I don't know\". A measured reranker doubled right-page retrieval from 0.45 to 0.90, and a held-out test set showed where the system still fails.",
      tr: "10 tıbbi yapay zeka makalesi üzerinde soru-cevap: her iddia için kaynak pasajı ve sayfayı gösteriyor, cevap yoksa \"bilmiyorum\" diyor. Ölçülerek eklenen bir reranker doğru sayfayı bulma oranını 0,45'ten 0,90'a çıkardı, görülmemiş sorulardan oluşan bir test seti de sistemin hâlâ nerede zorlandığını gösterdi.",
      de: "Question Answering über 10 Paper zu medizinischer KI, das für jede Aussage die genaue Textstelle und Seite zitiert oder \"Ich weiß es nicht\" sagt. Ein gemessener Reranker verdoppelte die Trefferquote der richtigen Seite von 0,45 auf 0,90, und ein Held-out-Testset zeigte, wo das System noch scheitert.",
    },
    descriptions: {
      en: "An end-to-end RAG system built in stages, each measured before moving on.\n\nPipeline: PDFs are parsed page by page and split into ~500-token chunks, embedded locally with bge-small and stored in ChromaDB with source and page metadata. A question that compares several papers is first split into one search per paper. Each search retrieves the top 50 chunks by vector similarity; a cross-encoder reranker then reads the question together with each candidate and keeps the 5 that actually answer it. An LLM (NVIDIA NIM) answers only from those passages, cites every claim as [n], corrects false premises, and says \"I don't know\" when the evidence is missing.\n\nEvaluation: three 20-question test sets measure retrieval (hit@k, right page in top 5, MRR@10) and answer quality with an LLM judge; refusals are scored by rule, not by the judge. Adding the reranker, the only change between two runs, raised right-page retrieval from 0.45 to 0.90 and correctness from 3.95 to 5.0 / 5. A harder set with unanswerable, false-premise and multi-paper questions led to the query decomposition step (multi-paper correctness 3.7 → 5.0). A held-out set, written after all tuning and run once, scored 4.5 overall but only 2.3 on multi-paper questions: the earlier perfect score was partly overfitted, and the report names the three causes. Finally, a model from a different vendor re-scored all 60 saved answers: it gave 4.6 / 4.4 / 4.4 where the generator's own model had given 5.0 / 4.8 / 4.5, and caught two wrong multi-paper answers that had been rated 5 / 5, so that 5.0 was too generous. A last round targeted multi-paper questions (more passages per paper, the text after each hit, a rule for figures): on 10 new questions it had never been tuned on, the independent score rose only from 3.4 to 3.6, and the remaining errors are pages the search does not find.\n\nEngineering: 98 offline unit tests with fake models run in GitHub Actions on every push. The app ships as a Docker image and as a public live demo on Streamlit Community Cloud that redeploys on every push, with per-day and per-visitor question limits so visitors cannot use up the API key. The evaluation exposed bugs that were then fixed: an embedding model that silently truncated half of every chunk, chunk text the tokenizer had lowercased, and an LLM judge that rated refusals as correct. A Streamlit UI shows each answer with its cited sources and each source's rank before and after reranking.",
      tr: "Aşama aşama kurulmuş, her aşaması bir sonrakine geçmeden ölçülmüş uçtan uca bir RAG sistemi.\n\nAkış: PDF'ler sayfa sayfa okunup ~500 tokenlık parçalara bölünüyor, bge-small ile yerelde vektöre çevriliyor ve kaynak ve sayfa bilgisiyle ChromaDB'ye kaydediliyor. Birden fazla makaleyi karşılaştıran bir soru önce makale başına bir aramaya bölünüyor. Her arama vektör benzerliğiyle en iyi 50 parçayı getiriyor. Ardından bir cross-encoder reranker soruyu her adayla birlikte okuyup soruyu gerçekten cevaplayan 5 parçayı seçiyor. Bir LLM (NVIDIA NIM) sadece bu pasajlardan cevap veriyor, her iddiayı [n] ile kaynaklıyor, yanlış öncülleri düzeltiyor ve kanıt yoksa \"bilmiyorum\" diyor.\n\nDeğerlendirme: 20'şer soruluk üç test seti retrieval'ı (hit@k, doğru sayfanın ilk 5'te olması, MRR@10) ve cevap kalitesini bir LLM hakemle ölçüyor. Ret cevapları hakem tarafından değil, kuralla puanlanıyor. İki çalıştırma arasındaki tek değişiklik olan reranker, doğru sayfayı bulma oranını 0,45'ten 0,90'a, doğruluk puanını 3,95'ten 5,0 / 5'e çıkardı. Cevapsız, yanlış öncüllü ve çok makaleli sorulardan oluşan zor set, soru bölme adımını getirdi (çok makaleli sorularda doğruluk 3,7 → 5,0). Tüm ayarlardan sonra yazılıp tek seferde çalıştırılan görülmemiş set genelde 4,5 aldı ama çok makaleli sorularda sadece 2,3: önceki tam puan kısmen ezberdi ve rapor üç sebebini açıkça yazıyor. Son olarak farklı bir üreticinin modeli kayıtlı 60 cevabın hepsini yeniden puanladı: sistemin kendi modelinin 5,0 / 4,8 / 4,5 verdiği yerde 4,6 / 4,4 / 4,4 verdi ve 5 / 5 almış iki yanlış çok makaleli cevabı yakaladı; yani o 5,0 fazla cömertti. Son tur çok makaleli sorulara odaklandı (makale başına daha çok pasaj, her pasajın devamındaki metin, sayılar için bir kural): hiç ayar yapılmamış 10 yeni soruda bağımsız puan yalnızca 3,4'ten 3,6'ya çıktı ve kalan hatalar aramanın bulamadığı sayfalardan kaynaklanıyor.\n\nMühendislik: sahte modellerle çalışan 98 çevrimdışı birim testi her push'ta GitHub Actions'ta koşuyor. Uygulama bir Docker imajı olarak ve Streamlit Community Cloud üzerinde her push'ta kendini güncelleyen herkese açık bir canlı demo olarak yayında; ziyaretçilerin API anahtarını tüketmemesi için günlük ve ziyaretçi başına soru sınırı var. Değerlendirme ayrıca sonradan düzeltilen hataları ortaya çıkardı: her parçanın yarısını sessizce kesen bir embedding modeli, tokenizer'ın küçük harfe çevirdiği parça metinleri ve ret cevaplarını doğru sayan bir LLM hakem. Streamlit arayüzü her cevabı kaynaklarıyla ve her kaynağın reranker öncesi ve sonrası sırasıyla gösteriyor.",
      de: "Ein End-to-End-RAG-System, stufenweise gebaut und jede Stufe gemessen, bevor es weiterging.\n\nPipeline: PDFs werden seitenweise eingelesen, in Chunks von ca. 500 Tokens zerlegt, lokal mit bge-small eingebettet und mit Quellen- und Seiten-Metadaten in ChromaDB gespeichert. Eine Frage, die mehrere Paper vergleicht, wird zuerst in eine Suche pro Paper aufgeteilt. Jede Suche ruft die 50 ähnlichsten Chunks per Vektorsuche ab. Ein Cross-Encoder-Reranker liest dann die Frage zusammen mit jedem Kandidaten und behält die 5, die sie tatsächlich beantworten. Ein LLM (NVIDIA NIM) antwortet nur aus diesen Passagen, belegt jede Aussage mit [n], korrigiert falsche Annahmen und sagt \"Ich weiß es nicht\", wenn die Belege fehlen.\n\nEvaluation: Drei Testsets mit je 20 Fragen messen das Retrieval (hit@k, richtige Seite in den Top 5, MRR@10) und die Antwortqualität mit einem LLM-Judge; Verweigerungen werden per Regel bewertet, nicht vom Judge. Der Reranker, die einzige Änderung zwischen zwei Läufen, hob die Trefferquote der richtigen Seite von 0,45 auf 0,90 und die Korrektheit von 3,95 auf 5,0 / 5. Ein schwierigeres Set mit unbeantwortbaren Fragen, falschen Annahmen und Fragen über mehrere Paper führte zur Query-Zerlegung (Korrektheit bei Fragen über mehrere Paper 3,7 → 5,0). Ein Held-out-Set, nach allem Tuning geschrieben und einmal ausgeführt, erreichte insgesamt 4,5, bei Fragen über mehrere Paper aber nur 2,3: Die frühere volle Punktzahl war teilweise überangepasst, und der Bericht nennt die drei Ursachen. Zum Schluss bewertete ein Modell eines anderen Anbieters alle 60 gespeicherten Antworten erneut: Es vergab 4,6 / 4,4 / 4,4, wo das Modell des Generators 5,0 / 4,8 / 4,5 vergeben hatte, und fand zwei falsche Antworten auf Fragen über mehrere Paper, die mit 5 / 5 bewertet worden waren; diese 5,0 war also zu großzügig. Eine letzte Runde zielte auf Fragen über mehrere Paper (mehr Passagen pro Paper, der Text nach jedem Treffer, eine Regel für Zahlen): Bei 10 neuen Fragen, auf die nie abgestimmt wurde, stieg der unabhängige Wert nur von 3,4 auf 3,6, und die verbleibenden Fehler liegen an Seiten, die die Suche nicht findet.\n\nEngineering: 98 Offline-Unit-Tests mit Fake-Modellen laufen bei jedem Push in GitHub Actions. Die App gibt es als Docker-Image und als öffentliche Live-Demo auf Streamlit Community Cloud, die bei jedem Push neu deployt wird, mit Fragelimits pro Tag und pro Besucher, damit der API-Schlüssel nicht aufgebraucht wird. Die Evaluation deckte zudem Fehler auf, die anschließend behoben wurden: ein Embedding-Modell, das die Hälfte jedes Chunks stillschweigend abschnitt, Chunk-Text, den der Tokenizer kleingeschrieben hatte, und ein LLM-Judge, der Verweigerungen als korrekt bewertete. Eine Streamlit-Oberfläche zeigt jede Antwort mit ihren zitierten Quellen und dem Rang jeder Quelle vor und nach dem Reranking.",
    },
    tech: ["Python", "ChromaDB", "sentence-transformers", "Cross-encoder reranking", "NVIDIA NIM", "Streamlit", "Docker", "pytest", "GitHub Actions"],
    tags: ["RAG", "LLM Evaluation", "Healthcare AI"],
    role: {
      en: "Solo · design, implementation and evaluation",
      tr: "Bireysel · tasarım, geliştirme ve değerlendirme",
      de: "Einzelarbeit · Design, Umsetzung und Evaluation",
    },
    links: { github: "https://github.com/salamon30/rag-project", demo: "https://medical-ai-papers.streamlit.app/" },
    cover: "/projects/medical-ai-paper-qa.png",
    media: "/projects/medical-ai-paper-qa/demo.gif",
    highlights: [
      { value: "0.45 → 0.90", label: { en: "Right page in top 5, after adding the reranker", tr: "Doğru sayfa ilk 5'te, reranker eklenince", de: "Richtige Seite in den Top 5, nach dem Reranker" } },
      { value: "4.4 / 5", label: { en: "Answer correctness on unseen questions, scored by an independent model", tr: "Görülmemiş sorularda cevap doğruluğu, bağımsız bir modelin puanıyla", de: "Antwortkorrektheit bei ungesehenen Fragen, bewertet von einem unabhängigen Modell" } },
      { value: "70", label: { en: "Hand-checked test questions in 4 sets", tr: "4 sette elle kontrol edilmiş test sorusu", de: "Handgeprüfte Testfragen in 4 Sets" } },
      { value: "98", label: { en: "Offline unit tests in CI", tr: "CI'da çevrimdışı birim testi", de: "Offline-Unit-Tests in CI" } },
    ],
  },
  {
    slug: "physical-ai-learning-loop",
    year: "2026",
    category: "personal",
    titles: {
      en: "Physical AI Learning Loop — Siemens Healthineers Hackathon",
      tr: "Fiziksel YZ Öğrenme Döngüsü — Siemens Healthineers Hackathon",
      de: "Physical-AI-Lernschleife — Siemens Healthineers Hackathon",
    },
    summaries: {
      en: "3-day team project at the Siemens Healthineers Robotics & AI Hackathon 2026 in Erlangen: a learning loop for a vision-language-action robot that hands over a box with two arms in simulation.",
      tr: "Erlangen'deki Siemens Healthineers Robotics & AI Hackathon 2026'da 3 günlük takım projesi: simülasyonda iki koluyla kutu aktaran bir görsel-dil-eylem (VLA) robotu için öğrenme döngüsü.",
      de: "3-tägiges Teamprojekt beim Siemens Healthineers Robotics & AI Hackathon 2026 in Erlangen: eine Lernschleife für einen Vision-Language-Action-Roboter, der in der Simulation eine Box mit zwei Armen übergibt.",
    },
    descriptions: {
      en: "The challenge asked how a robot companion in the cathlab can learn new skills from demonstrations instead of task-specific programming. The task: a two-armed Franka FR3 Duo picks up a box with one arm, hands it to the other arm and places it on a tray, in an NVIDIA Isaac Sim scene. Our team of six built the learning loop around it: preparing the demonstration data, training a policy, evaluating it and feeding the results back into the next round.\n\nI worked on dataset quality analysis, evaluation and the self-improving part of the loop. On the first day my analysis of the provided demonstrations showed that all 94 of them contain the same single motion: the joint states and actions are identical, only the lighting changes. A policy trained on them can only repeat that one path. This turned the team's focus from the model to the data, towards generating new demonstrations with different box positions, as in the videos below.\n\nThe challenge data is confidential, so it is not shared here.",
      tr: "Görev, kateter laboratuvarında çalışan bir yardımcı robotun göreve özel programlama yerine gösterimlerden nasıl yeni beceriler öğrenebileceğiydi. Senaryo: iki kollu bir Franka FR3 Duo, NVIDIA Isaac Sim ortamında bir kutuyu bir koluyla alıyor, diğer koluna veriyor ve tepsiye bırakıyor. Altı kişilik takımımız bunun etrafında öğrenme döngüsünü kurdu: gösterim verisini hazırlamak, bir politika eğitmek, onu değerlendirmek ve sonuçları bir sonraki tura geri beslemek.\n\nBen veri seti kalite analizi, değerlendirme ve döngünün kendini geliştiren kısmı üzerinde çalıştım. İlk gün verilen gösterimleri analiz ettiğimde 94 gösterimin hepsinin aynı tek hareketten oluştuğunu gördüm: eklem durumları ve eylemler birebir aynı, sadece ışık değişiyor. Bu veriyle eğitilen bir politika yalnızca o tek yolu tekrarlayabilir. Bu bulgu takımın odağını modelden veriye çevirdi: aşağıdaki videolardaki gibi kutunun farklı konumlarıyla yeni gösterimler üretmeye.\n\nGörev verisi gizli olduğu için burada paylaşılmıyor.",
      de: "Die Aufgabe: Wie kann ein Roboter-Assistent im Herzkatheterlabor neue Fähigkeiten aus Demonstrationen lernen statt durch aufgabenspezifische Programmierung? Das Szenario: Ein zweiarmiger Franka FR3 Duo greift in einer NVIDIA-Isaac-Sim-Szene eine Box mit einem Arm, übergibt sie an den anderen Arm und stellt sie auf ein Tablett. Unser sechsköpfiges Team hat die Lernschleife darum gebaut: Demonstrationsdaten aufbereiten, eine Policy trainieren, sie evaluieren und die Ergebnisse in die nächste Runde zurückführen.\n\nIch habe an der Datenqualitätsanalyse, der Evaluation und dem selbstverbessernden Teil der Schleife gearbeitet. Am ersten Tag zeigte meine Analyse der bereitgestellten Demonstrationen, dass alle 94 dieselbe einzige Bewegung enthalten: Gelenkzustände und Aktionen sind identisch, nur die Beleuchtung ändert sich. Eine darauf trainierte Policy kann nur diesen einen Weg wiederholen. Das hat den Fokus des Teams vom Modell auf die Daten gelenkt, hin zur Erzeugung neuer Demonstrationen mit anderen Boxpositionen, wie in den Videos unten.\n\nDie Challenge-Daten sind vertraulich und werden hier nicht geteilt.",
    },
    tech: ["Python", "NVIDIA Isaac Sim", "LeRobot", "VLA", "MLflow"],
    tags: ["Robotics", "Physical AI", "MLOps"],
    role: {
      en: "Team of 6 · data quality, evaluation, learning loop",
      tr: "6 kişilik takım · veri kalitesi, değerlendirme, öğrenme döngüsü",
      de: "6er-Team · Datenqualität, Evaluation, Lernschleife",
    },
    highlights: [
      { value: "94 → 1", label: { en: "provided demos, all the same motion", tr: "verilen gösterim, hepsi aynı hareket", de: "bereitgestellte Demos, alle dieselbe Bewegung" } },
      { value: "6", label: { en: "people in the team", tr: "kişilik takım", de: "Personen im Team" } },
      { value: "3", label: { en: "days, Erlangen", tr: "gün, Erlangen", de: "Tage, Erlangen" } },
      { value: "2", label: { en: "robot arms, one handover", tr: "robot kolu, tek aktarım", de: "Roboterarme, eine Übergabe" } },
    ],
    videos: [
      {
        src: "/projects/physical-ai-learning-loop/expert-3cams.mp4",
        poster: "/projects/physical-ai-learning-loop/expert-3cams.jpg",
        caption: {
          en: "Our team's scripted expert completes the two-arm handover in Isaac Sim (three camera views).",
          tr: "Takımımızın yazdığı uzman politika, iki kollu aktarımı Isaac Sim'de tamamlıyor (üç kamera görüntüsü).",
          de: "Der programmierte Experte unseres Teams schließt die zweiarmige Übergabe in Isaac Sim ab (drei Kameraansichten).",
        },
      },
      {
        src: "/projects/physical-ai-learning-loop/expert-pathtraced.mp4",
        poster: "/projects/physical-ai-learning-loop/expert-pathtraced.jpg",
        narrow: true,
        caption: {
          en: "A new demonstration with the box moved and rotated (path-traced render).",
          tr: "Kutunun yeri ve açısı değiştirilmiş yeni bir gösterim (path tracing ile işlenmiş görüntü).",
          de: "Eine neue Demonstration mit verschobener und gedrehter Box (Path-Tracing-Rendering).",
        },
      },
    ],
    cover: "/projects/physical-ai-learning-loop.svg",
  },
  {
    slug: "fin-agent-intelligence",
    year: "2026",
    category: "personal",
    titles: {
      en: "Fin-Agent Intelligence — Personal Finance Dashboard",
      tr: "Fin-Agent Intelligence — Kişisel Finans Panosu",
      de: "Fin-Agent Intelligence — Persönliches Finanz-Dashboard",
    },
    summaries: {
      en: "Full-stack finance dashboard with an LLM tool-calling agent: multi-currency credit-card tracking, PDF statement parsing, FX-cost analysis, and a 6-month cash-flow projection with what-if scenarios. In active daily use.",
      tr: "LLM tool-calling ajanlı uçtan uca finans panosu: çoklu para birimli kredi kartı takibi, PDF ekstre okuma, kur maliyeti analizi ve senaryo destekli 6 aylık nakit akışı projeksiyonu. Her gün aktif kullanılıyor.",
      de: "Full-Stack-Finanz-Dashboard mit einem Tool-Calling-LLM-Agenten: Multi-Currency-Kreditkartenverfolgung, PDF-Kontoauszug-Parsing, FX-Kostenanalyse und eine 6-Monats-Cashflow-Projektion mit Was-wäre-wenn-Szenarien. Im täglichen aktiven Einsatz.",
    },
    descriptions: {
      en: "A personal finance tool built to track real multi-currency credit cards across different countries, run as an iterative, long-term build rather than a one-off assignment.\n\nBackend: FastAPI + SQLAlchemy, with a PDF/OCR statement parser that reads real bank e-statements (text and scanned) and reconciles them against previously recorded transactions, correcting amounts on re-upload instead of duplicating rows. A dedicated FX-cost engine computes the real markup a card charges on foreign purchases, with historical exchange rates pulled from stored rate data rather than assumed.\n\nAI agent: a genuine tool-calling LLM agent (NVIDIA NIM, OpenAI-compatible) with 9 financial tools — net worth, FX card recommendations, trip cost analysis, installment schedules, cash-flow projections. Any action that would modify a financial record goes through a human-in-the-loop confirmation step by architecture: the LLM can only ever propose a write, a separate endpoint with no corresponding tool performs it. All tool calls are logged with latency/token metadata for observability, deliberately excluding the financial values themselves.\n\nCash-flow engine: a 6-month net-worth projection seeded from real current balances, plus a what-if scenario simulator (FX-rate shocks, delayed income, lump-sum debt payoff) that is guaranteed never to write to the real financial records — simulation and reality are kept in fully separate code paths.\n\nBuilt and iterated over many sessions — audits, bug fixes and new features, each backed by a real regression test and verified against real data rather than assumed correct.",
      tr: "Farklı ülkelerdeki gerçek, çoklu para birimli kredi kartlarını takip etmek için yapılmış kişisel bir finans aracı — tek seferlik bir ödev değil, uzun soluklu, yinelemeli bir geliştirme olarak sürdürülüyor.\n\nBackend: FastAPI + SQLAlchemy; gerçek banka e-ekstrelerini (metin ve taranmış) okuyan bir PDF/OCR ayrıştırıcı, bunları daha önce kaydedilmiş işlemlerle karşılaştırıp yeniden yüklemede satırları çoğaltmak yerine tutarları düzeltiyor. Ayrı bir kur maliyeti motoru, bir kartın yurt dışı harcamalarda gerçekte ne kadar kur farkı/komisyon kestiğini, varsayılan değil kayıtlı geçmiş kur verisiyle hesaplıyor.\n\nAI ajan: 9 finansal araca sahip, gerçek tool-calling yapan bir LLM ajanı (NVIDIA NIM, OpenAI uyumlu) — net varlık, kur bazlı kart önerisi, seyahat maliyet analizi, taksit takvimi, nakit akışı projeksiyonu. Finansal bir kaydı değiştirecek her eylem, mimari düzeyde insan onayından geçiyor: LLM sadece bir yazma işlemini önerebilir, bunu gerçekleştiren ayrı bir endpoint'in karşılığında hiçbir araç tanımı yok. Tüm araç çağrıları gecikme/token metadatasıyla loglanıyor, finansal değerlerin kendisi kasıtlı olarak hariç tutuluyor.\n\nNakit akışı motoru: gerçek güncel bakiyelerden başlayan 6 aylık net varlık projeksiyonu, artı gerçek kayıtlara asla yazmadığı garanti edilen bir what-if senaryo simülatörü (kur şoku, gecikmeli gelir, toplu borç ödemesi) — simülasyon ve gerçek veri tamamen ayrı kod yollarında tutuluyor.\n\nBirçok oturum boyunca yinelemeli olarak geliştirildi — denetimler, hata düzeltmeleri ve yeni özellikler, her biri gerçek bir regresyon testiyle desteklenip gerçek veriyle doğrulandı.",
      de: "Ein persönliches Finanztool zur Verfolgung echter Multi-Currency-Kreditkarten in verschiedenen Ländern — als iterativer Langzeit-Build geführt, nicht als einmalige Aufgabe.\n\nBackend: FastAPI + SQLAlchemy mit einem PDF/OCR-Kontoauszug-Parser, der echte Bank-E-Kontoauszüge (Text und gescannt) liest und mit zuvor erfassten Transaktionen abgleicht — bei erneutem Upload werden Beträge korrigiert statt Zeilen dupliziert. Eine dedizierte FX-Kosten-Engine berechnet den tatsächlichen Aufschlag, den eine Karte bei Fremdwährungskäufen berechnet, basierend auf gespeicherten historischen Wechselkursen statt Annahmen.\n\nKI-Agent: ein echter Tool-Calling-LLM-Agent (NVIDIA NIM, OpenAI-kompatibel) mit 9 Finanz-Tools — Nettovermögen, FX-Kartenempfehlungen, Reisekostenanalyse, Ratenzahlungspläne, Cashflow-Projektionen. Jede Aktion, die einen Finanzdatensatz ändern würde, durchläuft architektonisch einen Human-in-the-Loop-Bestätigungsschritt: Das LLM kann einen Schreibvorgang nur vorschlagen, ein separater Endpunkt ohne zugehöriges Tool führt ihn aus. Alle Tool-Aufrufe werden mit Latenz-/Token-Metadaten protokolliert, die eigentlichen Finanzwerte bewusst ausgeschlossen.\n\nCashflow-Engine: eine 6-Monats-Nettovermögensprojektion, ausgehend von echten aktuellen Salden, plus ein Was-wäre-wenn-Szenario-Simulator (FX-Kursschocks, verzögertes Einkommen, Einmalzahlung auf Schulden), der garantiert nie in die echten Finanzdatensätze schreibt — Simulation und Realität bleiben in vollständig getrennten Codepfaden.\n\nÜber viele Sitzungen hinweg iterativ entwickelt — Audits, Bugfixes und neue Features, jeweils durch einen echten Regressionstest abgesichert und gegen echte Daten verifiziert statt als korrekt angenommen.",
    },
    tech: ["Python", "FastAPI", "SQLAlchemy", "React", "TypeScript", "Recharts", "NVIDIA NIM", "SQLite"],
    tags: ["FinTech", "LLM Agent", "Full-Stack"],
    role: {
      en: "Solo · personal project, in active daily use",
      tr: "Bireysel · kişisel proje, her gün aktif kullanımda",
      de: "Einzelarbeit · persönliches Projekt, im täglichen aktiven Einsatz",
    },
    cover: "/projects/fin-agent-intelligence.png",
    media: "/projects/fin-agent-intelligence/demo.gif",
  },
  {
    slug: "sensor-anomaly-detection",
    year: "2026",
    category: "personal",
    titles: {
      en: "Sensor Anomaly Detection",
      tr: "Sensör Anomali Tespiti",
      de: "Sensor-Anomalie-Erkennung",
    },
    summaries: {
      en: "Personal study project on unsupervised ML: flagging faulty readings in multivariate sensor data with an Isolation Forest, in preparation for the Edge AI work in my Master's programme.",
      tr: "Denetimsiz ML üzerine kişisel çalışma projesi: çok değişkenli sensör verisinde hatalı okumaların Isolation Forest ile tespiti; yüksek lisanstaki Edge AI çalışmalarına hazırlık niteliğinde.",
      de: "Persönliches Studienprojekt zu unüberwachtem ML: Erkennung fehlerhafter Messwerte in multivariaten Sensordaten mit einem Isolation Forest, als Vorbereitung auf die Edge-AI-Arbeit im Master-Programm.",
    },
    descriptions: {
      en: "Self-directed study in unsupervised anomaly detection, run alongside coursework. A configurable pipeline simulates temperature, vibration and pressure readings for normal operation and injected faults, standardises them and flags outliers with an Isolation Forest — no labels needed for training. It renders a 4-panel diagnostic dashboard and scores the result against the known ground truth (precision, recall and F1 of 95% on the default 220-reading run).",
      tr: "Ders programıyla paralel yürüttüğüm, denetimsiz anomali tespiti üzerine kişisel bir çalışma. Yapılandırılabilir bir pipeline, normal çalışma ve eklenmiş arızalar için sıcaklık, titreşim ve basınç okumaları üretir, bunları standartlaştırır ve aykırı değerleri Isolation Forest ile işaretler — eğitim için etiket gerekmez. 4 panelli bir tanı panosu çizer ve sonucu bilinen gerçek etiketlere göre değerlendirir (varsayılan 220 okumalık çalıştırmada precision, recall ve F1 %95).",
      de: "Eigenständige Untersuchung zur unüberwachten Anomalie-Erkennung, parallel zum Studium durchgeführt. Eine konfigurierbare Pipeline simuliert Temperatur-, Vibrations- und Druckwerte für Normalbetrieb und eingestreute Fehler, standardisiert sie und markiert Ausreißer mit einem Isolation Forest — ohne gelabelte Trainingsdaten. Sie erzeugt ein 4-Panel-Diagnose-Dashboard und bewertet das Ergebnis gegen die bekannte Ground Truth (Precision, Recall und F1 von 95 % im Standardlauf mit 220 Messwerten).",
    },
    tech: ["Python", "scikit-learn", "Isolation Forest", "NumPy", "pandas", "Matplotlib"],
    tags: ["ML", "Sensors", "Edge AI"],
    role: {
      en: "Solo · personal study",
      tr: "Bireysel · kişisel çalışma",
      de: "Einzelarbeit · Eigenstudium",
    },
    links: { github: "https://github.com/salamon30/sensor-anomaly-detection" },
    cover: "/projects/sensor-anomaly-detection.png",
  },

  /* ──────────── UNIVERSITY ──────────── */
  {
    slug: "cool-cooling",
    year: "2025",
    category: "uni",
    titles: {
      en: "Cooling-System Digital Twin — B.Sc. Thesis",
      tr: "Soğutma Sistemi Dijital İkizi — Lisans Bitirme Tezi",
      de: "Digitaler Zwilling eines Kühlsystems — Bachelorarbeit",
    },
    summaries: {
      en: "Bachelor graduation thesis: a digital twin of a coil cooling system in MATLAB/Simulink and Python — parameterised design, steady-state and transient simulation, and performance analysis.",
      tr: "Lisans bitirme tezi: MATLAB/Simulink ve Python ile bir bobin soğutma sistemi dijital ikizi — parametrik tasarım, kararlı durum ve geçici rejim simülasyonu, performans analizi.",
      de: "Bachelor-Abschlussarbeit: ein digitaler Zwilling eines Coil-Kühlsystems in MATLAB/Simulink und Python — parametrisierter Entwurf, stationäre und transiente Simulation, Performance-Analyse.",
    },
    descriptions: {
      en: "Bachelor thesis at Kadir Has University (defended 2025). Built a digital twin of the coil cooling system in MATLAB/Simulink, with Python for analysis and MPC control: parameterised the physical design, simulated steady-state and transient behaviour, and visualised the resulting performance trade-offs. The thesis combined applied thermodynamics with computational analysis and shaped my move toward data-driven engineering.",
      tr: "Kadir Has Üniversitesi'nde lisans bitirme tezi (2025'te savundum). Soğutma sisteminin dijital ikizini MATLAB/Simulink'te kurdum; analiz için Python, kontrol için MPC kullandım: fiziksel tasarımı parametrize ettim, kararlı durum ve geçici davranışı simüle ettim ve ortaya çıkan performans ödünleşimlerini görselleştirdim. Tez, uygulamalı termodinamik ile hesaplamalı analizi birleştirdi ve veri odaklı mühendisliğe geçişimi şekillendirdi.",
      de: "Bachelor-Abschlussarbeit an der Kadir-Has-Universität (verteidigt 2025). Digitalen Zwilling des Coil-Kühlsystems in MATLAB/Simulink aufgebaut, mit Python für die Analyse und MPC-Regelung: physischen Entwurf parametrisiert, stationäres und transientes Verhalten simuliert und die resultierenden Performance-Trade-offs visualisiert. Die Arbeit verband angewandte Thermodynamik mit rechnergestützter Analyse und prägte meinen Übergang in die datenorientierte Ingenieurspraxis.",
    },
    tech: ["MATLAB", "Simulink", "Python", "MPC", "Simulation"],
    tags: ["Digital Twin", "Thermodynamics", "Simulation"],
    role: {
      en: "Solo · graduation thesis",
      tr: "Bireysel · bitirme tezi",
      de: "Einzelarbeit · Abschlussarbeit",
    },
    links: { github: "https://github.com/salamon30/cool-cooling" },
    cover: "/projects/cool-cooling.svg",
  },

  /* ──────────── PERSONAL — META ──────────── */
  {
    slug: "personal-portfolio",
    year: "2026",
    category: "personal",
    titles: {
      en: "This portfolio",
      tr: "Bu portfolyo",
      de: "Dieses Portfolio",
    },
    summaries: {
      en: "Trilingual (EN/TR/DE) portfolio with light and dark themes, an interactive world map, command palette and filterable timeline.",
      tr: "Üç dilli (EN/TR/DE) portfolyo; aydınlık ve karanlık tema, etkileşimli dünya haritası, komut paleti ve filtrelenebilir zaman çizelgesi.",
      de: "Dreisprachiges Portfolio (EN/TR/DE) mit hellem und dunklem Theme, interaktiver Weltkarte, Befehlspalette und filterbarem Zeitstrahl.",
    },
    tech: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "three.js",
      "d3-geo",
      "Resend",
    ],
    tags: ["Web", "Design", "i18n"],
    role: {
      en: "Built from scratch",
      tr: "Sıfırdan geliştirdim",
      de: "Von Grund auf entwickelt",
    },
    links: { github: "https://github.com/salamon30/portfolio" },
    cover: "/projects/personal-portfolio.png",
  },
];
