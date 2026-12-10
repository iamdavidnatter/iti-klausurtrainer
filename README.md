# Datenbankdesign – Klausurtrainer

Lern- und Prüfungstrainer zur Lehrveranstaltung Datenbankdesign (DBD) am FH CAMPUS 02. Die Organisationsfolien 14, 18 und 20 in Modul 0 beschreiben die Prüfungsform, die Bewertung und den Umfang. Prüfungsstoff sind die Module 1 bis 6. Modul 7 ergänzt die praktische Arbeit mit HeidiSQL und DBeaver.

## Fragenkatalog

| Modul | Kahoot-Wiederholung | Neue Übungsfragen |
| --- | ---: | ---: |
| 1 · Datenbankdesign | 12 | 18 |
| 2 · Datenbankinfrastrukturen | 12 | 18 |
| 3 · Benutzerverwaltung | 12 | 18 |
| 4 · Berechtigungsverwaltung | 12 | 18 |
| 5 · Monitoring von Datenbanken | 12 | 18 |
| 6 · Verteilen von Datenbanken | 12 | 18 |
| 7 · DBMS-Tools (freiwillig) | – | 8 |
| **Gesamt** | **72** | **116** |

Mit den 40 Aufgaben der Altklausur vom 29.11.2024 enthält der Trainer 228 eigenständige Aufgaben, davon 220 zum Prüfungsstoff und acht Zusatzfragen. Die Probeklausur verwendet eine feste Auswahl von vier neuen Aufgaben pro Prüfungsmodul. Sie umfasst alle fünf Antwortformate und zählt als Auswahl aus dem Bestand.

Die Altklausur übernimmt die ursprüngliche Reihenfolge. Ihre zehn Bildaufgaben zeigen die ausgeschnittenen Originaldiagramme mit Bildbeschreibung und vergrößerbarer Ansicht. Die beiden Aufgaben mit Punktverlust im ausgewerteten Versuch wurden anhand der Vorlesungsfolien geprüft. Bei Frage 4 ist entscheidend, dass mehrere Primärserver schreiben können und die Konfliktkoordination die Antwortzeit erhöhen kann (Modul 6, Folien 68–72). Bei Frage 6 ist allein die Übernahme vorhandener Daten aus einem Altsystem richtig (Modul 1, Folien 19 und 81).

Die 72 Wiederholungsaufgaben folgen der Nummerierung der sechs bereitgestellten Kahoots. Formulierungen und Antwortmöglichkeiten sind für den Trainer bearbeitet. Bildaufgaben beschreiben das abgebildete Schema als eigenständige Textaufgabe. Lösungen nennen den Wissenscheck und die passenden Vorlesungsfolien. Neue Aufgaben sind als Übungsfragen gekennzeichnet.

In Modul 5, Kahoot-Frage 5, ist der Verlust des Hauptspeichers in der Vorlage zweimal markiert. Der Trainer verwendet die beiden Ausfallfolgen aus Folie 67, den Verlust des flüchtigen Speicherinhalts und den Verlust der Festplattenkopie. Der Hinweis steht auch in der Aufgabenlösung. Bei Modul 4, Kahoot-Frage 5, ist die Klausel für die Auswahl des Authentifizierungsplugins aus der Folie übernommen. Die Lösung erläutert die Verwechslung des Socket- und des Passwortplugins auf Folie 12. [MariaDB-Dokumentation zur Socket-Authentifizierung](https://mariadb.com/docs/server/reference/plugins/authentication-plugins/authentication-plugin-unix-socket)

## Lernen und Prüfung

- Im Lernmodus folgt das Feedback bei Einfachauswahl und Wahr/Falsch direkt auf die Auswahl. Bei Mehrfachauswahl, Reihenfolge und Zuordnung wird die Antwort mit **Antwort prüfen** bewertet.
- Eine Sortieraufgabe lässt sich mit Maus, Touch oder Tastatur durch Antippen der Begriffe lösen. Ein zweites Antippen entfernt einen Begriff aus der gewählten Reihenfolge.
- Im Prüfungsmodus bleiben Antworten bis zur Abgabe änderbar. In der Altklausur zählen vollständig richtige Aufgaben je zwei Punkte und in den übrigen Katalogen je einen. Bei Mehrfachauswahl muss die gewählte Menge stimmen. Bei Reihenfolge und Zuordnung zählt auch die Position. Offene Aufgaben ergeben null Punkte.
- Die Probeklausur setzt das Übungsziel bei 13 von 24 Punkten. Die Organisationsfolien nennen für die tatsächliche Klausur und das Fallbeispiel jeweils mehr als 50 Prozent. Die Anzahl und Einzelgewichtung der Übungsaufgaben wurden für diesen Trainer gewählt.
- Die Fehlerübung greift zuvor falsch bewertete Aufgaben auf. Der Browser speichert Lernstand und Prüfungsentwürfe getrennt nach Fach und Katalog. Eine abgeschlossene Prüfung behält bei der Nachbesprechung ihre ursprünglichen Antworten.

## Starten

Für die lokale Entwicklung im Projekt `iti-klausurtrainer`:

```sh
npm install
npm run dev
```

Katalog, Auswertung und Produktionsbuild im selben Projekt prüfen:

```sh
npm test
npm run build
```

Der Build erzeugt die Web-App unter `dist/index.html` sowie `dist/lernen.html` als einzelne, offline nutzbare Datei. Die Offline-Datei lässt sich direkt im Browser öffnen. Zum lokalen Speichern des Lernfortschritts beim selben Browser und Dateipfad bleiben. Die vorhandene Render-Konfiguration verwendet weiterhin `dist` als Veröffentlichungsverzeichnis.

## Code

- `src/dbd/module1.js` bis `module7.js` enthalten die Wissenschecks und die neuen Aufgaben mit Lösung, Begründung und Foliennummern.
- `src/dbd/question.js` bereitet Antwortoptionen mit stabiler Reihenfolge auf und bewertet die fünf Formate.
- `src/dbd/catalogs.js` definiert Modulansichten, Wissenschecks, Übungsklausur und Quellenanzeige.
- `src/dbd/session.js` verwaltet Lernfortschritt, Prüfungsentwürfe und Fehlerübung.
- `src/dbd/Question.jsx` und `src/main.jsx` zeigen Aufgaben, Navigation und Auswertung.
- `scripts/validate-dbd.test.mjs` prüft Katalogabdeckung, Quellenbereiche, Lösungen und Sitzungsverhalten.

Die früheren ITI- und QM-Quellen sind über den Git-Verlauf und die vorhandenen Fachdaten im Repository nachvollziehbar.
