# Camino a Inmortal

Web mínima y estática para calcular cuánto MMR te falta para llegar a **Inmortal** en Dota 2, o para alcanzar a un amigo.

## Qué hace

- Ingresas tu MMR actual, o eliges tu **medalla** (Heraldo a Inmortal) y sus **estrellas** (1-5) si no lo recuerdas.
- Pones tu objetivo: el umbral de Inmortal o el MMR de un amigo.
- Te muestra el MMR faltante, el progreso y el mínimo de victorias seguidas (ganando todas).
- Si indicas cuántos **tokens de cola de rol** te quedan, calcula el **% de victorias** que necesitas para llegar con esas partidas. Si no te alcanzan, te dice **cuántos tokens mínimos** necesitas ganando todas.
- Si indicas tu **% de victorias estimado** (ej. 52%), calcula **cuántas partidas** deberías jugar aprox. para llegar a la meta a ese ritmo.
- Si indicas cuántas **partidas por día** juegas, estima en **cuántos días** llegarías.

Todo corre en el navegador. No hay backend ni se guardan datos. El cálculo asume ±25 MMR por partida (aproximación). Los rangos de medalla son de referencia (pueden variar con el tiempo/temporada). Imágenes de medallas desde [Liquipedia](https://liquipedia.net/dota2/Matchmaking/Seasonal_Rankings) (Valve), guardadas localmente en `medals/`.

## Uso local

Abre `index.html` en tu navegador. Eso es todo.

## Subirlo a GitHub y publicarlo (GitHub Pages)

1. Crea un repositorio en GitHub (por ejemplo `howlongtobeatdota2`).
2. En esta carpeta, inicializa git y sube los archivos:

```bash
git init
git add .
git commit -m "Initial commit: camino a inmortal"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/howlongtobeatdota2.git
git push -u origin main
```

3. En GitHub: **Settings → Pages → Build and deployment**.
4. En "Source" elige **Deploy from a branch**, selecciona `main` y la carpeta `/ (root)`.
5. Guarda. En unos minutos tu web quedará publicada en una URL tipo:
   `https://TU_USUARIO.github.io/howlongtobeatdota2/`

## Nota

Los umbrales de Immortal no son fijos: dependen de la región y cambian con el tiempo. Por eso la app permite editar el umbral manualmente.
