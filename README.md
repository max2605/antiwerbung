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

## Downloads

Fertige Pakete stehen unter [GitHub Releases](https://github.com/max2605/antiwerbung/releases) bereit.

Release `v0.1.0` enthaelt:

- Windows: `Antiwerbung-Browser-windows-x64.zip` oder `Antiwerbung-Browser-windows-x64.7z`
- Ubuntu/Linux: `Antiwerbung-Browser-ubuntu-x64.zip` oder `Antiwerbung-Browser-ubuntu-x64.7z`

Die Windows-Archive enthalten `antiwerbung-browser.exe`. Die Ubuntu-Archive enthalten `start-antiwerbung.sh` und `antiwerbung-browser`.

Die `.exe` und `.sh` werden nicht einzeln verteilt, weil die Anwendung die restlichen Electron-Dateien aus dem jeweiligen Archiv zum Starten braucht.

## Lizenz

Dieses Projekt ist unter der MIT License veroeffentlicht, siehe `LICENSE`.

In den entpackten Release-Paketen liegt die Projektlizenz zusaetzlich als `LICENSE-ANTIWERBUNG.txt`, damit sie neben den Electron/Chromium-Lizenzdateien eindeutig erkennbar ist.

Die Dateien `LICENSE` und `LICENSES.chromium.html` im entpackten Paket stammen von Electron/Chromium. Darin koennen weitere permissive Drittanbieter-Lizenzen wie Apache-2.0, BSD, ISC oder MIT aufgefuehrt sein. Diese Drittanbieter-Lizenzen aendern die Lizenz dieses Projekts nicht.

## Funktionsweise

- Standardmodus: nur der exakt aufgerufene Host wird geladen, zum Beispiel `website.tld`.
- Optionaler Subdomain-Modus: Subdomains derselben Basisdomain duerfen geladen werden, zum Beispiel `static.website.tld`.
- Blockliste: einzelne Subdomains koennen trotz Subdomain-Modus gesperrt werden, zum Beispiel `werbung.website.tld`.
- Geblockte Requests werden im Seitenpanel protokolliert.

Der Browser ersetzt keine vollstaendige Filterlisten-Loesung. Er verfolgt bewusst den strengeren Ansatz: Nur die Domain, die der Nutzer angefordert hat, darf Netzwerkdaten liefern.
