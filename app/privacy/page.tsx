import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site records about visits.",
};

const NOTES = [
  {
    lang: "en",
    title: "Privacy",
    text: [
      "This site counts visits with Vercel Web Analytics: page, referring site, country, device and browser. It sets no cookies and does not identify visitors.",
      "Links of the form /r/company, which I put in job applications, send me an email each time they are opened. It contains the name in the link, the time, the approximate location (city and country, estimated from the internet connection) and whether a phone or a computer was used. The email does not contain the IP address.",
      "To avoid this, open the home page directly. For questions, or to have such an email deleted, use the contact page.",
    ],
  },
  {
    lang: "de",
    title: "Datenschutz",
    text: [
      "Diese Website zählt Besuche mit Vercel Web Analytics: Seite, verweisende Website, Land, Gerät und Browser. Es werden keine Cookies gesetzt und Besucher nicht identifiziert.",
      "Links der Form /r/firma, die ich in Bewerbungen verwende, senden mir bei jedem Öffnen eine E-Mail. Sie enthält den Namen im Link, die Uhrzeit, den ungefähren Standort (Stadt und Land, aus der Internetverbindung geschätzt) und ob ein Telefon oder ein Computer verwendet wurde. Die IP-Adresse steht nicht in der E-Mail.",
      "Wer das nicht möchte, kann die Startseite direkt öffnen. Bei Fragen oder zur Löschung einer solchen E-Mail bitte die Kontaktseite nutzen.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-2xl space-y-16 py-20 md:py-28">
      {NOTES.map((n, i) => {
        const Heading = i === 0 ? "h1" : "h2";
        return (
          <section key={n.lang} lang={n.lang}>
            <Heading className="text-3xl font-semibold tracking-tight">{n.title}</Heading>
            {n.text.map((p) => (
              <p key={p} className="mt-5 leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </section>
        );
      })}
    </div>
  );
}
