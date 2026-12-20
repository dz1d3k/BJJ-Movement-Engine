# Groundwork Motion Lab — POC

Samodzielny prototyp sceny BJJ. Otwórz `index.html` w nowoczesnej przeglądarce — projekt nie wymaga instalacji, serwera ani pobierania bibliotek.

## Co można sprawdzić

- Dwóch zawodników w pozycji closed guard: niebieski na dole, czerwony klęczący u góry, a stopy niebieskiego dochodzą do bioder przeciwnika.
- 15 animowanych sekwencji: dotychczasowe techniki solo oraz trzy kombinacje z materiałów wideo (sweep-feint → armbar, armbar → trójkąt i toreando → knee-on-belly), a także prosty No-Gi John Wayne sweep z półgardy. Źródła można otwierać w panelu sekwencji.
- Ruch 18 punktów szkieletu na zawodnika: głowa, szyja, klatka, miednica, barki, łokcie, dłonie, biodra, kolana, kostki i stopy. Długości 17 segmentów są zachowywane, zgięcia łokci i kolan ograniczone do 15–175°, a wspólna korekta wysokości chroni przed przenikaniem stawów przez matę.
- Obrót i przybliżenie widoku, suwak animacji, tempo oraz regulacja zakresu ruchu. Można ukryć znaczniki stawów i wrócić do gardy.
- Automatyczne kadrowanie aktywnej sekwencji po zmianie ruchu, obrocie kamery i zmianie rozmiaru okna.
- Opisy etapów i wskazówki do każdej sekwencji, z odnośnikami do klipów źródłowych trzech kombinacji.

## Sterowanie

- Wybierz sekwencję z listy po lewej.
- Przeciągnij scenę, aby obrócić kamerę; użyj kółka myszy, by zmienić zoom.
- Przyciskiem pauzy i suwakiem steruj odtwarzaniem; wybierz tempo w prawym menu.
- „Zakres ruchu” skaluje odchylenie od pozycji startowej.

## Zakres techniczny

To kinematyczny proof of concept: ręcznie przygotowane pozycje kluczowe szkieletu są interpolowane w czasie. Kierunek każdego segmentu obraca się po łuku sferycznym, po czym szkielet jest dopasowywany do długości kości i ograniczeń zgięcia, a następnie rysowany w perspektywie na Canvas. Korekta położenia pary pilnuje kontaktu: najbliższe punkty szkieletów pozostają w odległości do 0,25 jednostki, przy zachowaniu kształtu każdego szkieletu. Wspólna korekta wysokości przesuwa obu zawodników minimalnie, gdy któryś staw przejdzie pod matę. Pokazuje artykulację i organizację sekwencji bez zewnętrznych bibliotek. Nie zawiera jeszcze solvera fizyki, pełnego wykrywania kolizji powierzchni ciała, mięśni, chwytów ograniczających ruch ani automatycznego generowania technik. Kolejny etap może przenieść szkielet i animacje do Three.js/Unity/Unreal oraz dodać trwałe ograniczenia kontaktu i fizykę.

## Kontrola działania

```sh
node --check app.js
node verify.js
```

Test `verify.js` sprawdza wszystkie 15 sekwencji: kontakt punktów szkieletów przy zakresach 35%, 100% i 125%, długości segmentów, limity zgięcia, wysokość nad matą, kadrowanie oraz ciągłość ruchu w krokach co 1% animacji. Weryfikuje też sterowanie, obrót kamery, zoom i mały widok mobilny. Renderer Canvas jest w teście uruchamiany z atrapą kontekstu, dlatego test potwierdza logikę projekcji i sterowania, ale nie zastępuje wizualnego przeglądu w prawdziwej przeglądarce.

