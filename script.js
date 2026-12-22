(() => {
  const currentInput = document.getElementById('current');
  const targetInput = document.getElementById('target');
  const tokensInput = document.getElementById('tokens');
  const winrateInput = document.getElementById('winrate');
  const gamesPerDayInput = document.getElementById('games-per-day');

  const rankButtons = Array.from(document.querySelectorAll('.rank-btn[data-rank]'));
  const starButtons = Array.from(document.querySelectorAll('.star-btn[data-star]'));
  const starPickerNote = document.getElementById('star-picker-note');

  const result = document.getElementById('result');
  const resultLabel = document.getElementById('result-label');
  const resultNumber = document.getElementById('result-number');
  const resultUnit = document.getElementById('result-unit');
  const resultNote = document.getElementById('result-note');
  const progressBar = document.getElementById('progress-bar');
  const progressPercent = document.getElementById('progress-percent');
  const progressCaption = document.getElementById('progress-caption');

  const tokensResult = document.getElementById('tokens-result');
  const tokensMain = document.getElementById('tokens-main');
  const tokensDetail = document.getElementById('tokens-detail');

  const winrateResult = document.getElementById('winrate-result');
  const winrateMain = document.getElementById('winrate-main');
  const winrateDetail = document.getElementById('winrate-detail');

  const timeResult = document.getElementById('time-result');
  const timeMain = document.getElementById('time-main');
  const timeDetail = document.getElementById('time-detail');

  const presetButtons = Array.from(document.querySelectorAll('.preset[data-target]'));

  const winrateHelpBtn = document.getElementById('winrate-help-btn');
  const winrateHelp = document.getElementById('winrate-help');
  const chartGrid = document.getElementById('chart-grid');
  const chartAxes = document.getElementById('chart-axes');
  const chartCurve = document.getElementById('chart-curve');
  const chartPoints = document.getElementById('chart-points');
  const chartLabels = document.getElementById('chart-labels');
  const chartExample = document.getElementById('chart-example');

  const MMR_PER_GAME = 25;
  const STORAGE_KEY_MMR = 'hltbdota2.currentMmr';

  // Rangos base (MMR) por medalla y estrella. Estrella 1-5.
  const RANK_BASE = {
    1: [0, 154, 308, 462, 616],      // Heraldo
    2: [770, 924, 1078, 1232, 1386],  // Guardián
    3: [1540, 1694, 1848, 2002, 2156],// Cruzado
    4: [2310, 2464, 2618, 2772, 2926],// Arconte
    5: [3080, 3234, 3388, 3542, 3696],// Leyenda
    6: [3850, 4004, 4158, 4312, 4466],// Ancestral
    7: [4620, 4820, 5020, 5220, 5420],// Divino
    8: [5620]                          // Inmortal
  };

  const RANK_NAMES = {
    1: 'Heraldo',
    2: 'Guardián',
    3: 'Cruzado',
    4: 'Arconte',
    5: 'Leyenda',
    6: 'Ancestral',
    7: 'Divino',
    8: 'Inmortal'
  };

  let selectedRank = null; // number 1-8
  let selectedStar = 1;    // number 1-5 (ignored for 8)

  // Evita que la ruedita del mouse cambie el valor de los inputs numéricos.
  [currentInput, targetInput, tokensInput, winrateInput, gamesPerDayInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('wheel', (e) => {
      if (document.activeElement === input) {
        e.preventDefault();
      }
    }, { passive: false });
  });

  function toNumber(input) {
    const raw = input.value.trim();
    if (raw === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  function saveCurrentMmr() {
    const raw = currentInput.value.trim();
    if (raw === '') {
      try { localStorage.removeItem(STORAGE_KEY_MMR); } catch (_) {}
      return;
    }
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 0) {
      try { localStorage.setItem(STORAGE_KEY_MMR, String(Math.round(n))); } catch (_) {}
    }
  }

  function loadCurrentMmr() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MMR);
      if (raw === null || raw === '') return;
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) {
        currentInput.value = String(Math.round(n));
      }
    } catch (_) {
      // localStorage puede no estar disponible; ignorar.
    }
  }

  function formatNum(n) {
    return Math.round(n).toLocaleString('es-ES');
  }

  function plural(n, one, many) {
    return n === 1 ? one : many;
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function mmrForSelection(rank, star) {
    const arr = RANK_BASE[rank];
    if (!arr) return null;
    if (rank === 8) return arr[0];
    const idx = clamp(star, 1, 5) - 1;
    return arr[idx];
  }

  function findSelectionByMMR(mmr) {
    for (const [rankStr, arr] of Object.entries(RANK_BASE)) {
      const rank = Number(rankStr);
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] === mmr) {
          return { rank: rank, star: rank === 8 ? 1 : i + 1 };
        }
      }
    }
    return null;
  }

  function updateRankUI() {
    rankButtons.forEach((btn) => {
      const rank = Number(btn.dataset.rank);
      const active = selectedRank === rank;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      // Actualiza la imagen para reflejar la estrella seleccionada (si aplica)
      const img = btn.querySelector('img');
      if (img) {
        if (rank === 8) {
          img.src = 'medals/SeasonalRankTop1.png';
        } else {
          const star = active ? selectedStar : 1;
          img.src = 'medals/SeasonalRank' + rank + '-' + star + '.png';
        }
      }
    });

    const isImmortal = selectedRank === 8;
    const hasRank = selectedRank !== null;

    starButtons.forEach((btn) => {
      const star = Number(btn.dataset.star);
      const active = hasRank && !isImmortal && selectedStar === star;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.disabled = !hasRank || isImmortal;
    });

    if (!hasRank) {
      starPickerNote.textContent = 'Elige una medalla';
    } else if (isImmortal) {
      starPickerNote.textContent = 'Inmortal no usa estrellas';
    } else {
      const mmr = mmrForSelection(selectedRank, selectedStar);
      starPickerNote.innerHTML = '<strong>' + RANK_NAMES[selectedRank] + ' ' + selectedStar + '</strong> · base ~' + formatNum(mmr) + ' MMR';
    }
  }

  function setSelection(rank, star, opts) {
    const options = opts || {};
    selectedRank = rank;
    selectedStar = rank === 8 ? 1 : clamp(star || 1, 1, 5);
    updateRankUI();
    if (options.syncInput) {
      const mmr = mmrForSelection(selectedRank, selectedStar);
      if (mmr !== null) currentInput.value = String(mmr);
    }
  }

  function clearSelection() {
    selectedRank = null;
    selectedStar = 1;
    updateRankUI();
  }

  function syncSelectionFromCurrent() {
    const current = toNumber(currentInput);
    if (current === null) {
      // Si el campo quedó vacío, deseleccionamos para evitar confusión.
      clearSelection();
      return;
    }
    const match = findSelectionByMMR(Math.round(current));
    if (match) {
      selectedRank = match.rank;
      selectedStar = match.star;
      updateRankUI();
    } else {
      // MMR manual que no coincide con un base exacto: quitamos la selección visual.
      clearSelection();
    }
  }

  function syncPresetState() {
    const target = toNumber(targetInput);
    presetButtons.forEach((btn) => {
      const value = Number(btn.dataset.target);
      btn.classList.toggle('active', target === value);
    });
  }

  function hideBlock(el, mainEl, detailEl) {
    el.classList.remove('visible');
    mainEl.textContent = '';
    mainEl.className = 'detail-main';
    detailEl.textContent = '';
  }

  function minGamesToReach(remaining, winratePercent) {
    // net por partida = 25 * (2*p - 1), p en 0..1
    const p = winratePercent / 100;
    const netPerGame = MMR_PER_GAME * (2 * p - 1);
    if (netPerGame <= 0) return Infinity;
    return Math.ceil(remaining / netPerGame);
  }

  function expectedGain(games, winratePercent) {
    const p = winratePercent / 100;
    return MMR_PER_GAME * games * (2 * p - 1);
  }

  function renderTokens(remaining, tokens, winrate) {
    if (tokens === null) {
      hideBlock(tokensResult, tokensMain, tokensDetail);
      return;
    }

    tokensResult.classList.add('visible');
    tokensMain.className = 'detail-main';
    const games = Math.max(0, Math.floor(tokens));

    if (remaining <= 0) {
      tokensMain.classList.add('positive');
      tokensMain.textContent = 'Ya alcanzaste la meta.';
      tokensDetail.textContent = games > 0
        ? 'Tienes ' + games + ' ' + plural(games, 'partida disponible', 'partidas disponibles') + '. Úsalas para subir más o para mantener el rango.'
        : 'No necesitas tokens para llegar.';
      return;
    }

    const minAllWins = Math.ceil(remaining / MMR_PER_GAME);

    if (games === 0) {
      tokensMain.classList.add('negative');
      tokensMain.innerHTML = 'Sin tokens disponibles.';
      tokensDetail.innerHTML = 'Te faltan <strong>' + formatNum(remaining) + ' MMR</strong>. Necesitas mínimo <strong>' + minAllWins + ' ' + plural(minAllWins, 'token', 'tokens') + '</strong> de cola de rol (ganando todas).';
      return;
    }

    // Victorias necesarias con N partidas (permitiendo derrotas)
    const winsNeeded = Math.ceil(remaining / (2 * MMR_PER_GAME) + games / 2);
    const lossesAllowed = games - winsNeeded;
    const winrateNeeded = (winsNeeded / games) * 100;
    const maxPossibleGain = games * MMR_PER_GAME;

    if (winsNeeded > games) {
      tokensMain.classList.add('negative');
      tokensMain.innerHTML = 'No alcanza con <span class="hl-danger">' + games + '</span> ' + plural(games, 'token', 'tokens') + '.';
      const deficit = remaining - maxPossibleGain;
      const extraNeeded = minAllWins - games;
      let detail = 'Aunque ganes las ' + games + ' ' + plural(games, 'partida', 'partidas') + ' (+' + formatNum(maxPossibleGain) + ' MMR), te faltarían <strong>' + formatNum(deficit) + ' MMR</strong>. ';
      detail += 'Necesitas mínimo <strong>' + minAllWins + ' tokens</strong> en total ganando todas (te faltan ' + extraNeeded + ' ' + plural(extraNeeded, 'token', 'tokens') + ').';
      if (winrate !== null && winrate > 50 && winrate <= 100) {
        const neededAtRate = minGamesToReach(remaining, winrate);
        if (Number.isFinite(neededAtRate)) {
          const wrStr = winrate % 1 === 0 ? winrate.toFixed(0) : winrate.toFixed(1);
          detail += ' Con un ' + wrStr + '% de winrate, necesitarías unas <strong>' + neededAtRate + ' partidas</strong>.';
        }
      }
      tokensDetail.innerHTML = detail;
      return;
    }

    // Posible con estos tokens
    const winrateStr = winrateNeeded % 1 === 0 ? winrateNeeded.toFixed(0) : winrateNeeded.toFixed(1);
    tokensMain.classList.add('positive');
    tokensMain.innerHTML = 'Necesitas <span class="hl">' + winrateStr + '%</span> de victorias';

    let detail = 'Con ' + games + ' ' + plural(games, 'partida', 'partidas') + ' debes ganar al menos <strong>' + winsNeeded + '</strong>.';
    if (lossesAllowed === 0) {
      detail += ' No puedes perder ninguna.';
    } else if (lossesAllowed === 1) {
      detail += ' Solo puedes perder 1.';
    } else {
      detail += ' Puedes perder hasta ' + lossesAllowed + '.';
    }

    // Si también dio winrate, mostrar resultado esperado con esos tokens
    if (winrate !== null && winrate >= 0 && winrate <= 100) {
      const gain = expectedGain(games, winrate);
      const roundedGain = Math.round(gain);
      const wrStr = winrate % 1 === 0 ? winrate.toFixed(0) : winrate.toFixed(1);
      if (gain >= remaining) {
        detail += ' A tu ' + wrStr + '% ganarías aprox. <strong>+' + formatNum(roundedGain) + ' MMR</strong> en esas partidas: te alcanzaría.';
      } else if (gain > 0) {
        detail += ' A tu ' + wrStr + '% ganarías aprox. <strong>+' + formatNum(roundedGain) + ' MMR</strong> en esas partidas: aún te faltarían ' + formatNum(Math.ceil(remaining - gain)) + '.';
      } else if (gain === 0) {
        detail += ' A tu ' + wrStr + '% quedarías más o menos igual (sin subida neta).';
      } else {
        detail += ' A tu ' + wrStr + '% perderías aprox. <strong>' + formatNum(roundedGain) + ' MMR</strong> en esas partidas.';
      }
    }

    tokensDetail.innerHTML = detail;
  }

  function renderWinrate(remaining, winrate, tokens) {
    if (winrate === null) {
      hideBlock(winrateResult, winrateMain, winrateDetail);
      return null;
    }

    winrateResult.classList.add('visible');
    winrateMain.className = 'detail-main';

    const wrStr = winrate % 1 === 0 ? winrate.toFixed(0) : winrate.toFixed(1);

    if (winrate < 0 || winrate > 100) {
      winrateMain.classList.add('negative');
      winrateMain.textContent = 'Winrate no válido.';
      winrateDetail.textContent = 'Ingresa un porcentaje entre 0 y 100.';
      return null;
    }

    if (remaining <= 0) {
      winrateMain.classList.add('positive');
      winrateMain.textContent = 'Ya alcanzaste la meta.';
      winrateDetail.textContent = 'Con ' + wrStr + '% de winrate seguirías subiendo. Mantén el ritmo.';
      return 0;
    }

    const minAllWins = Math.ceil(remaining / MMR_PER_GAME);

    if (winrate > 50) {
      const gamesNeeded = minGamesToReach(remaining, winrate);
      const winsApprox = Math.round(gamesNeeded * (winrate / 100));
      const lossesApprox = gamesNeeded - winsApprox;

      winrateMain.classList.add('positive');
      winrateMain.innerHTML = 'Necesitarías ~<span class="hl">' + formatNum(gamesNeeded) + '</span> ' + plural(gamesNeeded, 'partida', 'partidas');

      let detail = 'Con un ' + wrStr + '% de winrate, necesitarías unas <strong>' + formatNum(winsApprox) + ' victorias</strong> y <strong>' + formatNum(lossesApprox) + ' derrotas</strong> aproximadamente.';
      detail += ' Si ganas todas, sería un mínimo de <strong>' + minAllWins + ' ' + plural(minAllWins, 'partida', 'partidas') + '</strong>.';

      if (tokens !== null) {
        const games = Math.max(0, Math.floor(tokens));
        if (games > 0 && games < gamesNeeded) {
          const extra = gamesNeeded - games;
          detail += ' Con tus ' + games + ' tokens te faltarían unas <strong>' + formatNum(extra) + ' ' + plural(extra, 'partida más', 'partidas más') + '</strong>.';
        } else if (games >= gamesNeeded) {
          detail += ' Tus ' + games + ' tokens serían suficientes a ese ritmo.';
        }
      }

      winrateDetail.innerHTML = detail;
      return gamesNeeded;
    }

    if (winrate === 50) {
      winrateMain.classList.add('negative');
      winrateMain.innerHTML = 'Con <span class="hl-danger">50%</span> no subes MMR.';
      winrateDetail.innerHTML = 'Con 50% de winrate las victorias y derrotas se compensan, así que no hay subida neta. Necesitas estar por encima del 50%. Si ganas todas, sería un mínimo de <strong>' + minAllWins + ' ' + plural(minAllWins, 'partida', 'partidas') + '</strong>.';
      return null;
    }

    // < 50%
    winrateMain.classList.add('negative');
    winrateMain.innerHTML = 'Con <span class="hl-danger">' + wrStr + '%</span> perderías MMR.';
    winrateDetail.innerHTML = 'Con un ' + wrStr + '% de winrate no es posible alcanzar la meta, porque perderías más MMR del que ganas. Necesitas estar por encima del 50%. Si ganas todas, sería un mínimo de <strong>' + minAllWins + ' ' + plural(minAllWins, 'partida', 'partidas') + '</strong>.';
    return null;
  }

  function renderTime(remaining, gamesPerDay, winrate, gamesNeededAtWinrate) {
    if (gamesPerDay === null) {
      hideBlock(timeResult, timeMain, timeDetail);
      return;
    }

    timeResult.classList.add('visible');
    timeMain.className = 'detail-main';

    const perDay = Math.floor(gamesPerDay);

    if (!Number.isFinite(gamesPerDay) || perDay <= 0) {
      timeMain.classList.add('negative');
      timeMain.textContent = 'Cantidad no válida.';
      timeDetail.textContent = 'Ingresa cuántas partidas por día puedes jugar (1 o más).';
      return;
    }

    if (remaining <= 0) {
      timeMain.classList.add('positive');
      timeMain.textContent = 'Ya estás en la meta.';
      timeDetail.textContent = 'No necesitas más días para alcanzarla.';
      return;
    }

    const minAllWins = Math.ceil(remaining / MMR_PER_GAME);
    const daysAllWins = Math.ceil(minAllWins / perDay);

    // Si hay winrate válido > 50%, usamos esa estimación como principal.
    if (winrate !== null && winrate > 50 && Number.isFinite(gamesNeededAtWinrate)) {
      const days = Math.ceil(gamesNeededAtWinrate / perDay);
      const wrStr = winrate % 1 === 0 ? winrate.toFixed(0) : winrate.toFixed(1);
      timeMain.classList.add('positive');
      timeMain.innerHTML = '~<span class="hl">' + formatNum(days) + '</span> ' + plural(days, 'día', 'días');
      let detail = 'Jugando ' + perDay + ' ' + plural(perDay, 'partida', 'partidas') + ' por día a un ' + wrStr + '% de winrate, tardarías unas <strong>' + formatNum(gamesNeededAtWinrate) + ' partidas</strong> (~' + formatNum(days) + ' ' + plural(days, 'día', 'días') + ').';
      detail += ' Si ganaras todas, sería un mínimo de <strong>' + minAllWins + ' partidas</strong> (~' + formatNum(daysAllWins) + ' ' + plural(daysAllWins, 'día', 'días') + ').';
      timeDetail.innerHTML = detail;
      return;
    }

    // Sin winrate útil: mostrar el mínimo ganando todas.
    timeMain.classList.add('positive');
    timeMain.innerHTML = '~<span class="hl">' + formatNum(daysAllWins) + '</span> ' + plural(daysAllWins, 'día', 'días') + ' <span style="color:#9aa8b3;font-weight:600;">(ganando todas)</span>';
    let detail = 'Jugando ' + perDay + ' ' + plural(perDay, 'partida', 'partidas') + ' por día y ganando todas, necesitarías <strong>' + minAllWins + ' ' + plural(minAllWins, 'partida', 'partidas') + '</strong> (~' + formatNum(daysAllWins) + ' ' + plural(daysAllWins, 'día', 'días') + ').';
    if (winrate !== null && winrate <= 50) {
      detail += ' Con un winrate de 50% o menos no hay subida neta, por eso se muestra el mínimo ganando todas.';
    } else {
      detail += ' Si pones tu % de winrate, te doy una estimación más realista.';
    }
    timeDetail.innerHTML = detail;
  }

  function renderWinrateChart() {
    if (!chartCurve || !chartGrid || !chartAxes || !chartPoints || !chartLabels || !chartExample) return;

    // Usamos el MMR restante real si existe; si no, 1000 como ejemplo claro.
    const current = toNumber(currentInput);
    const target = toNumber(targetInput);
    let remaining = 1000;
    let usingExample = true;
    if (current !== null && target !== null && target > 0) {
      const r = target - Math.max(0, current);
      if (r > 0) {
        remaining = r;
        usingExample = false;
      }
    }

    const wrMin = 50.5;
    const wrMax = 65;
    const margin = { left: 58, right: 24, top: 22, bottom: 40 };
    const w = 520;
    const h = 280;
    const iw = w - margin.left - margin.right;
    const ih = h - margin.top - margin.bottom;

    function gamesForWr(wr) {
      const p = wr / 100;
      const net = MMR_PER_GAME * (2 * p - 1);
      if (net <= 0) return Infinity;
      return remaining / net;
    }

    // Rango Y basado en el extremo izquierdo visible (50.5%)
    const yMax = Math.min(gamesForWr(wrMin), 6000); // cap visual
    const yMin = 0;

    function xForWr(wr) {
      return margin.left + ((wr - wrMin) / (wrMax - wrMin)) * iw;
    }
    function yForGames(g) {
      const gg = Math.max(yMin, Math.min(yMax, g));
      return margin.top + ih - ((gg - yMin) / (yMax - yMin)) * ih;
    }

    // Grid horizontal
    const yTicks = 5;
    let grid = '';
    for (let i = 0; i <= yTicks; i++) {
      const val = (yMax / yTicks) * i;
      const y = yForGames(val);
      grid += '<line x1="' + margin.left + '" y1="' + y.toFixed(1) + '" x2="' + (w - margin.right) + '" y2="' + y.toFixed(1) + '" stroke="#26323b" stroke-width="1" />';
      const label = val >= 1000 ? (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1) + 'k' : String(Math.round(val));
      grid += '<text x="' + (margin.left - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#9aa7b1" font-family="Radiance,Georgia,serif">' + label + '</text>';
    }
    chartGrid.innerHTML = grid;

    // Ejes y ticks X
    let axes = '';
    axes += '<line x1="' + margin.left + '" y1="' + margin.top + '" x2="' + margin.left + '" y2="' + (h - margin.bottom) + '" stroke="#5d7182" stroke-width="1" />';
    axes += '<line x1="' + margin.left + '" y1="' + (h - margin.bottom) + '" x2="' + (w - margin.right) + '" y2="' + (h - margin.bottom) + '" stroke="#5d7182" stroke-width="1" />';
    for (let wr = 51; wr <= 65; wr += 1) {
      const x = xForWr(wr);
      const major = wr % 2 === 1;
      axes += '<line x1="' + x.toFixed(1) + '" y1="' + (h - margin.bottom) + '" x2="' + x.toFixed(1) + '" y2="' + (h - margin.bottom + (major ? 5 : 3)) + '" stroke="#7d8d9a" stroke-width="1" />';
      if (major) {
        axes += '<text x="' + x.toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="11" fill="#9aa7b1" font-family="Radiance,Georgia,serif">' + wr + '%</text>';
      }
    }
    axes += '<text x="' + (margin.left + iw / 2) + '" y="' + (h - 2) + '" text-anchor="middle" font-size="11" fill="#9aa7b1" font-family="Radiance,Georgia,serif">Winrate</text>';
    axes += '<text x="14" y="' + (margin.top + ih / 2) + '" text-anchor="middle" font-size="11" fill="#9aa7b1" font-family="Radiance,Georgia,serif" transform="rotate(-90 14 ' + (margin.top + ih / 2) + ')">Partidas</text>';
    chartAxes.innerHTML = axes;

    // Curva
    let d = '';
    let started = false;
    for (let wr = wrMin; wr <= wrMax; wr += 0.25) {
      const g = gamesForWr(wr);
      if (!Number.isFinite(g)) continue;
      const x = xForWr(wr);
      const y = yForGames(g);
      if (!started) {
        d += 'M ' + x.toFixed(1) + ' ' + y.toFixed(1);
        started = true;
      } else {
        d += ' L ' + x.toFixed(1) + ' ' + y.toFixed(1);
      }
    }
    chartCurve.setAttribute('d', d);

    // Puntos de ejemplo
    const exampleWrs = [51, 52, 53, 54, 60];
    // Posiciones manuales para que cada etiqueta quede cerca de su punto sin pisarse.
    const labelPos = {
      51: { anchor: 'start', dx: 4, dy: -10 },
      52: { anchor: 'start', dx: 4, dy: -10 },
      53: { anchor: 'start', dx: 4, dy: -10 },
      54: { anchor: 'start', dx: 4, dy: -10 },
      60: { anchor: 'end', dx: -10, dy: -12 }
    };
    let pts = '';
    let lbls = '';
    exampleWrs.forEach((wr) => {
      const g = gamesForWr(wr);
      if (!Number.isFinite(g) || g > yMax * 1.05) return;
      const x = xForWr(wr);
      const y = yForGames(g);
      pts += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.5" fill="#bfdcf3" stroke="#5f8db0" stroke-width="1" />';

      const label = wr + '%: ' + formatNum(Math.ceil(g));
      const pos = labelPos[wr] || { anchor: 'start', dx: 8, dy: -10 };
      const lx = x + pos.dx;
      const ly = y + pos.dy;
      // Sombra sutil para legibilidad sobre la curva/grilla
      lbls += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + pos.anchor + '" font-size="11" fill="#11161a" stroke="#11161a" stroke-width="3" paint-order="stroke" font-family="Radiance,Georgia,serif">' + label + '</text>';
      lbls += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + pos.anchor + '" font-size="11" fill="#e2eef9" font-family="Radiance,Georgia,serif">' + label + '</text>';
    });
    chartPoints.innerHTML = pts;
    chartLabels.innerHTML = lbls;

    // Texto ejemplo
    const g51 = Math.ceil(gamesForWr(51));
    const g52 = Math.ceil(gamesForWr(52));
    const g55 = Math.ceil(gamesForWr(55));
    const g60 = Math.ceil(gamesForWr(60));
    const prefix = usingExample
      ? 'Ejemplo con <strong>' + formatNum(remaining) + ' MMR</strong>: '
      : 'Con tu meta actual (<strong>' + formatNum(remaining) + ' MMR</strong>): ';
    chartExample.innerHTML = prefix
      + 'al 51% necesitas ~<strong>' + formatNum(g51) + '</strong> partidas, al 52% ~<strong>' + formatNum(g52) + '</strong>, al 55% ~<strong>' + formatNum(g55) + '</strong>, al 60% ~<strong>' + formatNum(g60) + '</strong>. El salto grande está cerca del 50%.';
  }

  function render() {
    const current = toNumber(currentInput);
    const target = toNumber(targetInput);
    const tokens = toNumber(tokensInput);
    const winrate = toNumber(winrateInput);
    const gamesPerDay = toNumber(gamesPerDayInput);

    syncPresetState();
    result.classList.remove('is-immortal', 'is-close');

    if (target === null || target <= 0) {
      resultLabel.textContent = 'Falta un dato';
      resultNumber.textContent = '—';
      resultUnit.textContent = '';
      resultNote.textContent = 'Define un MMR objetivo válido (Inmortal o el MMR de tu amigo).';
      progressBar.style.width = '0%';
      progressPercent.textContent = '0%';
      progressCaption.textContent = 'del camino';
      hideBlock(tokensResult, tokensMain, tokensDetail);
      hideBlock(winrateResult, winrateMain, winrateDetail);
      hideBlock(timeResult, timeMain, timeDetail);
      return;
    }

    if (current === null) {
      resultLabel.textContent = 'Te faltan';
      resultNumber.textContent = '—';
      resultUnit.textContent = 'MMR';
      resultNote.textContent = 'Escribe tu MMR o elige tu medalla para ver el cálculo.';
      progressBar.style.width = '0%';
      progressPercent.textContent = '0%';
      progressCaption.textContent = 'meta: ' + formatNum(target) + ' MMR';
      hideBlock(tokensResult, tokensMain, tokensDetail);
      hideBlock(winrateResult, winrateMain, winrateDetail);
      hideBlock(timeResult, timeMain, timeDetail);
      return;
    }

    const safeCurrent = Math.max(0, current);
    const remaining = target - safeCurrent;
    const progress = clamp((safeCurrent / target) * 100, 0, 100);
    const progressText = progress >= 100 ? '100%' : progress.toFixed(1).replace('.0', '') + '%';

    progressBar.style.width = progress + '%';
    progressPercent.textContent = progressText;
    progressCaption.textContent = 'meta: ' + formatNum(target) + ' MMR';

    if (remaining <= 0) {
      result.classList.add('is-immortal');
      resultLabel.textContent = 'Meta alcanzada';
      resultNumber.textContent = formatNum(safeCurrent);
      resultUnit.textContent = 'MMR';
      const extra = Math.abs(remaining);
      resultNote.textContent = extra === 0
        ? 'Estás justo en ' + formatNum(target) + ' MMR. Ahora toca mantenerlo.'
        : 'Estás ' + formatNum(extra) + ' MMR por encima del objetivo (' + formatNum(target) + ').';
      renderTokens(remaining, tokens, winrate);
      const gamesNeededAtWinrate = renderWinrate(remaining, winrate, tokens);
      renderTime(remaining, gamesPerDay, winrate, gamesNeededAtWinrate);
      return;
    }

    resultLabel.textContent = 'Te faltan';
    resultNumber.textContent = formatNum(remaining);
    resultUnit.textContent = 'MMR';

    const minAllWins = Math.ceil(remaining / MMR_PER_GAME);
    resultNote.textContent = 'Mínimo ' + minAllWins + ' ' + plural(minAllWins, 'victoria seguida', 'victorias seguidas') + ' (ganando todas, +' + MMR_PER_GAME + ' por partida).';

    renderTokens(remaining, tokens, winrate);
    const gamesNeededAtWinrate = renderWinrate(remaining, winrate, tokens);
    renderTime(remaining, gamesPerDay, winrate, gamesNeededAtWinrate);
    if (winrateHelpBtn && winrateHelpBtn.getAttribute('aria-expanded') === 'true') {
      renderWinrateChart();
    }
  }

  // Eventos: presets de objetivo
  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      targetInput.value = btn.dataset.target;
      render();
      targetInput.focus();
    });
  });

  // Toggle ayuda winrate
  if (winrateHelpBtn && winrateHelp) {
    winrateHelpBtn.addEventListener('click', () => {
      const expanded = winrateHelpBtn.getAttribute('aria-expanded') === 'true';
      winrateHelpBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      winrateHelp.hidden = expanded;
      if (!expanded) {
        renderWinrateChart();
      }
    });
  }

  // Eventos: medallas
  rankButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rank = Number(btn.dataset.rank);
      if (selectedRank === rank) {
        // toggle off
        clearSelection();
        currentInput.value = '';
        saveCurrentMmr();
        render();
        return;
      }
      const star = rank === 8 ? 1 : (selectedRank === 8 ? 1 : selectedStar);
      setSelection(rank, star, { syncInput: true });
      saveCurrentMmr();
      render();
    });
  });

  // Eventos: estrellas
  starButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (selectedRank === null || selectedRank === 8) return;
      const star = Number(btn.dataset.star);
      setSelection(selectedRank, star, { syncInput: true });
      saveCurrentMmr();
      render();
    });
  });

  // Eventos: inputs
  currentInput.addEventListener('input', () => {
    syncSelectionFromCurrent();
    saveCurrentMmr();
    render();
  });
  targetInput.addEventListener('input', render);
  tokensInput.addEventListener('input', render);
  winrateInput.addEventListener('input', render);
  gamesPerDayInput.addEventListener('input', render);

  loadCurrentMmr();
  syncSelectionFromCurrent();
  render();
})();
