# Wild Area CP (Wear OS)

App para Galaxy Watch con el CP máximo (100% IV) de cada Pokémon del **GO Wild Area Global 2026** (14–15 nov).
Una pantalla por Pokémon; el bisel (o deslizar) pasa de pantalla.

| Sección | Nivel sin clima | Nivel potenciado |
|---|---|---|
| Salvajes (horas Acero/Dragón), Mighty, Incienso | 30 | 35 |
| Raids | 20 | 25 |
| Max Battle, huevos | 20 | — |

## Regenerar datos
`node tools/generate.js` — lee los stats del cache de `../pokemon-go-api` y baja los íconos.
La lista del evento está en `SECTIONS` dentro del script (fuente: Leek Duck).

## Instalar en el reloj
Reloj: Ajustes → Opciones de desarrollador → *Depuración ADB* + *Depurar por Wi-Fi*.
```powershell
.\install-wear.ps1 -WatchAddress 192.168.1.42:5555 -Build
# si el reloj usa código de vinculación:
.\install-wear.ps1 -PairAddress IP:PUERTO_PAIR -PairCode 123456 -WatchAddress IP:PUERTO -Build
```
