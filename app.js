/* aswan-release page: state, controls, the frontier chart, the level path and the table. */
(function () {
  'use strict';

  var M = window.AR;
  var $ = function (id) { return document.getElementById(id); };

  var lang = 'ar';
  var state = { target: 160, inflow: 100, eff: 86, demand: 100 };

  var I18N = {
    ar: {
      title: 'قرار البحرية',
      lede: 'السد العالي بطارية، والنهر اللي بيملاها. كل شهر بتختار تنزّل قد إيه: قد طلب الأرض، ولا أكتر عشان التيربينات. وكل متر بتنزّل بيه البحرية النهاردة هو كهرباء أقل الشهر الجاي. الأداة بتحسب أفضل خطة للسنة كلها.',
      plan: 'كهرباء السنة لو نهاية السنة على',
      price: 'ثمن المتر الواحد في البحرية',
      gwh: 'جيجاوات ساعة',
      gwh2: 'جيجاوات ساعة لكل متر',
      frontier: 'الثمن: كل متر تحتفظ بيه في البحرية',
      frontiercap: 'الأفقي: نهاية السنة على كام متر. الرأسي: أقصى كهرباء ممكنة. النقطة الحمراء = لو فتحت التيربينات كل شهر.',
      greedyDot: 'الطمع',
      frontierAxis: 'نهاية السنة على كام متر',
      path: 'البحرية على مدار السنة',
      pathcap: 'الأخضر = الخطة المحسوبة. الأحمر = الطمع. الخط المتقطع = أرضية ١٥٠ متر.',
      inputs: 'السنة',
      table: 'الخطة شهر بشهر',
      limits: 'الحدود الصادقة',
      limitsList: [
        'الوارد الشهري وطلب الأرض أرقام توضيحية على شكل سنة متوسطة، مش سلسلة قياس رسمية.',
        'منحنى مساحة البحرية تقريبي: المساحة بتزيد مع المنسوب بخط مستقيم.',
        'الكهرباء من القانون 9.81 × الكفاءة × التصريف × الفرق في المنسوب، من غير فقد في المسافة ولا في المحولات.',
        'مفيش قيود على التصريف في القنوات والترع ولا على أقصى تصريف يومي.',
        'قرار واحد كل شهر: مفيش جدولة يومية ولا أسبوعية، والطلب ثابت جوه الشهر.',
        'مفيش أعطال ولا صيانة تيربينات ولا تبخير ولا تسريب من البحرية.',
        'الأرقام بتقارن سياسات تشغيل، مش تنبؤ بالإنتاج الحقيقي.'
      ],
      foot: 'مشروع مفتوح المصدر · الكود على GitHub · رخصة MIT',
      lang: 'English',
      months: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'],
      target: 'نهاية السنة على',
      inflow: 'الوارد السنوي',
      eff: 'كفاءة التيربينات',
      demand: 'طلب الأرض',
      m: 'م',
      pct: '٪',
      cols: ['الشهر', 'الوارد', 'التصريف', 'المنسوب', 'الكهرباء'],
      units: ['', 'كم³', 'كم³', 'م', 'ج.و.س'],
      say: function (p) {
        return 'كل متر بتحتفظ بيه في البحرية بياخد منك <b><bdi dir="ltr">' + fmt(p.price) + '</bdi></b> جيجاوات ساعة في السنة. الطمع — إنك تفتح التيربينات كل شهر — بيدي <b><bdi dir="ltr">' + fmt(p.greedy.energy) + '</bdi></b> بس، وبينزل بالبحرية لـ<b><bdi dir="ltr">' + p.greedyEnd.toFixed(0) + '</bdi></b> متر' + (p.shortMonths.length ? '، وبيرجع ناقص في ' + p.shortMonths.map(function (m) { return I18N.ar.months[m]; }).join(' و') : '') + '.';
      }
    },
    en: {
      title: 'the release decision',
      lede: 'The High Dam is a battery and the river fills it. Every month you choose how much water to let go: what the land needs, or more for the turbines. Every metre you drop the lake today is less power next month. The model plans the whole year.',
      plan: 'power this year, ending at',
      price: 'price of one metre of lake',
      gwh: 'GWh',
      gwh2: 'GWh per metre',
      frontier: 'The price of holding the lake higher',
      frontiercap: 'Across: where the lake ends the year. Up: the most power you can make. Red dot: running the turbines flat out.',
      greedyDot: 'greed',
      frontierAxis: 'where the lake ends the year',
      path: 'The lake through the year',
      pathcap: 'Green: the planned year. Red: greed. Dashed line: the 150 m floor.',
      inputs: 'The year',
      table: 'The plan, month by month',
      limits: 'Honest limits',
      limitsList: [
        'Monthly inflow and downstream demand are illustrative numbers shaped like an average year, not an official measured series.',
        'The lake area curve is a straight-line approximation.',
        'Power uses 9.81 x efficiency x flow x head, with no canal losses and no transformer losses.',
        'No limits on canal capacity or on the daily release.',
        'One decision per month: no daily or weekly scheduling, and demand is flat inside a month.',
        'No turbine outages, no maintenance, no evaporation and no seepage.',
        'These numbers compare operating policies, not a forecast of real output.'
      ],
      foot: 'Open source · code on GitHub · MIT licence',
      lang: 'العربية',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      target: 'end the year at',
      inflow: 'yearly inflow',
      eff: 'turbine efficiency',
      demand: 'downstream demand',
      m: 'm',
      pct: '%',
      cols: ['month', 'inflow', 'release', 'level', 'power'],
      units: ['', 'km3', 'km3', 'm', 'GWh'],
      say: function (p) {
        return 'Every metre you keep in the lake costs <b><bdi dir="ltr">' + fmt(p.price) + '</bdi></b> GWh a year. Greed — opening the turbines every month — gives <b><bdi dir="ltr">' + fmt(p.greedy.energy) + '</bdi></b>, drops the lake to <b><bdi dir="ltr">' + p.greedyEnd.toFixed(0) + '</bdi></b> m' + (p.shortMonths.length ? ', and comes up short in ' + p.shortMonths.map(function (m) { return I18N.en.months[m]; }).join(' and ') : '') + '.';
      }
    }
  };

  var CONTROLS = [
    { k: 'target', min: 150, max: 170, step: 1, unit: 'm' },
    { k: 'inflow', min: 70, max: 130, step: 5, unit: 'pct' },
    { k: 'eff', min: 70, max: 95, step: 1, unit: 'pct' },
    { k: 'demand', min: 80, max: 140, step: 5, unit: 'pct' }
  ];

  var PRESETS = [
    { ar: 'سنة متوسطة', en: 'average year', p: { target: 160, inflow: 100, eff: 86, demand: 100 } },
    { ar: 'سنة عالية', en: 'wet year', p: { target: 160, inflow: 125, eff: 86, demand: 100 } },
    { ar: 'سنة جفاف', en: 'dry year', p: { target: 160, inflow: 80, eff: 86, demand: 100 } },
    { ar: 'تيربينات قديمة', en: 'old turbines', p: { target: 160, inflow: 100, eff: 72, demand: 100 } },
    { ar: 'بحرية على الحافة', en: 'lake on the edge', p: { target: 152, inflow: 100, eff: 86, demand: 100 } }
  ];

  function fmt(x) { return Math.round(x).toLocaleString('en-US'); }

  function scaledInflow() { return M.INFLOW.map(function (v) { return v * state.inflow / 100; }); }
  function scaledDemand() { return M.DEMAND.map(function (v) { return v * state.demand / 100; }); }

  function compute() {
    var inflow = scaledInflow(), demand = scaledDemand(), eff = state.eff / 100;
    var plan = M.dp({ inflow: inflow, demand: demand, endMin: state.target, efficiency: eff });
    var greedy = M.policyRun(M.greedyPolicy, inflow, demand, 168.0, eff);
    var front = M.frontier({ inflow: inflow, demand: demand, efficiency: eff });
    var lo = state.target > 150 ? state.target - 1 : 150;
    var hi = state.target < 170 ? state.target + 1 : 170;
    var eLo = interp(front, lo), eHi = interp(front, hi);
    var price = (eLo - eHi) / Math.max(1, hi - lo);
    return {
      plan: plan, greedy: greedy, front: front, price: price,
      greedyEnd: greedy.endLevel,
      shortMonths: greedy.rows.filter(function (r) { return r.short > 0; }).map(function (r) { return r.month; })
    };
  }

  function interp(front, x) {
    if (x <= front[0][0]) return front[0][1];
    for (var i = 1; i < front.length; i++) {
      if (x <= front[i][0]) {
        var a = front[i - 1], b = front[i];
        var t = (x - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return front[front.length - 1][1];
  }

  function setup(cv, hCss) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || 520;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(hCss * dpr);
    cv.style.height = hCss + 'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, hCss);
    return { ctx: ctx, w: w, h: hCss };
  }

  function drawFrontier(p) {
    var box = setup($('frontier'), 290);
    var ctx = box.ctx, W = box.w, H = box.h;
    var padL = 52, padR = 16, padT = 16, padB = 34;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var front = p.front;
    var xs = front.map(function (f) { return f[0]; });
    var ys = front.map(function (f) { return f[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    var y0 = Math.min.apply(null, ys) * 0.9, y1 = Math.max.apply(null, ys) * 1.02;
    var px = function (x) { return padL + (x - x0) / (x1 - x0) * plotW; };
    var py = function (y) { return padT + plotH - (y - y0) / (y1 - y0) * plotH; };

    ctx.fillStyle = '#0f1620';
    ctx.fillRect(padL, padT, plotW, plotH);

    ctx.strokeStyle = '#1e2836';
    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    for (var i = 0; i <= 4; i++) {
      var yv = y0 + (y1 - y0) * i / 4;
      ctx.beginPath(); ctx.moveTo(padL, py(yv)); ctx.lineTo(W - padR, py(yv)); ctx.stroke();
      ctx.textAlign = 'end';
      ctx.fillText(fmt(yv / 1000) + 'k', padL - 6, py(yv) + 3);
    }

    ctx.beginPath();
    front.forEach(function (f, k) {
      if (k === 0) ctx.moveTo(px(f[0]), py(f[1]));
      else ctx.lineTo(px(f[0]), py(f[1]));
    });
    ctx.strokeStyle = '#4fc3a1';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    front.forEach(function (f) {
      ctx.fillStyle = '#4fc3a1';
      ctx.beginPath(); ctx.arc(px(f[0]), py(f[1]), 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8fa1b6';
      ctx.font = '10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(f[0]), px(f[0]), H - 16);
    });

    var chosen = interp(front, state.target);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px(state.target), py(chosen), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4fc3a1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#e9eef6';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fmt(chosen), px(state.target), Math.max(py(chosen) - 12, 12));

    var gx = Math.max(x0, Math.min(x1, p.greedyEnd));
    ctx.fillStyle = '#e2705f';
    ctx.beginPath(); ctx.arc(px(gx), py(p.greedy.energy), 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2705f';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'start';
    ctx.fillText(I18N[lang].greedyDot, Math.min(px(gx) + 8, W - 90), Math.max(py(p.greedy.energy) - 8, 12));

    ctx.fillStyle = '#8fa1b6';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(I18N[lang].frontierAxis, padL + plotW / 2, H - 2);
  }

  function drawPath(p) {
    var box = setup($('path'), 290);
    var ctx = box.ctx, W = box.w, H = box.h;
    var padL = 40, padR = 16, padT = 16, padB = 34;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var plan = p.plan.path, greedy = p.greedy.rows;
    var lo = 148, hi = 176;
    var px = function (i) { return padL + (i / 12) * plotW; };
    var py = function (v) { return padT + plotH - (v - lo) / (hi - lo) * plotH; };

    ctx.fillStyle = '#0f1620';
    ctx.fillRect(padL, padT, plotW, plotH);

    ctx.strokeStyle = '#1e2836';
    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    [150, 156, 162, 168, 174].forEach(function (v) {
      ctx.beginPath(); ctx.moveTo(padL, py(v)); ctx.lineTo(W - padR, py(v)); ctx.stroke();
      ctx.textAlign = 'end';
      ctx.fillText(v + '', padL - 6, py(v) + 3);
    });

    ctx.strokeStyle = '#e2705f';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(padL, py(150)); ctx.lineTo(W - padR, py(150)); ctx.stroke();
    ctx.setLineDash([]);

    var drawLine = function (series, colour) {
      ctx.beginPath();
      ctx.moveTo(px(0), py(168));
      series.forEach(function (r, i) {
        ctx.lineTo(px(i + 1), py(r.next));
      });
      ctx.strokeStyle = colour;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };
    drawLine(greedy, '#e2705f');
    drawLine(plan, '#4fc3a1');

    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    I18N[lang].months.forEach(function (m, i) {
      ctx.fillText(m, px(i + 0.5), H - 16);
    });
  }

  function buildPresets() {
    var host = $('presets');
    host.innerHTML = '';
    PRESETS.forEach(function (pr, idx) {
      var b = document.createElement('button');
      b.textContent = pr[lang];
      b.setAttribute('data-idx', idx);
      b.addEventListener('click', function () {
        Object.keys(pr.p).forEach(function (k) { state[k] = pr.p[k]; });
        syncInputs();
        markPreset(idx);
        render();
      });
      host.appendChild(b);
    });
    markPreset(0);
  }

  function markPreset(idx) {
    Array.prototype.forEach.call($('presets').children, function (b) {
      b.classList.toggle('on', String(idx) !== 'null' && b.getAttribute('data-idx') === String(idx));
    });
  }

  function buildControls() {
    var host = $('controls');
    host.innerHTML = '';
    CONTROLS.forEach(function (c) {
      var wrap = document.createElement('div');
      wrap.className = 'ctl';
      var id = 'c-' + c.k;
      wrap.innerHTML = '<label for="' + id + '"><span id="l-' + c.k + '"></span><b id="v-' + c.k + '"></b></label>' +
        '<input type="range" id="' + id + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '">';
      host.appendChild(wrap);
      var input = wrap.querySelector('input');
      input.value = state[c.k];
      input.addEventListener('input', function () {
        state[c.k] = parseFloat(input.value);
        markPreset(null);
        render();
      });
    });
  }

  function syncInputs() {
    CONTROLS.forEach(function (c) {
      var el = $('c-' + c.k);
      if (el && String(el.value) !== String(state[c.k])) el.value = state[c.k];
    });
  }

  function showValues() {
    var T = I18N[lang];
    $('l-target').textContent = T.target;
    $('v-target').textContent = state.target + ' ' + T.m;
    $('l-inflow').textContent = T.inflow;
    $('v-inflow').textContent = state.inflow + T.pct;
    $('l-eff').textContent = T.eff;
    $('v-eff').textContent = state.eff + T.pct;
    $('l-demand').textContent = T.demand;
    $('v-demand').textContent = state.demand + T.pct;
  }

  function render() {
    var T = I18N[lang];
    var p = compute();

    $('v-energy').textContent = fmt(p.plan.energy);
    $('v-price').textContent = fmt(p.price);
    $('verdict').innerHTML = T.say(p);

    showValues();
    drawFrontier(p);
    drawPath(p);

    var head = $('thead');
    head.innerHTML = '';
    T.cols.forEach(function (c) {
      var th = document.createElement('th');
      th.textContent = c;
      head.appendChild(th);
    });

    var tb = $('tbody');
    tb.innerHTML = '';
    p.plan.path.forEach(function (row) {
      var tr = document.createElement('tr');
      var cells = [
        T.months[row.month],
        row.inflow === undefined ? M.INFLOW[row.month] * state.inflow / 100 : row.inflow,
        row.release, row.next, row.energy
      ];
      cells.forEach(function (v, i) {
        var td = document.createElement('td');
        td.className = i === 0 ? '' : 'n';
        td.textContent = i === 0 ? v : (i === 3 ? v.toFixed(1) : (i === 4 ? fmt(v) : v.toFixed(1)));
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
  }

  function applyLang() {
    var T = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('lang').textContent = T.lang;
    $('t-title').textContent = T.title;
    $('t-lede').textContent = T.lede;
    $('t-plan').innerHTML = T.plan + ' <span id="v-target">' + state.target + ' ' + T.m + '</span>';
    $('t-price').textContent = T.price;
    $('t-gwh').textContent = T.gwh;
    $('t-gwh2').textContent = T.gwh2;
    $('t-frontier').textContent = T.frontier;
    $('t-frontiercap').textContent = T.frontiercap;
    $('t-path').textContent = T.path;
    $('t-pathcap').textContent = T.pathcap;
    $('t-inputs').textContent = T.inputs;
    $('t-table').textContent = T.table;
    $('t-limits').textContent = T.limits;
    var ul = $('limits-list');
    ul.innerHTML = '';
    T.limitsList.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    $('t-foot').innerHTML = T.foot.replace('GitHub', '<a href="https://github.com/shenoudaemad/aswan-release">GitHub</a>');
    buildPresets();
    buildControls();
    render();
  }

  $('lang').addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    applyLang();
  });

  var q = (location.search.match(/[?&]lang=(ar|en)/) || [])[1];
  if (q) lang = q;

  applyLang();
})();
