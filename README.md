# Antiwerbung Browser

Ein Electron-Prototyp fuer einen Browser, der beim Aufruf einer Seite standardmaessig nur Requests an den Ziel-Host erlaubt. Externe Tracker, Werbenetzwerke und CDNs werden dadurch auf Request-Ebene blockiert.

## Start

```powershell
npm install
npm start
```

## Funktionsweise

- Standardmodus: nur der exakt aufgerufene Host wird geladen, zum Beispiel `golem.de`.
- Optionaler Subdomain-Modus: Subdomains derselben Basisdomain duerfen geladen werden, zum Beispiel `static.golem.de`.
- Blockliste: einzelne Subdomains koennen trotz Subdomain-Modus gesperrt werden, zum Beispiel `werbung.golem.de`.
- Geblockte Requests werden im Seitenpanel protokolliert.

Der Browser ersetzt keine vollstaendige Filterlisten-Loesung. Er verfolgt bewusst den strengeren Ansatz: Nur die Domain, die der Nutzer angefordert hat, darf Netzwerkdaten liefern.
