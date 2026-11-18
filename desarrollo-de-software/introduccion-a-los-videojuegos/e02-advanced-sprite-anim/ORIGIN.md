# Origen y licencia de los recursos

| Recurso | Ruta | Origen | Licencia |
|---|---|---|---|
| Sprites del jugador | `src/main/resources/sprites/gold/` | PENDIENTE: origen/licencia | PENDIENTE: origen/licencia |
| Sprites de los NPC | `src/main/resources/sprites/npc1/` … `npc6/` | PENDIENTE: origen/licencia | PENDIENTE: origen/licencia |
| Tileset del mapa | `src/main/resources/tiles/tileset.png` | PENDIENTE: origen/licencia | PENDIENTE: origen/licencia |
| Tileset alternativo (sin usar) | `src/main/resources/tiles/tileset_b.png` | PENDIENTE: origen/licencia | PENDIENTE: origen/licencia |
| Efecto de choque | `src/main/resources/audio/bump.wav` | Sintetizado para este proyecto | PENDIENTE: licencia |
| Música de fondo | `src/main/resources/audio/dp-league.wav` | PENDIENTE: origen | **Con copyright** |

## Música

`dp-league.wav` es música con copyright. No se puede redistribuir, así que **no se sube al repositorio**: está en `.gitignore` y se ha quitado del índice de git (la copia local sigue en disco). Para oírla, cada persona tiene que poner su propia copia en `src/main/resources/audio/dp-league.wav`. Sin ella, el juego arranca igual y sin música.

Ojo: el archivo sigue en los commits anteriores a este cambio. Si el repositorio se publica, hay que reescribir el historial para quitarlo de ahí.
