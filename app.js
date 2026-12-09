/* ==========================================================================
   Literasi Digital — logika aplikasi (vanilla JS, tanpa dependency)
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'literasi-digital-progress-v1';
  var TOPIC_CLASS = {
    'Hoaks': 't-hoaks',
    'Privasi': 't-privasi',
    'Etika Digital': 't-etika',
    'Jejak Digital': 't-jejak'
  };
  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(selector, root) { return (root || document).querySelector(selector); }

  /** Membuat elemen. attrs: { class, text, style, on*, ...atribut } */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key === 'style') node.style.cssText = value;
        else if (key.slice(0, 2) === 'on' && typeof value === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), value);
        } else {
          node.setAttribute(key, value === true ? '' : value);
        }
      });
    }
    (children || []).forEach(function (child) {
      if (child === null || child === undefined) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function topicClass(topik) { return TOPIC_CLASS[topik] || ''; }

  function announce(message) {
    var live = $('#live-region');
    if (!live) return;
    live.textContent = '';
    window.setTimeout(function () { live.textContent = message; }, 40);
  }

  function scrollToEl(node, block) {
    if (!node) return;
    node.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: block || 'center' });
  }

  /* ------------------------------------------------------------------------
     Data materi — divalidasi agar app tetap jalan bila data kosong/rusak
     ------------------------------------------------------------------------ */

  function normalizeMateri(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null);
    var out = [];
    raw.forEach(function (item) {
      if (!item || typeof item !== 'object') return;
      var id = typeof item.id === 'string' ? item.id.trim() : '';
      if (!id || seen[id]) return;
      seen[id] = true;
      out.push({
        id: id,
        judul: cleanText(item.judul) || id,
        topik: cleanText(item.topik) || 'Literasi Digital',
        ringkasan: cleanText(item.ringkasan),
        artikel: Array.isArray(item.artikel)
          ? item.artikel.filter(function (p) { return typeof p === 'string' && p.trim(); })
              .map(function (p) { return p.trim(); })
          : [],
        kuis: Array.isArray(item.kuis)
          ? item.kuis.filter(isValidQuestion).map(normalizeQuestion)
          : []
      });
    });
    return out;
  }

  function cleanText(value) { return typeof value === 'string' ? value.trim() : ''; }

  function isValidQuestion(q) {
    return !!q && typeof q === 'object' &&
      cleanText(q.soal) !== '' &&
      Array.isArray(q.opsi) && q.opsi.length >= 2 &&
      q.opsi.every(function (o) { return typeof o === 'string'; }) &&
      Number.isInteger(q.jawaban) && q.jawaban >= 0 && q.jawaban < q.opsi.length;
  }

  function normalizeQuestion(q) {
    return {
      soal: q.soal.trim(),
      opsi: q.opsi.map(String),
      jawaban: q.jawaban,
      penjelasan: cleanText(q.penjelasan)
    };
  }

  var materiList = normalizeMateri(window.MATERI);
  var byId = Object.create(null);
  materiList.forEach(function (m) { byId[m.id] = m; });

  /* ------------------------------------------------------------------------
     Progress lokal
     ------------------------------------------------------------------------ */

  var storage = { canPersist: true, data: emptyProgress() };

  function emptyProgress() { return { version: 1, materi: {} }; }

  function sanitizeProgress(raw) {
    var out = emptyProgress();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    if (raw.version !== 1) return out;
    var src = raw.materi;
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;

    Object.keys(src).forEach(function (id) {
      var entry = src[id];
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return;
      var skor = Number(entry.skor);
      if (!Number.isFinite(skor)) return;
      var percobaan = Number(entry.percobaan);
      out.materi[id] = {
        skor: clamp(Math.round(skor), 0, 100),
        selesai: entry.selesai === true,
        percobaan: Number.isFinite(percobaan) && percobaan >= 0 ? Math.floor(percobaan) : 0
      };
    });
    return out;
  }

  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) return;
      storage.data = sanitizeProgress(JSON.parse(raw));
    } catch (err) {
      storage.canPersist = false;
      storage.data = emptyProgress();
    }
  }

  function persistProgress() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storage.data));
      storage.canPersist = true;
    } catch (err) {
      storage.canPersist = false;
    }
  }

  function clearProgress() {
    storage.data = emptyProgress();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      storage.canPersist = false;
    }
  }

  function recordAttempt(materiId, skor) {
    if (!byId[materiId]) return;
    var prev = storage.data.materi[materiId] || { skor: 0, selesai: false, percobaan: 0 };
    storage.data.materi[materiId] = {
      skor: Math.max(prev.skor, clamp(Math.round(skor), 0, 100)),
      selesai: true,
      percobaan: prev.percobaan + 1
    };
    persistProgress();
  }

  /* ------------------------------------------------------------------------
     State sesi
     ------------------------------------------------------------------------ */

  var state = {
    order: shuffleIds(materiList.map(function (m) { return m.id; })),
    currentId: null,
    quiz: null
  };

  function shuffleIds(ids) {
    var arr = ids.slice();
    for (var i = arr.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /* ------------------------------------------------------------------------
     Katalog
     ------------------------------------------------------------------------ */

  function renderCatalog() {
    var grid = $('#catalog-grid');
    var empty = $('#catalog-empty');
    var count = $('#catalog-count');
    var shuffleBtn = $('#shuffle-btn');
    var items = state.order.map(function (id) { return byId[id]; }).filter(Boolean);

    grid.innerHTML = '';
    shuffleBtn.disabled = items.length < 2;

    if (!items.length) {
      empty.hidden = false;
      count.textContent = 'Belum ada materi';
      return;
    }

    empty.hidden = true;
    var done = 0;
    var topikSet = Object.create(null);

    items.forEach(function (m, index) {
      var entry = storage.data.materi[m.id] || null;
      if (entry && entry.selesai) done += 1;
      topikSet[m.topik] = true;
      grid.appendChild(el('li', null, [buildCard(m, index, entry)]));
    });

    var topikCount = Object.keys(topikSet).length;
    count.textContent = items.length + ' materi · ' + topikCount + ' topik · ' + done + ' selesai';
  }

  function buildCard(m, index, entry) {
    var statusLabel = 'Belum dikerjakan';
    var done = false;
    if (entry) {
      done = entry.selesai;
      statusLabel = (done ? 'Selesai · ' : 'Skor ') + entry.skor;
    }

    var badge = el('span', { class: 'badge' + (done ? ' badge-done' : '') }, [
      el('span', { class: 'badge-dot', 'aria-hidden': 'true' }),
      document.createTextNode(statusLabel)
    ]);

    return el('a', {
      class: 'card ' + topicClass(m.topik),
      href: '#/materi/' + encodeURIComponent(m.id),
      style: '--i:' + Math.min(index, 7)
    }, [
      el('div', { class: 'card-top' }, [
        el('span', { class: 'chip', text: m.topik }),
        el('span', { class: 'card-index', 'aria-hidden': 'true', text: pad2(index + 1) })
      ]),
      el('h3', { class: 'card-title', text: m.judul }),
      el('p', { class: 'card-summary', text: m.ringkasan || 'Ringkasan belum tersedia.' }),
      el('div', { class: 'card-foot' }, [
        badge,
        el('span', { class: 'card-go', 'aria-hidden': 'true', text: 'Baca →' })
      ])
    ]);
  }

  function reshuffleCatalog() {
    if (state.order.length < 2) return;
    var next = shuffleIds(state.order);
    var guard = 0;
    while (next.join('|') === state.order.join('|') && guard < 8) {
      next = shuffleIds(state.order);
      guard += 1;
    }
    state.order = next;
    renderCatalog();
    announce('Urutan materi diacak ulang.');
  }

  /* ------------------------------------------------------------------------
     Halaman materi
     ------------------------------------------------------------------------ */

  function renderMateri(id) {
    var m = byId[id];
    var host = $('#materi-content');
    host.innerHTML = '';
    if (!m) return;

    state.currentId = id;
    state.quiz = { answers: {}, submitted: false, built: false };

    var entry = storage.data.materi[id];
    var bestLabel = entry ? 'Skor terbaik ' + entry.skor : 'Belum dikerjakan';

    host.appendChild(el('a', { class: 'back-link', href: '#/katalog' }, [
      el('span', { class: 'arrow', 'aria-hidden': 'true', text: '←' }),
      document.createTextNode('Kembali ke katalog')
    ]));

    var article = el('article', { class: 'material' }, []);

    article.appendChild(el('header', { class: 'material-head' }, [
      el('span', { class: 'chip ' + topicClass(m.topik), text: m.topik }),
      el('h1', { id: 'materi-title', tabindex: '-1', text: m.judul }),
      el('p', { class: 'material-meta' }, [
        el('span', { text: m.kuis.length ? m.kuis.length + ' soal' : 'Tanpa kuis' }),
        el('span', { class: 'dot', 'aria-hidden': 'true', text: '·' }),
        el('span', { class: 'js-best', text: bestLabel })
      ])
    ]));

    article.appendChild(el('div', { class: 'prose' },
      m.artikel.length
        ? m.artikel.map(function (p) { return el('p', { text: p }); })
        : [el('p', { class: 'prose-empty', text: 'Artikel untuk materi ini belum tersedia.' })]
    ));

    if (m.kuis.length) {
      var startBtn = el('button', {
        class: 'btn btn-primary', type: 'button', id: 'quiz-start', text: 'Mulai kuis'
      });
      startBtn.addEventListener('click', function () { openQuiz(m); });

      article.appendChild(el('div', { class: 'quiz-cta', id: 'quiz-cta' }, [
        el('div', null, [
          el('p', { class: 'kicker', text: 'Kuis' }),
          el('h2', { text: 'Uji pemahamanmu' }),
          el('p', {
            class: 'cta-note',
            text: m.kuis.length + ' soal pilihan ganda. Skor terbaik yang dipakai, jadi mengulang tidak akan menurunkan skormu.'
          })
        ]),
        startBtn
      ]));
    } else {
      article.appendChild(el('div', { class: 'quiz-cta' }, [
        el('div', null, [
          el('p', { class: 'kicker', text: 'Kuis' }),
          el('h2', { text: 'Kuis belum tersedia' }),
          el('p', { class: 'cta-note', text: 'Materi ini belum punya soal. Kamu tetap bisa membaca artikelnya sampai selesai.' })
        ])
      ]));
    }

    if (m.kuis.length) {
      article.appendChild(el('section', {
        class: 'quiz-section', id: 'quiz-section', hidden: '', 'aria-labelledby': 'quiz-title'
      }, [
        el('div', { class: 'quiz-head' }, [
          el('p', { class: 'kicker', text: 'Lembar jawaban' }),
          el('h2', { id: 'quiz-title', tabindex: '-1', text: 'Kuis: ' + m.judul }),
          el('p', { class: 'quiz-note', text: 'Pilih satu jawaban di setiap soal. Semua soal wajib dijawab sebelum dikirim.' })
        ]),
        el('form', { class: 'quiz', id: 'quiz-form', novalidate: '' }),
        el('div', { class: 'result-slot', id: 'quiz-result', 'aria-live': 'polite' })
      ]));
    }

    host.appendChild(article);
  }

  function openQuiz(m) {
    var section = $('#quiz-section');
    if (!section) return;
    var cta = $('#quiz-cta');
    if (cta) cta.hidden = true;
    section.hidden = false;
    if (!state.quiz.built) {
      buildQuiz(m);
      state.quiz.built = true;
    }
    var heading = $('#quiz-title');
    if (heading) {
      heading.focus({ preventScroll: true });
      scrollToEl(section, 'start');
    }
  }

  function buildQuiz(m) {
    var form = $('#quiz-form');
    if (!form) return;
    form.innerHTML = '';

    m.kuis.forEach(function (q, qi) {
      var legend = el('legend', null, [
        el('span', { class: 'q-num', 'aria-hidden': 'true', text: pad2(qi + 1) }),
        document.createTextNode(q.soal)
      ]);

      var options = el('div', { class: 'q-options' });
      q.opsi.forEach(function (text, oi) {
        var inputId = 'q' + qi + 'o' + oi;
        options.appendChild(el('label', { class: 'option', for: inputId }, [
          el('input', { type: 'radio', name: 'q' + qi, value: String(oi), id: inputId }),
          el('span', { class: 'option-text', text: text })
        ]));
      });

      var error = el('p', { class: 'q-error', id: 'err-q' + qi, hidden: '' }, [
        el('span', { class: 'q-error-icon', 'aria-hidden': 'true', text: '!' }),
        document.createTextNode('Pilih satu jawaban dulu.')
      ]);

      form.appendChild(el('fieldset', {
        class: 'quiz-q', 'data-index': String(qi)
      }, [legend, options, error]));
    });

    form.appendChild(el('div', { class: 'quiz-actions' }, [
      el('p', { class: 'quiz-hint', text: 'Semua soal wajib dijawab' }),
      el('button', { class: 'btn btn-primary', type: 'submit', text: 'Kirim jawaban' })
    ]));

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      submitQuiz();
    });
    form.addEventListener('change', function (event) {
      var fieldset = event.target.closest ? event.target.closest('fieldset.quiz-q') : null;
      if (fieldset) clearMissing(fieldset);
    });
  }

  /* ------------------------------------------------------------------------
     Penilaian kuis
     ------------------------------------------------------------------------ */

  function clearMissing(fieldset) {
    fieldset.classList.remove('is-missing');
    fieldset.removeAttribute('aria-describedby');
    fieldset.querySelectorAll('input[type="radio"]').forEach(function (input) {
      input.removeAttribute('aria-invalid');
    });
    var error = fieldset.querySelector('.q-error');
    if (error) error.hidden = true;
  }

  function markMissing(fieldset) {
    fieldset.classList.add('is-missing');
    var error = fieldset.querySelector('.q-error');
    if (error) {
      error.hidden = false;
      fieldset.setAttribute('aria-describedby', error.id);
    }
    fieldset.querySelectorAll('input[type="radio"]').forEach(function (input) {
      input.setAttribute('aria-invalid', 'true');
    });
  }

  function submitQuiz() {
    var m = byId[state.currentId];
    var form = $('#quiz-form');
    if (!m || !form || !state.quiz || state.quiz.submitted) return;

    var missing = [];
    var answers = {};

    m.kuis.forEach(function (q, i) {
      var checked = form.querySelector('input[name="q' + i + '"]:checked');
      if (!checked) missing.push(i);
      else answers[i] = Number(checked.value);
    });

    form.querySelectorAll('fieldset.quiz-q').forEach(clearMissing);

    if (missing.length) {
      missing.forEach(function (i) {
        var fieldset = form.querySelector('fieldset.quiz-q[data-index="' + i + '"]');
        if (fieldset) markMissing(fieldset);
      });
      var first = form.querySelector('fieldset.quiz-q[data-index="' + missing[0] + '"]');
      if (first) {
        scrollToEl(first, 'center');
        var radio = first.querySelector('input[type="radio"]');
        if (radio) radio.focus({ preventScroll: true });
      }
      announce(missing.length + ' soal belum dijawab. Lengkapi dulu sebelum mengirim kuis.');
      return;
    }

    state.quiz.submitted = true;
    state.quiz.answers = answers;

    var actions = form.querySelector('.quiz-actions');
    if (actions) actions.hidden = true;

    var total = m.kuis.length;
    var correct = 0;
    m.kuis.forEach(function (q, i) {
      if (answers[i] === q.jawaban) correct += 1;
    });
    var score = Math.round((correct / total) * 100);

    form.querySelectorAll('input[type="radio"]').forEach(function (input) {
      input.disabled = true;
    });
    m.kuis.forEach(function (q, i) { applyFeedback(form, q, i, answers[i]); });

    recordAttempt(m.id, score);

    var bestNode = $('#materi-content .js-best');
    var entry = storage.data.materi[m.id];
    if (bestNode && entry) bestNode.textContent = 'Skor terbaik ' + entry.skor;

    renderResult(correct, total, score);
  }

  function applyFeedback(form, q, index, chosen) {
    var fieldset = form.querySelector('fieldset.quiz-q[data-index="' + index + '"]');
    if (!fieldset) return;

    fieldset.querySelectorAll('.option').forEach(function (label, oi) {
      if (oi === q.jawaban) {
        label.classList.add('is-correct');
        label.appendChild(el('span', {
          class: 'opt-mark',
          text: chosen === oi ? 'Benar · jawabanmu' : 'Jawaban benar'
        }));
      } else if (oi === chosen) {
        label.classList.add('is-wrong');
        label.appendChild(el('span', { class: 'opt-mark', text: 'Jawabanmu' }));
      }
    });

    var isCorrect = chosen === q.jawaban;
    fieldset.appendChild(el('div', { class: 'feedback' }, [
      el('p', { class: 'feedback-title' + (isCorrect ? '' : ' is-bad') }, [
        el('span', { class: 'fb-icon', 'aria-hidden': 'true', text: isCorrect ? '✓' : '✗' }),
        document.createTextNode(isCorrect ? 'Benar' : 'Belum tepat')
      ]),
      el('p', null, [
        document.createTextNode('Jawaban yang benar: '),
        el('strong', { text: q.opsi[q.jawaban] })
      ]),
      q.penjelasan ? el('p', { class: 'feedback-why', text: q.penjelasan }) : null
    ]));
  }

  function resultMessage(score) {
    if (score === 100) return 'Sempurna—semua jawaban benar. Coba acak ulang katalog untuk materi berikutnya.';
    if (score >= 80) return 'Kuat. Baca penjelasan tiap soal, lalu lanjut ke materi berikutnya.';
    if (score >= 60) return 'Cukup. Baca ulang bagian yang belum tepat, lalu ulangi kuis untuk skor lebih baik.';
    return 'Masih bisa ditingkatkan. Baca lagi artikelnya, lalu ulangi kuis—skor tertinggi yang akan dipakai.';
  }

  function renderResult(correct, total, score) {
    var slot = $('#quiz-result');
    if (!slot) return;
    slot.innerHTML = '';

    var retry = el('button', { class: 'btn btn-light', type: 'button', text: 'Ulangi kuis' });
    retry.addEventListener('click', resetQuiz);

    var card = el('div', { class: 'result-card' }, [
      el('div', { class: 'result-score' }, [
        el('p', { class: 'result-figure', 'aria-hidden': 'true' }, [
          el('span', { class: 'result-number', text: String(score) }),
          el('span', { class: 'result-unit', text: '/100' })
        ]),
        el('p', { class: 'result-caption', text: 'Skor kuis' })
      ]),
      el('div', { class: 'result-copy' }, [
        el('p', {
          class: 'sr-only',
          text: 'Skor ' + score + ' dari 100. ' + correct + ' dari ' + total + ' jawaban benar.'
        }),
        el('h3', { tabindex: '-1', text: 'Selesai: ' + correct + ' dari ' + total + ' benar' }),
        el('p', { text: resultMessage(score) }),
        el('div', { class: 'result-actions' }, [
          retry,
          el('a', { class: 'btn btn-ghost-light', href: '#/progress', text: 'Lihat progress' }),
          el('a', { class: 'btn btn-ghost-light', href: '#/katalog', text: 'Ke katalog' })
        ])
      ])
    ]);

    slot.appendChild(card);

    var heading = card.querySelector('h3');
    if (heading) {
      heading.focus({ preventScroll: true });
      scrollToEl(card, 'center');
    }
  }

  function resetQuiz() {
    var form = $('#quiz-form');
    if (!form) return;

    form.reset();
    form.querySelectorAll('.option').forEach(function (label) {
      label.classList.remove('is-correct', 'is-wrong');
      var mark = label.querySelector('.opt-mark');
      if (mark) mark.remove();
    });
    form.querySelectorAll('.feedback').forEach(function (node) { node.remove(); });
    form.querySelectorAll('.quiz-q').forEach(clearMissing);
    form.querySelectorAll('input[type="radio"]').forEach(function (input) {
      input.disabled = false;
    });

    var slot = $('#quiz-result');
    if (slot) slot.innerHTML = '';
    var actions = form.querySelector('.quiz-actions');
    if (actions) actions.hidden = false;
    if (state.quiz) {
      state.quiz.submitted = false;
      state.quiz.answers = {};
    }

    var heading = $('#quiz-title');
    if (heading) {
      heading.focus({ preventScroll: true });
      scrollToEl(heading, 'start');
    }
    announce('Lembar jawaban dikosongkan. Silakan pilih jawaban baru.');
  }

  /* ------------------------------------------------------------------------
     Ringkasan progress
     ------------------------------------------------------------------------ */

  function statCard(opt) {
    return el('div', { class: 'stat' + (opt.highlight ? ' stat-highlight' : '') }, [
      el('p', { class: 'stat-label', text: opt.label }),
      el('p', { class: 'stat-value', text: String(opt.value) }),
      el('p', { class: 'stat-note', text: opt.note })
    ]);
  }

  function renderProgress() {
    var summary = $('#progress-summary');
    var list = $('#progress-list');
    var empty = $('#progress-empty');
    var resetBtn = $('#reset-btn');
    var note = $('#storage-note');
    if (!summary || !list) return;

    summary.innerHTML = '';
    list.innerHTML = '';

    var attempted = state.order.map(function (id) { return byId[id]; })
      .filter(function (m) { return m && storage.data.materi[m.id]; });

    var done = 0;
    var scoreSum = 0;
    var attempts = 0;
    attempted.forEach(function (m) {
      var entry = storage.data.materi[m.id];
      if (entry.selesai) done += 1;
      scoreSum += entry.skor;
      attempts += entry.percobaan;
    });
    var avg = attempted.length ? Math.round(scoreSum / attempted.length) : 0;

    summary.appendChild(statCard({
      label: 'Materi selesai',
      value: done + ' / ' + materiList.length,
      note: materiList.length ? 'dari total materi tersedia' : 'belum ada materi',
      highlight: true
    }));
    summary.appendChild(statCard({
      label: 'Rata-rata skor',
      value: attempted.length ? avg : '—',
      note: attempted.length ? 'dari ' + attempted.length + ' materi dikerjakan' : 'belum ada kuis dikerjakan'
    }));
    summary.appendChild(statCard({
      label: 'Total percobaan',
      value: attempts || '—',
      note: attempts ? 'kuis dikirim di perangkat ini' : 'belum ada percobaan'
    }));

    resetBtn.disabled = attempted.length === 0;
    note.hidden = storage.canPersist;

    if (!attempted.length) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    attempted.forEach(function (m) {
      var entry = storage.data.materi[m.id];
      list.appendChild(el('li', { class: 'progress-row ' + topicClass(m.topik) }, [
        el('div', { class: 'row-title' }, [
          el('a', { href: '#/materi/' + encodeURIComponent(m.id), text: m.judul }),
          el('p', {
            class: 'row-topic',
            text: m.topik + ' · ' + entry.percobaan + ' percobaan'
          })
        ]),
        el('div', { class: 'row-meter' }, [
          el('div', {
            class: 'meter',
            role: 'img',
            'aria-label': 'Skor ' + entry.skor + ' dari 100'
          }, [el('span', { style: 'width:' + entry.skor + '%' })])
        ]),
        el('div', { class: 'row-score' }, [
          el('span', { class: 'score-num', 'aria-hidden': 'true', text: String(entry.skor) }),
          el('span', { class: 'score-status', text: entry.selesai ? 'Selesai' : 'Dikerjakan' })
        ])
      ]));
    });
  }

  /* ------------------------------------------------------------------------
     Dialog hapus progress
     ------------------------------------------------------------------------ */

  function initResetDialog() {
    var dialog = $('#reset-dialog');
    var resetBtn = $('#reset-btn');
    var cancel = $('#reset-cancel');
    var confirm = $('#reset-confirm');
    if (!dialog || !resetBtn || !cancel || !confirm) return;

    resetBtn.addEventListener('click', function () {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else if (window.confirm('Hapus seluruh progress yang tersimpan?')) {
        clearProgress();
        renderProgress();
        announce('Progress berhasil dihapus.');
      }
    });

    cancel.addEventListener('click', function () {
      dialog.close();
      resetBtn.focus();
    });

    confirm.addEventListener('click', function () {
      clearProgress();
      renderProgress();
      dialog.close();
      var heading = $('#progress-title');
      if (heading) heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      announce('Progress berhasil dihapus.');
    });
  }

  /* ------------------------------------------------------------------------
     Router (hash-based, satu halaman)
     ------------------------------------------------------------------------ */

  function parseHash() {
    var raw = window.location.hash.replace(/^#\/?/, '');
    var parts = raw.split('/');
    if (parts[0] === 'materi' && parts[1]) {
      try {
        return { view: 'materi', id: decodeURIComponent(parts[1]) };
      } catch (err) {
        return { view: 'katalog' };
      }
    }
    if (parts[0] === 'progress') return { view: 'progress' };
    return { view: 'katalog' };
  }

  function showView(name, isInitial) {
    var sections = {
      katalog: 'view-katalog',
      materi: 'view-materi',
      progress: 'view-progress'
    };

    Object.keys(sections).forEach(function (key) {
      var section = document.getElementById(sections[key]);
      if (section) section.hidden = key !== name;
    });

    document.querySelectorAll('.nav-link').forEach(function (link) {
      if (link.getAttribute('data-nav') === name) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    var current = state.currentId && byId[state.currentId];
    var titles = {
      katalog: 'Katalog',
      materi: current ? current.judul : 'Materi',
      progress: 'Progress'
    };
    document.title = 'Literasi Digital · ' + titles[name];

    if (isInitial) return;

    var active = document.getElementById(sections[name]);
    var heading = active ? active.querySelector('h1') : null;
    if (heading) heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function route(isInitial) {
    var target = parseHash();

    if (target.view === 'materi' && !byId[target.id]) {
      window.location.replace('#/katalog');
      return;
    }

    if (target.view === 'materi') renderMateri(target.id);
    else if (target.view === 'progress') renderProgress();
    else renderCatalog();

    showView(target.view, isInitial);
  }

  /* ------------------------------------------------------------------------
     Mulai
     ------------------------------------------------------------------------ */

  function init() {
    loadProgress();

    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/katalog');
    }

    var shuffleBtn = $('#shuffle-btn');
    if (shuffleBtn) shuffleBtn.addEventListener('click', reshuffleCatalog);

    initResetDialog();
    window.addEventListener('hashchange', function () { route(false); });

    route(true);
  }

  init();
})();
