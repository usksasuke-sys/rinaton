(function () {
  const DATA = window.CHAPTERS;
  const puzzles = window.PUZZLES || [];
  const app = document.getElementById("app");
  const byId = {};
  puzzles.forEach((puzzle) => {
    byId[puzzle.id] = puzzle;
  });

  const state = {
    screen: "title",
    chapter: 0,
    introSeen: {},
    endingDone: false,
    progress: {},
    foundCoins: {},
    spent: 0,
    talk: [],
    talkIndex: 0,
    talkNext: "map",
    placeId: null,
    puzzleId: null,
    pick: null,
    draft: "",
    notice: "",
    modal: null,
    explainNext: false
  };

  function freshProgress() {
    const progress = {};
    puzzles.forEach((puzzle) => {
      progress[puzzle.id] = { hints: 0, solved: false };
    });
    return progress;
  }

  function load() {
    state.progress = freshProgress();
    state.foundCoins = {};
    state.spent = 0;
    state.introSeen = {};
    state.chapter = 0;
    state.endingDone = false;
    try {
      const raw = localStorage.getItem(DATA.saveKey);
      if (!raw) return false;
      const data = JSON.parse(raw);
      state.chapter = Math.max(0, Math.min(9, Number(data.chapter) || 0));
      state.endingDone = !!data.endingDone;
      state.spent = Math.max(0, Number(data.spent) || 0);
      state.introSeen = data.introSeen || {};
      Object.keys(data.foundCoins || {}).forEach((id) => {
        if (data.foundCoins[id]) state.foundCoins[id] = true;
      });
      puzzles.forEach((puzzle) => {
        const saved = data.progress && data.progress[puzzle.id];
        if (!saved) return;
        state.progress[puzzle.id] = {
          hints: Math.max(0, Math.min(3, Number(saved.hints) || 0)),
          solved: !!saved.solved
        };
      });
      return true;
    } catch (err) {
      return false;
    }
  }

  function save() {
    localStorage.setItem(DATA.saveKey, JSON.stringify({
      chapter: state.chapter,
      endingDone: state.endingDone,
      introSeen: state.introSeen,
      spent: state.spent,
      foundCoins: state.foundCoins,
      progress: state.progress
    }));
  }

  function hasSave() {
    return !!localStorage.getItem(DATA.saveKey);
  }

  function chapterNow() {
    return DATA.chapters[state.chapter];
  }

  function wallet() {
    const solved = puzzles.filter((puzzle) => state.progress[puzzle.id] && state.progress[puzzle.id].solved).length;
    return Math.max(0, solved - state.spent);
  }

  function stars() {
    return puzzles.reduce((sum, puzzle) => {
      const item = state.progress[puzzle.id];
      if (!item || !item.solved) return sum;
      return sum + (3 - item.hints);
    }, 0);
  }

  function starText(count) {
    return "★".repeat(count) + "☆".repeat(Math.max(0, 3 - count));
  }

  function requiredOf(chapter) {
    return puzzles.filter((puzzle) => puzzle.chapter === chapter && puzzle.required);
  }

  function chapterClear(chapter) {
    return requiredOf(chapter).every((puzzle) => state.progress[puzzle.id].solved);
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  function normNumber(value) {
    return String(value)
      .trim()
      .replace(/です$/, "")
      .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
      .replace(/[円日合本回人匹個分、,，\s]/g, "");
  }

  function normWord(value) {
    return String(value).trim().replace(/です$/, "").replace(/[\s。．.、]/g, "");
  }

  function answerMatches(puzzle, raw) {
    if (puzzle.kind === "choice") return raw === puzzle.answer;
    if (puzzle.kind === "word") return puzzle.answer.indexOf(normWord(raw)) !== -1;
    return normNumber(raw) === puzzle.answer;
  }

  function reveal(puzzle) {
    if (puzzle.kind === "choice") {
      const found = puzzle.choices.find((item) => item.id === puzzle.answer);
      return found ? found.label : puzzle.answer;
    }
    if (puzzle.kind === "word") return puzzle.answer[0];
    return puzzle.answer;
  }

  let audioCtx = null;

  function chime() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    [523.25, 659.25].forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02 + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38 + index * 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + index * 0.08);
      osc.stop(now + 0.46 + index * 0.08);
    });
  }

  const chapterScenes = ["bridge", "manor", "bakery", "road", "alley", "inn", "fork", "park", "watch", "belfry"];
  const nightScenes = { alley: true, inn: true, fork: true, park: true, watch: true, belfry: true };
  const portraits = {
    rinaton: "img/portraits/rinaton.jpg",
    mio: "img/portraits/mio.jpg",
    letter: "img/portraits/letter.jpg",
    "橋番のクニ": "img/portraits/kuni.jpg",
    "アオイ": "img/portraits/aoi.jpg",
    "ウメ": "img/portraits/ume.jpg",
    "ロウ": "img/portraits/rou.jpg",
    "アキ": "img/portraits/aki.jpg",
    "セトの使い": "img/portraits/seto.jpg"
  };

  function portrait(line) {
    const src = line.face === "villager" ? portraits[line.name] : portraits[line.face];
    return `<img class="face" src="${src || portraits.letter}?v=2" alt="">`;
  }

  function scene(id, label) {
    const dim = state.chapter >= 4 && !nightScenes[id] ? " scene-day" : "";
    return `<img class="scene${dim}" src="img/places/${id}.jpg?v=2" alt="${esc(label)}">`;
  }

  function clockArt(clock) {
    const hour = clock.h % 12;
    const minute = clock.m;
    const minuteAngle = minute * 6 * Math.PI / 180;
    const hourAngle = (hour * 30 + minute * 0.5) * Math.PI / 180;
    const mx = (100 + Math.sin(minuteAngle) * 58).toFixed(1);
    const my = (100 - Math.cos(minuteAngle) * 58).toFixed(1);
    const hx = (100 + Math.sin(hourAngle) * 40).toFixed(1);
    const hy = (100 - Math.cos(hourAngle) * 40).toFixed(1);
    let numbers = "";
    for (let n = 1; n <= 12; n += 1) {
      const rad = n * 30 * Math.PI / 180;
      const x = 100 + Math.sin(rad) * 64;
      const y = 100 - Math.cos(rad) * 64;
      numbers += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="15" fill="#1e2a30">${n}</text>`;
    }
    return `<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="時計"><circle cx="100" cy="100" r="92" fill="#f7f1e6" stroke="#1d3e66" stroke-width="8"/>${numbers}<line x1="100" y1="100" x2="${mx}" y2="${my}" stroke="#243038" stroke-width="4" stroke-linecap="round"/><line x1="100" y1="100" x2="${hx}" y2="${hy}" stroke="#1d3e66" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="100" r="5" fill="#e4a23a"/></svg>`;
  }

  const puzzleArtNames = {
    "011": "clock",
    "025": "dog",
    "039": "rabbits",
    "053": "alley",
    "067": "will",
    "081": "signs",
    "095": "steps",
    "109": "three",
    "122": "bell"
  };
  const puzzleArtPrefixes = [
    ["値引", "discount"],
    ["握手", "handshake"],
    ["瓶", "bottle"],
    ["年齢", "ages"],
    ["道", "road"],
    ["和", "sum"],
    ["日", "day"],
    ["仕事", "work"],
    ["杭", "fence"],
    ["並び", "sequence"],
    ["油", "oil"],
    ["パン", "bread"],
    ["二桁", "digits"]
  ];

  function puzzleArt(puzzle) {
    if (puzzle.method) return "";
    if (puzzleArtNames[puzzle.id]) return puzzleArtNames[puzzle.id];
    if (puzzle.title.includes("うさぎ")) return "rabbits";
    const found = puzzleArtPrefixes.find(([prefix]) => puzzle.title.startsWith(prefix));
    return found ? found[1] : "";
  }

  function puzzlePicture(puzzle) {
    if (puzzle.method) {
      return `<img class="puzzle-picture" src="img/places/${esc(puzzle.location)}.jpg?v=2" alt="${esc(puzzle.title)}">`;
    }
    const art = puzzleArt(puzzle);
    return art ? `<img class="puzzle-picture" src="img/explain-art/${art}.jpg?v=4" alt="${esc(puzzle.title)}">` : "";
  }

  function puzzleVisual(puzzle) {
    if (puzzle.visual === "clock") return `<div class="clock-wrap">${clockArt(puzzle.clock)}</div>`;
    if (puzzle.visual === "doors") {
      return `<div class="doors">${puzzle.doors.map((door) => `<article class="door"><h3>${esc(door.side)}</h3><p>${esc(door.text)}</p></article>`).join("")}</div>`;
    }
    if (puzzle.visual === "pegs") {
      return `<div class="pegs" aria-hidden="true"><span class="peg round"></span><span class="peg tri"></span><span class="peg square"></span></div>`;
    }
    return "";
  }

  function topBar() {
    const chapter = chapterNow();
    return `<header class="top">
      <div>
        <p class="kicker">${esc(chapter.kicker)}　${esc(chapter.title)}</p>
        <h1>${esc(DATA.title)}</h1>
      </div>
      <div class="actions">
        <p class="stars" aria-label="手に入れた星">${stars()} / ${puzzles.length * 3}</p>
        <p class="stars" aria-label="霧のコイン">コイン ${wallet()}</p>
        <button type="button" data-act="book">ナゾ帳</button>
        <button type="button" data-act="memo">メモ</button>
        <button type="button" data-act="reset">最初から</button>
      </div>
    </header>`;
  }

  function titleHtml() {
    const saved = hasSave();
    return `<main class="title-screen"><div class="title-card paper">
      <img class="scene" src="img/title.jpg?v=2" alt="霧の橋に立つリナトンとミオ">
      <p class="kicker">プロローグから、第9章まで</p>
      <h1>${esc(DATA.title)}</h1>
      <p class="lede">村を歩き、人と物に触れてナゾを解く。章のナゾを解くと、次の話へ進む。</p>
      <ol class="howto">
        <li>地図で場所を開き、人や物に触れる。</li>
        <li>ナゾを解くと、霧のコインが1枚増える。</li>
        <li>章の印がついたナゾを解くと、話が進む。</li>
        <li>ほかのナゾは、解かなくても先へ進める。</li>
        <li>ヒントは霧のコインが1枚いる。使うと星が一つ減る。</li>
      </ol>
      <div class="row">
        ${saved ? `<button type="button" class="primary" data-act="continue">続きから</button>` : ""}
        <button type="button" class="${saved ? "" : "primary"}" data-act="${saved ? "reset" : "begin"}">${saved ? "最初から" : "村へ入る"}</button>
      </div>
    </div></main>`;
  }

  function talkHtml() {
    const line = state.talk[state.talkIndex];
    const last = state.talkIndex >= state.talk.length - 1;
    let label = "次へ";
    if (last && state.talkNext === "map") label = "地図へ";
    if (last && state.talkNext === "finale") label = "星を見る";
    const sceneId = chapterScenes[state.chapter] || "bridge";
    return `<main class="talk-stage">
      ${scene(sceneId, chapterNow().title)}
      <article class="line paper">
        ${portrait(line)}
        <div class="say-box">
          <p class="who-name">${esc(line.name)}</p>
          <p class="say">${esc(line.text)}</p>
          <button type="button" class="primary" data-act="advance">${label}</button>
        </div>
      </article>
    </main>`;
  }

  function mapHtml() {
    const buttons = DATA.locations.map((place) => {
      const open = place.fromChapter <= state.chapter;
      const here = puzzles.some((puzzle) => puzzle.location === place.id && puzzle.chapter === state.chapter && puzzle.required && !state.progress[puzzle.id].solved);
      const cls = ["place", open ? "" : "is-locked", here ? "is-next" : ""].filter(Boolean).join(" ");
      return `<button type="button" class="${cls}" data-act="place" data-place="${esc(place.id)}" ${open ? "" : "disabled"}>
        <span class="place-kicker">${esc(place.lead)}</span>
        <span class="place-name">${esc(place.name)}</span>
        <span class="place-status">${open ? (here ? "章のナゾがある" : "入れる") : "まだ開けない"}</span>
      </button>`;
    }).join("");
    const ready = chapterClear(state.chapter);
    return `<main class="map-layout">
      <div class="art-card">${scene(chapterScenes[state.chapter] || "bridge", chapterNow().title)}<p>${esc(chapterNow().kicker)}　${esc(chapterNow().title)}</p></div>
      <div>
        <div class="places" role="list">${buttons}</div>
        <div class="row advance-row">
          <button type="button" class="primary" data-act="advance-chapter" ${ready ? "" : "disabled"}>${state.chapter === 9 ? "結末へ" : "話を進める"}</button>
        </div>
      </div>
    </main>`;
  }

  function placeHtml() {
    const place = DATA.locations.find((item) => item.id === state.placeId);
    const items = puzzles.filter((puzzle) => puzzle.location === place.id && puzzle.chapter <= state.chapter);
    const buttons = items.map((puzzle) => {
      const item = state.progress[puzzle.id];
      const mark = item.solved ? "解いた" : (puzzle.required ? "章のナゾ" : "ナゾ");
      return `<button type="button" class="target ${puzzle.required && !item.solved ? "is-next" : ""} ${item.solved ? "is-solved" : ""}" data-act="puzzle" data-puzzle="${esc(puzzle.id)}">
        <span class="place-kicker">${esc(puzzle.id)}　${esc(puzzle.giver)}</span>
        <span class="place-name">${esc(puzzle.title)}</span>
        <span class="place-status">${mark}</span>
      </button>`;
    }).join("");
    const notice = state.notice ? `<p class="notice" role="status">${esc(state.notice)}</p>` : `<p class="notice" role="status"></p>`;
    return `<main class="puzzle"><article class="paper">
      ${scene(place.id, place.name)}
      <p class="kicker">${esc(place.name)}</p>
      <h2>${esc(place.lead)}</h2>
      ${notice}
      <div class="places">${buttons}</div>
      <div class="row"><button type="button" data-act="back-map">地図へ</button></div>
    </article></main>`;
  }

  function puzzleHtml() {
    const puzzle = byId[state.puzzleId];
    const item = state.progress[puzzle.id];
    const shown = puzzle.hints.slice(0, item.hints);
    const remain = 3 - item.hints;
    const choices = (puzzle.choices || []).map((choice) => {
      const pressed = state.pick === choice.id;
      return `<button type="button" class="choice ${pressed ? "is-picked" : ""}" data-act="pick" data-choice="${esc(choice.id)}" aria-pressed="${pressed ? "true" : "false"}">${esc(choice.label)}</button>`;
    }).join("");
    const field = puzzle.kind === "choice"
      ? `<div class="choices" role="group">${choices}</div>`
      : `<label class="field"><span>${puzzle.kind === "word" ? "一語" : "数字"}</span><input id="answer" ${puzzle.kind === "number" ? `inputmode="numeric"` : ""} autocomplete="off" value="${esc(state.draft)}"></label>`;
    const notice = state.notice ? `<p class="notice" role="status">${esc(state.notice)}</p>` : `<p class="notice" role="status"></p>`;
    const picture = puzzlePicture(puzzle);
    return `<main class="puzzle"><article class="paper puzzle-card">
      ${picture}
      <div class="puzzle-body">
        <p class="kicker">${esc(puzzle.id)}　${esc(puzzle.title)}　${item.solved ? starText(3 - item.hints) : starText(3 - item.hints)}</p>
        <h2>${esc(puzzle.prompt)}</h2>
        ${puzzle.detail ? `<p class="detail">${esc(puzzle.detail)}</p>` : ""}
        ${puzzleVisual(puzzle)}
        <form data-act="submit">
          ${field}
          ${notice}
          <div class="row">
            ${item.solved ? `<button type="button" class="primary" data-act="explain">解説</button>` : `<button type="submit" class="primary">これで答える</button>`}
            <button type="button" data-act="hint" ${item.solved || remain === 0 ? "disabled" : ""}>ヒント（コイン ${wallet()}、のこり ${remain}）</button>
            <button type="button" data-act="back-place">場所へ</button>
          </div>
        </form>
        ${shown.length ? `<ol class="hints">${shown.map((hint) => `<li>${esc(hint)}</li>`).join("")}</ol>` : ""}
      </div>
    </article></main>`;
  }

  function finaleHtml() {
    const rows = DATA.chapters.map((chapter, index) => {
      const list = puzzles.filter((puzzle) => puzzle.chapter === index);
      const got = list.reduce((sum, puzzle) => {
        const item = state.progress[puzzle.id];
        return sum + (item.solved ? 3 - item.hints : 0);
      }, 0);
      return `<li><span>${esc(chapter.kicker)}　${esc(chapter.title)}</span><span>${got} / ${list.length * 3}</span></li>`;
    }).join("");
    return `<main class="finale"><article class="paper">
      <p class="kicker">銀の鈴が、鳴った</p>
      <h2>星は ${puzzles.length * 3} 個のうち、${stars()} 個</h2>
      <ul class="score">${rows}</ul>
      <div class="row">
        <button type="button" class="primary" data-act="reset">最初から</button>
        <button type="button" data-act="title">タイトルへ</button>
      </div>
    </article></main>`;
  }

  function memoHtml() {
    const known = puzzles.filter((puzzle) => puzzle.required && state.progress[puzzle.id].solved).map((puzzle) => `<li><span>${esc(puzzle.title)}</span><strong>${esc(reveal(puzzle))}</strong></li>`).join("");
    return `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="memo-title"><div class="sheet paper">
      <header class="sheet-head"><h2 id="memo-title">メモ</h2><button type="button" data-act="close">閉じる</button></header>
      <h3>届いた手紙</h3>
      <div class="letter">${DATA.letter.map((line) => `<p>${esc(line)}</p>`).join("")}</div>
      <h3>章のナゾで分かったこと</h3>
      <ul class="digits">${known || "<li>まだ無い</li>"}</ul>
    </div></section>`;
  }

  function bookHtml() {
    const rows = puzzles.filter((puzzle) => puzzle.chapter <= state.chapter).map((puzzle) => {
      const item = state.progress[puzzle.id];
      return `<li><button type="button" data-act="puzzle" data-puzzle="${esc(puzzle.id)}"><span>${esc(puzzle.id)} ${esc(puzzle.title)}</span><span>${item.solved ? starText(3 - item.hints) : "未"}</span></button></li>`;
    }).join("");
    return `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="book-title"><div class="sheet paper">
      <header class="sheet-head"><h2 id="book-title">ナゾ帳</h2><button type="button" data-act="close">閉じる</button></header>
      <ul class="book">${rows}</ul>
    </div></section>`;
  }

  function resetHtml() {
    return `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="reset-title"><div class="sheet paper confirm">
      <h2 id="reset-title">最初から遊びますか</h2>
      <p>ここまでの進行と星は、このブラウザから消えます。</p>
      <div class="row">
        <button type="button" class="primary" data-act="reset-yes">最初から</button>
        <button type="button" data-act="close">戻る</button>
      </div>
    </div></section>`;
  }

  function explainHtml() {
    const puzzle = byId[state.puzzleId];
    if (!puzzle || !state.progress[puzzle.id].solved) return "";
    const action = state.explainNext
      ? `<div class="explain-next"><button type="button" class="primary" data-act="explain-next">次へ</button></div>`
      : `<button type="button" data-act="close">閉じる</button>`;
    const headAction = state.explainNext ? "" : action;
    const footAction = state.explainNext ? action : "";
    return `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="explain-title"><div class="sheet paper explain-sheet">
      <header class="sheet-head"><h2 id="explain-title">解説</h2>${headAction}</header>
      <div class="explain-scroll"><img src="解説/${esc(puzzle.id)}.jpg" alt="${esc(puzzle.title)}の解説"></div>
      ${footAction}
    </div></section>`;
  }

  function hitHtml() {
    const puzzle = byId[state.puzzleId];
    const title = puzzle ? puzzle.title : "ナゾ";
    return `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="hit-title"><div class="sheet paper miss-sheet">
      <h2 id="hit-title" class="verdict is-right">正解！！</h2>
      <p>${esc(title)}は、解けた。</p>
      <div class="explain-next"><button type="button" class="primary" data-act="show-explain">解説へ</button></div>
    </div></section>`;
  }

  function missHtml() {
    return `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="miss-title"><div class="sheet paper miss-sheet">
      <h2 id="miss-title" class="verdict is-wrong">間違い！！</h2>
      <p>条件と、もう一度合わせてみよう。</p>
      <div class="explain-next"><button type="button" class="primary" data-act="close">もう一度</button></div>
    </div></section>`;
  }

  function render() {
    document.body.dataset.screen = state.screen;
    document.body.classList.toggle("is-night", state.chapter >= 4 && state.screen !== "title");
    let body = "";
    if (state.screen === "title") body = titleHtml();
    else if (state.screen === "talk") body = talkHtml();
    else if (state.screen === "map") body = mapHtml();
    else if (state.screen === "place") body = placeHtml();
    else if (state.screen === "puzzle") body = puzzleHtml();
    else if (state.screen === "finale") body = finaleHtml();
    const modal = state.modal === "memo" ? memoHtml() : (state.modal === "book" ? bookHtml() : (state.modal === "reset" ? resetHtml() : (state.modal === "hit" ? hitHtml() : (state.modal === "miss" ? missHtml() : (state.modal === "explain" ? explainHtml() : "")))));
    const shell = state.screen === "title" ? body : `${topBar()}${body}`;
    app.innerHTML = `<div id="shell"${modal ? " inert" : ""}>${shell}</div>${modal}`;
    const answer = document.getElementById("answer");
    if (answer && !state.modal) answer.focus();
  }

  function startTalk(lines, next) {
    state.talk = lines;
    state.talkIndex = 0;
    state.talkNext = next;
    state.screen = "talk";
    state.notice = "";
    state.modal = null;
  }

  function beginNew() {
    localStorage.removeItem(DATA.saveKey);
    state.progress = freshProgress();
    state.foundCoins = {};
    state.spent = 0;
    state.introSeen = {};
    state.chapter = 0;
    state.endingDone = false;
    state.placeId = null;
    state.puzzleId = null;
    state.pick = null;
    state.draft = "";
    state.notice = "";
    state.modal = null;
    state.explainNext = false;
    startTalk(DATA.chapters[0].intro, "map");
  }

  function continueGame() {
    load();
    state.modal = null;
    state.notice = "";
    if (state.endingDone) {
      state.screen = "finale";
      render();
      return;
    }
    if (!state.introSeen[state.chapter]) {
      startTalk(chapterNow().intro, "map");
      render();
      return;
    }
    state.screen = "map";
    render();
  }

  function advance() {
    if (state.talkIndex < state.talk.length - 1) {
      state.talkIndex += 1;
      render();
      return;
    }
    if (state.talkNext === "map") {
      state.introSeen[state.chapter] = true;
      save();
      state.screen = "map";
      render();
      return;
    }
    if (state.talkNext === "finale") {
      state.endingDone = true;
      save();
      state.screen = "finale";
      render();
    }
  }

  function advanceChapter() {
    if (!chapterClear(state.chapter)) return;
    const next = state.chapter === 9 ? "finale" : "after-outro";
    startTalk(chapterNow().outro, next);
  }

  function finishOutro() {
    state.chapter += 1;
    save();
    startTalk(chapterNow().intro, "map");
  }

  function useHint() {
    const item = state.progress[state.puzzleId];
    if (item.hints >= 3) return;
    if (wallet() < 1) {
      state.notice = "霧のコインが足りない。ナゾを解くともらえる。";
      render();
      return;
    }
    state.spent += 1;
    item.hints += 1;
    save();
    render();
  }

  function submitAnswer(event) {
    event.preventDefault();
    const puzzle = byId[state.puzzleId];
    const field = document.getElementById("answer");
    const raw = puzzle.kind === "choice" ? state.pick : (field ? field.value : state.draft);
    if (puzzle.kind === "choice" && !raw) {
      state.notice = "候補を選んでから、決めよう。";
      render();
      return;
    }
    if (puzzle.kind !== "choice" && !String(raw || "").trim()) {
      state.notice = "答えを入れてから、決めよう。";
      render();
      return;
    }
    if (!answerMatches(puzzle, raw)) {
      state.notice = "";
      state.draft = puzzle.kind === "choice" ? "" : String(raw);
      state.modal = "miss";
      render();
      return;
    }
    state.progress[puzzle.id].solved = true;
    state.notice = "";
    state.draft = "";
    state.pick = null;
    save();
    chime();
    state.screen = "place";
    state.notice = `${puzzle.title}は、解けた。霧のコインが1枚増えた。`;
    state.modal = "hit";
    state.explainNext = true;
    render();
  }

  app.addEventListener("click", (event) => {
    const button = event.target.closest("[data-act]");
    if (!button || button.type === "submit") return;
    const act = button.dataset.act;
    if (act === "begin") beginNew();
    else if (act === "continue") {
      continueGame();
      return;
    }
    else if (act === "advance") {
      if (state.talkNext === "after-outro") {
        if (state.talkIndex < state.talk.length - 1) {
          state.talkIndex += 1;
          render();
          return;
        }
        finishOutro();
        render();
        return;
      }
      advance();
      return;
    }
    else if (act === "advance-chapter") advanceChapter();
    else if (act === "place") {
      state.placeId = button.dataset.place;
      state.notice = "";
      state.screen = "place";
    }
    else if (act === "puzzle") {
      state.puzzleId = button.dataset.puzzle;
      state.pick = null;
      state.draft = "";
      state.notice = "";
      state.modal = null;
      const puzzle = byId[state.puzzleId];
      state.placeId = puzzle.location;
      state.screen = "puzzle";
    }
    else if (act === "memo") state.modal = "memo";
    else if (act === "book") state.modal = "book";
    else if (act === "reset") state.modal = "reset";
    else if (act === "reset-yes") beginNew();
    else if (act === "close") {
      state.modal = null;
      state.explainNext = false;
    }
    else if (act === "show-explain") {
      if (!state.explainNext) return;
      state.modal = "explain";
    }
    else if (act === "explain-next") {
      state.modal = null;
      state.explainNext = false;
    }
    else if (act === "title") {
      state.screen = "title";
      state.modal = null;
    }
    else if (act === "back-map") {
      state.screen = "map";
      state.notice = "";
    }
    else if (act === "back-place") {
      state.screen = "place";
      state.notice = "";
    }
    else if (act === "explain") {
      const puzzle = byId[state.puzzleId];
      if (puzzle && state.progress[puzzle.id].solved) {
        state.explainNext = false;
        state.modal = "explain";
      } else return;
    }
    else if (act === "hint") {
      useHint();
      return;
    }
    else if (act === "pick") {
      state.pick = button.dataset.choice;
      state.notice = "";
    }
    else return;
    render();
  });

  app.addEventListener("submit", (event) => {
    if (!event.target.closest("form[data-act='submit']")) return;
    submitAnswer(event);
  });

  app.addEventListener("input", (event) => {
    if (event.target.id === "answer") state.draft = event.target.value;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.modal) {
      state.modal = null;
      state.explainNext = false;
      render();
      return;
    }
    if (event.key === "Enter" && state.screen === "talk" && state.modal === null) {
      event.preventDefault();
      document.querySelector("[data-act='advance']").click();
    }
  });

  load();
  state.screen = "title";
  render();
}());
