# FejVesztve

A FejVesztve egy böngészős autóverseny egy 4,2 km-es éjszakai pályán.

## Játék indítása

1. Nyisd meg a [játékot](https://drrakoss.github.io/FejVesztve/) a böngésződben.
2. Hagyd kiválasztva a **Billentyűzet** módot, és kattints a **Rajt** gombra.

| Billentyű | Funkció |
| --- | --- |
| WASD vagy nyilak | Gáz, fék (megállás után hátramenet) és kormányzás |
| Shift | Nitró |
| Szóköz | Kézifék – ezzel indíthatsz driftet |
| P | Szünet; innen nyitható meg a fotómód |
| R | Új verseny |

A **Kamera** módhoz engedélyezd a kamera használatát a böngészőben, majd nézz egyenesen előre, és kattints a **Középállás** gombra. A fejmozgással kormányzol, a szád kinyitásával pedig bekapcsolod a nitrót. A kamera HTTPS-en vagy `localhost` címen használható.

Baráti versenyben és közös városban a **Kamera be** gombbal megoszthatod a webkamerád képét: az autód motorháztetőjén és hátsó szárnyán lévő tévén a többiek látják az arcodat. Alapból ki van kapcsolva, és leáll, ha elhagyod a lapot.

A közös városban legfeljebb 15-en autózhattok együtt. A házigazda a **Parti kör** gombbal 90 másodperces Forró krumpli kört indít: mindenki egy véletlenszerű park arénájába kerül, amelyet fal vesz körül. Néhány autón bomba ketyeg; ütközz neki valakinek, hogy továbbadd. A kör végén az kapja a legtöbb partipontot (3, 2, 1), aki a legkevesebbszer robbant fel. Ha a győztes bekapcsolta a kameráját, a képe mindenkinél nagyban jelenik meg a dobogón. Utána a fal eltűnik, és mindenki onnan autózik tovább.

## Helyi futtatás

Python 3 szükséges. A projekt mappájában futtasd:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Nyisd meg a [http://localhost:8000](http://localhost:8000) címet.
