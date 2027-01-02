'use strict';

// (A)-class Switzerland-specific app (CH): UI supports German (de) + English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "CH MWST / VAT",
    "regionBadge": "CH Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "modeLabel": "Calculation direction",
    "modeGrossToNet": "Gross → Net (Incl. → Excl.)",
    "modeNetToGross": "Net → Gross (Excl. → Incl.)",
    "heroNetLabel": "Net amount (excl. MWST)",
    "heroGrossLabel": "Gross amount (incl. MWST)",
    "vatInline": "MWST {rate}%: CHF {vat}",
    "rateLabel": "Swiss VAT rate (2025–2026)",
    "rate81": "8.1%",
    "rate81Sub": "Standard",
    "rate26": "2.6%",
    "rate26Sub": "Reduced",
    "rate38": "3.8%",
    "rate38Sub": "Lodging",
    "amountLabel": "Amount (CHF)",
    "bdNet": "Net (excl.)",
    "bdVat": "MWST ({rate}%)",
    "bdGross": "Gross (incl.)",
    "copySplit": "Copy split",
    "copied": "Split summary copied.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "reset": "Reset",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "thresholdTitle": "CHF 100k Registration Check",
    "thresholdTitleNonprofit": "CHF 250k Non-Profit Check",
    "statusExempt": "Below threshold (Exempt)",
    "statusApproaching": "Approaching threshold",
    "statusMandatory": "Mandatory VAT (≥ limit)",
    "turnoverLabel": "Annual taxable turnover (CHF)",
    "headroomLabel": "Headroom to {limit}",
    "overByLabel": "Over {limit} by",
    "pctOfLimit": "{pct}% of threshold",
    "disclaimerShort": "Local estimate only (CH 2025–2026 rates & Art. 10 MWSTG). Not official tax, legal, or financial advice.",
    "reviewDueNotice": "Rate review due ({due}): verify current Swiss ESTV MWST rates before filing. Calculations remain open.",
    "entityHeading": "Threshold Entity Type",
    "entityStandard": "Standard business (CHF 100,000 / yr)",
    "entityNonprofit": "Non-profit sport / culture / charity (CHF 250,000 / yr)",
    "entityNote": "Under Art. 10 Abs. 2 MWSTG, mandatory VAT registration starts at CHF 100,000 worldwide taxable turnover within 1 year (CHF 250,000 for qualifying non-profit sports/cultural associations and charitable institutions).",
    "regionHeading": "Applicable Region, 2025–2026 Rates & Disclaimer",
    "regionNotice": "Built exclusively for Swiss VAT (MWST / TVA / IVA, Switzerland / CH). Uses official Swiss Federal Tax Administration (ESTV) statutory rates effective 1 Jan 2024–2026: 8.1% standard (Normalsatz), 2.6% reduced (food, books, medication), and 3.8% accommodation (Beherbergung). Calculations run 100% locally for reference only — not official legal, tax, or financial advice.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "CH MWST / VAT ({rate}% · {mode})\nNet (excl.): CHF {net}\nMWST ({rate}%): CHF {vat}\nGross (incl.): CHF {gross}\nTurnover check: CHF {turnover} / {limit} ({status})"
  },
  "de": {
    "name": "Deutsch",
    "appTitle": "CH MWST-Rechner",
    "regionBadge": "Nur CH",
    "language": "Sprache",
    "auto": "Automatisch",
    "help": "Hilfe & Regeln",
    "close": "Schließen",
    "share": "Teilen",
    "shareCopied": "Link kopiert.",
    "shareFailed": "Link konnte nicht geteilt oder kopiert werden.",
    "modeLabel": "Berechnungsrichtung",
    "modeGrossToNet": "Brutto → Netto (inkl. → exkl.)",
    "modeNetToGross": "Netto → Brutto (exkl. → inkl.)",
    "heroNetLabel": "Nettobetrag (exkl. MWST)",
    "heroGrossLabel": "Bruttobetrag (inkl. MWST)",
    "vatInline": "MWST {rate}%: CHF {vat}",
    "rateLabel": "Schweizer MWST-Satz (2025–2026)",
    "rate81": "8.1%",
    "rate81Sub": "Normalsatz",
    "rate26": "2.6%",
    "rate26Sub": "Reduziert",
    "rate38": "3.8%",
    "rate38Sub": "Beherbergung",
    "amountLabel": "Betrag (CHF)",
    "bdNet": "Netto (exkl.)",
    "bdVat": "MWST ({rate}%)",
    "bdGross": "Brutto (inkl.)",
    "copySplit": "Aufteilung kopieren",
    "copied": "Zusammenfassung kopiert.",
    "copyFallback": "Kopieren fehlgeschlagen. Bitte Wert direkt markieren.",
    "reset": "Zurücksetzen",
    "resetDone": "Eingaben zurückgesetzt.",
    "undo": "Rückgängig",
    "thresholdTitle": "CHF-100'000-Steuerpflicht-Check",
    "thresholdTitleNonprofit": "CHF-250'000-Check (Gemeinnützig)",
    "statusExempt": "Unter Grenze (Befreit)",
    "statusApproaching": "Nahe an Grenze",
    "statusMandatory": "MWST-pflichtig (≥ Grenze)",
    "turnoverLabel": "Steuerbarer Jahresumsatz (CHF)",
    "headroomLabel": "Spielraum bis {limit}",
    "overByLabel": "Über {limit} um",
    "pctOfLimit": "{pct}% der Grenze",
    "disclaimerShort": "Nur lokale Richtwerte (CH-Sätze 2025–2026 & Art. 10 MWSTG). Keine offizielle Steuer-, Rechts- oder Finanzberatung.",
    "reviewDueNotice": "Prüfdatum erreicht ({due}): Bitte aktuelle ESTV-MWST-Sätze vor der Abrechnung prüfen. Die Berechnung bleibt offen.",
    "entityHeading": "Umsatzgrenze nach Rechtsform",
    "entityStandard": "Reguläres Unternehmen (CHF 100'000 / Jahr)",
    "entityNonprofit": "Sport-/Kulturverein & gemeinnützig (CHF 250'000 / Jahr)",
    "entityNote": "Nach Art. 10 Abs. 2 MWSTG beginnt die obligatorische Steuerpflicht ab CHF 100'000 weltweitem steuerbarem Umsatz pro Jahr (CHF 250'000 für nicht gewinnorientierte Sport-/Kulturvereine und gemeinnützige Institutionen).",
    "regionHeading": "Geltungsbereich, Sätze 2025–2026 & Haftungsausschluss",
    "regionNotice": "Ausschließlich für die Schweizer Mehrwertsteuer (Schweiz / CH). Basiert auf den offiziellen ESTV-Sätzen ab 1. Januar 2024 bis 2026: 8.1% Normalsatz, 2.6% reduzierter Satz (Lebensmittel, Bücher, Medikamente) und 3.8% Sondersatz für Beherbergung. Alle Berechnungen laufen 100% lokal als unverbindliche Orientierung — keine offizielle Rechts-, Steuer- oder Finanzberatung.",
    "pastTitle": "Versionsverlauf",
    "pastCurrent": "Aktuelle Version",
    "pastHint": "Öffne eine feste Version mit eigenen Einstellungen in einem neuen Tab oder lade die HTML-Datei herunter. Die aktuelle Version bleibt unverändert.",
    "openPast": "Öffnen",
    "savePast": "Herunterladen",
    "pastAll": "Alle Versionen anzeigen",
    "pastLoading": "Wird geladen…",
    "pastEmpty": "Keine älteren Versionen verfügbar.",
    "pastUnavailable": "Prüfe die Internetverbindung und öffne den Versionsverlauf erneut.",
    "installApple": "In Safari auf Teilen → Zum Home-Bildschirm → Hinzufügen tippen.",
    "installAndroid": "Öffne in Chrome das Menü ⋮, wähle „Installieren“ oder „Zum Startbildschirm hinzufügen“ und folge den Anweisungen.",
    "download": "HTML für die Offline-Nutzung laden",
    "browserUpdates": "Der Browser sucht bei jedem Öffnen nach Updates.",
    "updates": "Zum Aktualisieren der installierten App „Updates suchen und installieren“ wählen. Die neue Version wird beim nächsten Öffnen aktiv.",
    "downloadHelp": "Speichert die aktuelle Version als Offline-HTML. Die installierte App bleibt unverändert. Nach einem Update die Datei erneut herunterladen.",
    "fixedVersion": "Die HTML-Datei wird auch mit Internetverbindung nicht automatisch aktualisiert. Lade sie für eine neuere Version erneut herunter.",
    "author": "TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.",
    "moreApps": "Weitere Apps von TaiOne ↗",
    "moreAppsAria": "Weitere Apps von TaiOne (öffnet in einem neuen Tab)",
    "feedback": "Problem melden / Vorschlag / Wunsch",
    "checkUpdate": "Updates suchen und installieren",
    "checking": "Suche läuft…",
    "latest": "Die Version ist aktuell.",
    "updated": "Das Update wird beim nächsten Öffnen wirksam.",
    "updateFailed": "Update fehlgeschlagen. Prüfe die Verbindung und versuche es erneut.",
    "summaryTemplate": "CH MWST-Rechner ({rate}% · {mode})\nNetto (exkl.): CHF {net}\nMWST ({rate}%): CHF {vat}\nBrutto (inkl.): CHF {gross}\nUmsatz-Check: CHF {turnover} / {limit} ({status})"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
