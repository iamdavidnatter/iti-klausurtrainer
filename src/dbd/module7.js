import { choice, matching } from './question.js';

export const kahoot = [];

export const practice = [
  choice(1, "2–5, 18–20", "Welche zwei Anwendungen stellt das Modul als grafische Werkzeuge für die Datenbankarbeit vor?",
    ["HeidiSQL", "DBeaver"],
    ["MariaDB Server", "SQLite als Datenbankbibliothek"],
    "HeidiSQL und DBeaver sind Clients für die Arbeit mit Datenbanken. MariaDB ist im Beispiel das verbundene Datenbanksystem."),
  choice(2, "5–7", "Wo trägst du in HeidiSQL die Angaben für eine neue TCP-Verbindung ein?",
    ["Im Verbindungsmanager mit Host, Port und Benutzername"],
    [
      "Im Tabelleneditor unter Spalten und Indizes",
      "Im SQL-Export unter Dateiname",
      "Im Triggereditor unter Zeitpunkt und Ereignis",
    ],
    "Der Verbindungsdialog legt das Ziel und die Anmeldeinformationen fest. Erst die geöffnete Sitzung ermöglicht die Arbeit an den Datenbankobjekten."),
  choice(3, "7", "Der HeidiSQL-Dialog enthält Felder für CA-Zertifikat, Client-Zertifikat und privaten Schlüssel. Welche Einstellung wird hier konfiguriert?",
    ["TLS für die Datenbankverbindung"],
    [
      "Die Parität eines RAID-Verbunds",
      "Die Standardrolle in einer Sitzung",
      "Der Zeichensatz einer Exportdatei",
    ],
    "Diese Angaben betreffen die Absicherung und gegebenenfalls Zertifikatsprüfung beim Verbindungsaufbau."),
  choice(4, "12–13", "Welche Angaben gehören im HeidiSQL-Beispiel unmittelbar zur Definition eines Triggers?",
    ["Zieltabelle", "Zeitpunkt und Ereignis", "Auszuführender SQL-Block"],
    ["Dateiname des nächsten SQL-Exports"],
    "Der Trigger gehört zu einer Tabelle. Zeitpunkt und Ereignis bestimmen, wann sein SQL-Block ausgeführt wird."),
  choice(5, "15–17", "Welche Funktion nutzt das HeidiSQL-Beispiel, um Tabellenstruktur und Daten in eine SQL-Datei zu schreiben?",
    ["Datenbank SQL Export"],
    ["Verbindungsmanager", "Benutzerverwaltung", "ER-Diagramm"],
    "Beim SQL-Export werden die gewünschten Objekte und die Ausgabedatei gewählt. Struktur und Daten lassen sich für die Ausgabe konfigurieren."),
  choice(6, "21–23", "DBeaver meldet beim Aufbau des SSH-Tunnels „Connection refused“ am SSH-Port. Welcher Schritt passt zur Meldung?",
    ["Erreichbarkeit und Konfiguration des SSH-Endpunkts prüfen"],
    [
      "Fremdschlüssel der Zieltabelle neu anlegen",
      "Die Spalten im ER-Diagramm umsortieren",
      "Den Namen eines Triggers ändern",
    ],
    "Die Meldung entsteht beim Tunnelaufbau. Anwendungsobjekte wie Tabellen oder Trigger werden zu diesem Zeitpunkt noch nicht angesprochen."),
  choice(7, "24–25", "Eine Kollegin möchte in DBeaver die Beziehungen zwischen mehreren Tabellen nachvollziehen. Welche Ansicht hilft unmittelbar?",
    ["ER-Diagramm"],
    ["Sitzungsprotokoll", "Privilegienliste", "SQL-Exportdialog"],
    "Im ER-Diagramm werden Tabellen und ihre Beziehungen gemeinsam dargestellt. So lassen sich etwa Fremdschlüsselpfade verfolgen."),
  matching(8, "26–31", "Ordne die Aufgabe dem in DBeaver gezeigten Bereich zu.",
    [
      ["Objektrechte eines Kontos prüfen", "Privilegien"],
      ["Zeitpunkt und Ereignis eines Triggers ansehen", "Trigger-Eigenschaften"],
      ["Eine Datenbanksicherung einspielen", "Restore database"],
    ],
    "Die drei Dialoge betreffen Rechteverwaltung, Objektdefinition und die Wiederherstellung eines Datenbestands."),
];
