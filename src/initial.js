export const initial = {
  settings: {
    league: "Kickbase",
    title: "Die heiligen",
    subtitle: "Gebote der Liga",
    season: "2026/27",
    motto: "Verkündet vom Hohen Rat der Liga",
    version: "1.0",
    law: "Die heiligen Gebote",
    court: "Das Jüngste Gericht",
    judgment: "Jede Sünde fordert ihren Tribut.",
    treasury: "Die Schatzkammer",
    victory: "Den Siegern gebührt der Ruhm.",
    history: "Die Chroniken",
    chronicle: "Was einst verkündet wurde, bleibt für immer niedergeschrieben.",
    footer: "Unwissenheit schützt vor Strafe nicht.",
    ending: "So wurde es geschrieben. So soll es geschehen.",
    annual: "Jeder Manager zahlt zu Beginn der Saison {beitrag} ein.",
    daily:
      "Jeder Manager zahlt {beitrag}. Der Manager mit den meisten Punkten eines Spieltags erhält das gesamte Spieltagspreisgeld von {preis}.",
  },
  money: {
    managers: 9,
    fee: 50,
    first: 225,
    second: 135,
    third: 90,
    day: 10,
    win: 90,
  },
  categories: [
    "Die Ordnung des Kaders",
    "Die Gesetze des Handels",
    "Das Jüngste Gericht",
    "Die Wiedergeburt",
    "Die Ordnung der Gemeinschaft",
  ],
  rules: [
    [
      "Die Begrenzung des Kaders",
      "Jeder Manager darf maximal 15 Spieler gleichzeitig in seinem Kader haben.",
      0,
    ],
    [
      "Das Gebot der Vereinszugehörigkeit",
      `Pro Verein dürfen maximal zwei Spieler gleichzeitig aufgestellt werden.
**Sonderregel für den FC Bayern München:**
- Es darf maximal ein Bayern-Spieler aufgestellt werden.
- Im gesamten Kader dürfen sich zu keinem Zeitpunkt mehr als zwei Bayern-Spieler befinden.`,
      0,
    ],
    [
      "Das Gebot der Reserve",
      `Für das Trading darf auf der Ersatzbank jeweils ein weiterer Spieler pro Verein gehalten werden.
Für Spieler des FC Bayern München gilt die Sonderregel aus Gebot II.`,
      0,
    ],
    [
      "Das Gesetz des Marktwertes",
      `Spieler dürfen niemals unter ihrem aktuellen Marktwert gekauft oder verkauft werden.
Diese Regel gilt sowohl für den Kauf als auch für den Verkauf.`,
      1,
    ],
    [
      "Das Verbot der Geldleihe",
      "Das Ausleihen von Geld bei anderen Ligamitgliedern ist verboten.",
      1,
    ],
    [
      "Das Urteil über Regelverstöße",
      `Bei einem Regelverstoß muss der verantwortliche Manager eine Position in seiner Aufstellung unbesetzt lassen.
Bei einer Wiederholung desselben Regelverstoßes verdoppelt sich die Strafe jeweils.
Beispiel für die Strafentwicklung:
- Erster Verstoß: −100 Punkte
- Zweiter identischer Verstoß: −200 Punkte
- Dritter identischer Verstoß: −400 Punkte
- Vierter identischer Verstoß: −800 Punkte
- Weitere Wiederholungen: jeweils Verdopplung
Zusätzlich muss der vom Regelverstoß betroffene Spieler unverzüglich an den Transfermarkt verkauft werden.`,
      2,
      true,
    ],
    [
      "Die Vollstreckung des Urteils",
      `Eine verhängte Strafe muss unmittelbar am folgenden Spieltag umgesetzt werden.
Wird die Strafe nicht eingehalten, verdoppelt sie sich für den darauffolgenden Spieltag.
Wird die Strafe erneut nicht eingehalten, wird der verantwortliche Manager aus der Liga ausgeschlossen.`,
      2,
      true,
    ],
    [
      "Die Unantastbarkeit des Deals",
      `Ein vereinbarter Deal ist verbindlich und darf nicht gebrochen werden.
DER DEAL MUSS BIS SPÄTESTENS 22:04 UHR AUSGEFÜHRT WERDEN.
**Ausnahme:**
Teilt Spieler B mit, dass er den Deal nicht sofort, sondern erst zu einem späteren Zeitpunkt ausführen kann, darf Spieler A den Deal ablehnen.`,
      1,
    ],
    [
      "Das Verbot der Rückkaufoption",
      "Rückkaufoptionen sind nicht erlaubt.",
      1,
    ],
    [
      "Die Wiedergeburt im Winter",
      `In der Winterpause wird ein Soft Reset durchgeführt.
Dabei gelten folgende Bestimmungen:
1. Kein Spieler aus dem bisherigen eigenen Kader darf in den neuen Kader übernommen werden.
2. Jeder Manager erhält eine neue Teamauslosung mit einem Wert von 150 Millionen Euro.
3. Nach der Auslosung muss jeder Manager fünf Spieler seines neu zugelosten Teams behalten.
4. Alle übrigen Spieler müssen bis zum darauffolgenden Tag um spätestens 22:04 Uhr an den Transfermarkt verkauft werden.
5. Keiner dieser abzugebenden Spieler darf an einen anderen Manager der Liga verkauft oder abgegeben werden.`,
      3,
    ],
    [
      "Der Preis des Austritts",
      "Wer die Liga verlässt, muss zusätzlich 100 Euro bezahlen.",
      4,
      true,
    ],
    ["Die Verbannung", "Das Verlassen der Liga führt zum Ausschluss.", 4, true],
    [
      "Das Erbe des Ausgeschiedenen",
      "Verlässt ein Manager die Liga, dürfen seine ehemaligen Spieler im ersten Transfermarktdurchlauf nicht gekauft werden.",
      4,
    ],
    [
      "Das Gebot der Aktivität",
      `Bei auffällig geringer oder vollständig ausbleibender Aktivität eines Managers wird eine Abstimmung durchgeführt.
Ausschließlich die Administratoren der Liga dürfen offizielle Abstimmungen einleiten.`,
      4,
    ],
    [
      "Der Verzicht auf Boni",
      "Die Liga wird vollständig ohne Boni gespielt.",
      4,
    ],
  ].map(([title, body, category, penalty = false], i) => ({
    title,
    body,
    category,
    penalty,
    id: "gebot-" + (i + 1),
    number: i + 1,
    status: "public",
  })),
};
export const firstNote =
  "Erstveröffentlichung des Regelwerks zur Saison 2026/27.";
