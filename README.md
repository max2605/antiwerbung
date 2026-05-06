# Antiwerbung Browser

Ein Electron-Prototyp fuer einen Browser, der beim Aufruf einer Seite standardmaessig nur Requests an den Ziel-Host erlaubt. Externe Tracker, Werbenetzwerke und CDNs werden dadurch auf Request-Ebene blockiert.

## Start

```powershell
npm install
npm start
```

## Pakete bauen

```powershell
npm run package
```

Der Build erzeugt vier Archive im Ordner `release/`:

- `Antiwerbung-Browser-windows-x64.zip`
- `Antiwerbung-Browser-windows-x64.7z`
- `Antiwerbung-Browser-ubuntu-x64.zip`
- `Antiwerbung-Browser-ubuntu-x64.7z`

Das Windows-Paket enthaelt `antiwerbung-browser.exe`. Das Ubuntu-Paket enthaelt `start-antiwerbung.sh` und die Linux-Binary `antiwerbung-browser`.

## Funktionsweise

- Standardmodus: nur der exakt aufgerufene Host wird geladen, zum Beispiel `website.tld`.
- Optionaler Subdomain-Modus: Subdomains derselben Basisdomain duerfen geladen werden, zum Beispiel `static.website.tld`.
- Blockliste: einzelne Subdomains koennen trotz Subdomain-Modus gesperrt werden, zum Beispiel `werbung.website.tld`.
- Geblockte Requests werden im Seitenpanel protokolliert.

Der Browser ersetzt keine vollstaendige Filterlisten-Loesung. Er verfolgt bewusst den strengeren Ansatz: Nur die Domain, die der Nutzer angefordert hat, darf Netzwerkdaten liefern.
