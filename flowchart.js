// =========================================================================
// 程式流程控制（Program Control Flow）互動式流程圖闖關與自由繪圖引擎
// 空白流程圖元件拖曳 + 方塊內即時文字輸入 + 形狀/內容/拓樸同構批改
// =========================================================================
(function () {
  'use strict';

  const FLOW_STORAGE_KEY = 'cs_flowchart_campaign_v1';
  const LEVELS_PER_WORLD = 15;
  const SVG_W = 880;
  const DEFAULT_SVG_H = 560;
  const GRID_SIZE = 20;

  // 比照使用者上傳的 8 張教科書圖形配色與外型規格（批改只看 shape: diamond vs rect）
  const SHAPE_STYLES = {
    terminal: { shape: 'oval', fill: '#f8fafc', stroke: '#111111', w: 112, h: 42 },
    cond: { shape: 'diamond', fill: '#f3f9c4', stroke: '#111111', w: 176, h: 74 },      // 淡黃綠菱形（條件判斷）
    cond2: { shape: 'diamond', fill: '#f7e4cd', stroke: '#111111', w: 184, h: 76 },     // 暖杏色菱形（條件/迴圈判斷）
    stmtA: { shape: 'rect', fill: '#c9f7f5', stroke: '#111111', w: 156, h: 46 },        // 淺青色矩形（執行敘述）
    stmtB: { shape: 'rect', fill: '#fbe0ff', stroke: '#111111', w: 156, h: 46 },        // 淡粉紫矩形（執行敘述）
    stmtC: { shape: 'rect', fill: '#dbeafe', stroke: '#111111', w: 156, h: 46 },        // 淡天藍矩形（執行敘述）
    expr: { shape: 'rect', fill: '#f0ccb0', stroke: '#111111', w: 162, h: 46 }          // 暖橘膚色矩形（運算式/處理）
  };

  // 元件匣提供的空白通用流程圖圖形（文字由使用者拖放後自行輸入）
  const GENERIC_DOCK_SHAPES = [
    { style: 'cond', title: '條件菱形（黃綠）', placeholder: '輸入條件/運算式' },
    { style: 'cond2', title: '檢查菱形（暖杏）', placeholder: '輸入檢查條件' },
    { style: 'stmtA', title: '敘述矩形（淺青）', placeholder: '輸入敘述內容' },
    { style: 'stmtB', title: '敘述矩形（淡粉）', placeholder: '輸入敘述內容' },
    { style: 'expr', title: '處理矩形（暖橘）', placeholder: '輸入執行運算式' }
  ];

  // 與磁碟排程一致的漸進提示消失曲線
  function getFlowHintProfile(level) {
    if (level <= 2) {
      return {
        dots: 5, label: '完整引導',
        showMissingLabelCue: true, showStepHintBar: 'full',
        maxHints: Infinity, hintStyle: 'exact', solutionMode: 'always',
        gradeDetail: 'full', markWrong: true
      };
    }
    if (level <= 4) {
      return {
        dots: 4, label: '有限提示',
        showMissingLabelCue: true, showStepHintBar: 'short',
        maxHints: 2, hintStyle: 'exact', solutionMode: 'always',
        gradeDetail: 'full', markWrong: true
      };
    }
    if (level <= 6) {
      return {
        dots: 3, label: '模糊提示',
        showMissingLabelCue: false, showStepHintBar: 'minimal',
        maxHints: 1, hintStyle: 'fuzzy', solutionMode: 'after2Fails',
        gradeDetail: 'edgeOnly', markWrong: true
      };
    }
    if (level <= 9) {
      return {
        dots: 2, label: '嚴格考驗',
        showMissingLabelCue: false, showStepHintBar: 'none',
        maxHints: 0, hintStyle: 'none', solutionMode: 'none',
        gradeDetail: 'minimal', markWrong: true
      };
    }
    return {
      dots: 0, label: '無提示大師',
      showMissingLabelCue: false, showStepHintBar: 'none',
      maxHints: 0, hintStyle: 'none', solutionMode: 'none',
      gradeDetail: 'blind', markWrong: false
    };
  }

  function getFlowTierMeta(level) {
    if (level <= 2) return { short: '選擇', name: '新手暖身', cls: '' };
    if (level <= 4) return { short: '迴圈', name: '基礎迴圈', cls: '' };
    if (level <= 6) return { short: '進階', name: '經典結構', cls: 'tier-hard' };
    if (level <= 9) return { short: '巢狀', name: '刁鑽進階', cls: 'tier-hard' };
    if (level <= 14) return { short: '魔鬼', name: '魔鬼流程', cls: 'tier-extreme' };
    return { short: '煉獄', name: '無限煉獄', cls: 'tier-extreme' };
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // =========================================================
  // 文字正規化（自動包容全形、空白、結尾分號、大小寫與外層括號）
  // =========================================================
  function normalizeExpr(str) {
    if (!str) return '';
    let s = String(str)
      .replace(/[\uFF01-\uFF5E]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
      .replace(/\u3000/g, ' ')
      .replace(/\s+/g, '')
      .replace(/;+$/g, '')
      .toLowerCase();
    // 剝除外層對稱括號，例如 (x>0) -> x>0
    while (s.startsWith('(') && s.endsWith(')') && s.length > 2) {
      let depth = 0, wrapsAll = true;
      for (let i = 0; i < s.length - 1; i++) {
        if (s[i] === '(') depth++;
        else if (s[i] === ')') depth--;
        if (depth === 0) { wrapsAll = false; break; }
      }
      if (wrapsAll) s = s.slice(1, -1);
      else break;
    }
    return s;
  }

  function makeExpectedNode(key, label, style, sx, sy, extraAccepts = []) {
    const shapeKind = SHAPE_STYLES[style].shape; // 'diamond' | 'rect'
    const baseAccepts = [label, ...extraAccepts];
    // 自動相容「檢查XXX / 執行XXX」等教科書常見前綴寫法
    if (shapeKind === 'diamond') {
      baseAccepts.push(`檢查${label}`, `判斷${label}`);
    } else {
      baseAccepts.push(`執行${label}`);
    }
    // 常見 i++ 與 i+=1 / i=i+1 等價相容
    const normLabel = normalizeExpr(label);
    const incMatch = normLabel.match(/^([a-z_]\w*)\+\+$/);
    if (incMatch) {
      const v = incMatch[1];
      baseAccepts.push(`${v}+=1`, `${v}=${v}+1`, `++${v}`);
    }
    const decMatch = normLabel.match(/^([a-z_]\w*)--$/);
    if (decMatch) {
      const v = decMatch[1];
      baseAccepts.push(`${v}-=1`, `${v}=${v}-1`, `--${v}`);
    }
    return {
      key,
      label,
      style,
      shapeKind,
      sx,
      sy,
      acceptsSet: new Set(baseAccepts.map(normalizeExpr).filter(Boolean))
    };
  }

  // =========================================================
  // 無限關卡 C 語言程式流程控制題目生成器
  // =========================================================
  function generateFlowPuzzle(level, forcedHardIdx = null) {
    const tier = getFlowTierMeta(level);
    const condPairs = [
      ['x > 0', 'x % 2 == 0', 'sum += x', 'count++', 'x = 0'],
      ['n >= 10', 'n < 100', 'ans += n', 'n -= 2', 'flag = 1'],
      ['score >= 90', 'score >= 60', 'grade = A', 'grade = B', 'grade = F'],
      ['a > b', 'b > 0', 'max = a', 'max = b', 'a = b'],
      ['temp > 30', 'hum > 70', 'openFan()', 'warn()', 'sleep()']
    ];
    const loopVars = [
      { e1: 'i = 0', e2: 'i < 10', e3: 'i++', c1: 'i % 2 == 0', a: 'sum += i', b: 'odd++', c: 'print(sum)' },
      { e1: 'k = 1', e2: 'k <= n', e3: 'k += 2', c1: 'k == 5', a: 'total += k', b: 'skip++', c: 'done()' },
      { e1: 'idx = 0', e2: 'idx < len', e3: 'idx++', c1: 'arr[idx] < 0', a: 'pos++', b: 'neg++', c: 'finish()' }
    ];

    const cp = pick(condPairs);
    const lv = pick(loopVars);

    const makeSpec = (title, code, nodes, edges) => ({
      level,
      tierName: tier.name,
      tierClass: tier.cls,
      title,
      code,
      requiredNodes: nodes,
      expectedEdges: edges
    });

    if (level === 1) {
      return makeSpec(
        '單向選擇結構（if）',
        'if (運算式) {\n    敘述 A;\n}',
        [
          makeExpectedNode('cond', '運算式', 'cond', 440, 180),
          makeExpectedNode('a', '敘述 A', 'stmtA', 440, 330)
        ],
        [
          { from: 'start', to: 'cond', label: '' },
          { from: 'cond', to: 'a', label: 'T' },
          { from: 'a', to: 'end', label: '' },
          { from: 'cond', to: 'end', label: 'F' }
        ]
      );
    }

    if (level === 2) {
      return makeSpec(
        '雙向選擇結構（if-else）',
        'if (運算式) {\n    敘述 A;\n} else {\n    敘述 B;\n}',
        [
          makeExpectedNode('cond', '運算式', 'cond', 440, 180),
          makeExpectedNode('a', '敘述 A', 'stmtA', 260, 330),
          makeExpectedNode('b', '敘述 B', 'stmtB', 620, 330)
        ],
        [
          { from: 'start', to: 'cond', label: '' },
          { from: 'cond', to: 'a', label: 'T' },
          { from: 'cond', to: 'b', label: 'F' },
          { from: 'a', to: 'end', label: '' },
          { from: 'b', to: 'end', label: '' }
        ]
      );
    }

    if (level === 3) {
      return makeSpec(
        '前測迴圈結構（while）',
        'while (運算式) {\n    敘述 A;\n}',
        [
          makeExpectedNode('cond', '運算式', 'cond', 440, 180),
          makeExpectedNode('a', '敘述 A', 'stmtA', 440, 330)
        ],
        [
          { from: 'start', to: 'cond', label: '' },
          { from: 'cond', to: 'a', label: 'T' },
          { from: 'a', to: 'cond', label: '' },
          { from: 'cond', to: 'end', label: 'F' }
        ]
      );
    }

    if (level === 4) {
      return makeSpec(
        '後測迴圈結構（do-while）',
        'do {\n    敘述 A;\n} while (運算式);',
        [
          makeExpectedNode('a', '敘述 A', 'stmtA', 440, 170),
          makeExpectedNode('cond', '運算式', 'cond', 440, 320)
        ],
        [
          { from: 'start', to: 'a', label: '' },
          { from: 'a', to: 'cond', label: '' },
          { from: 'cond', to: 'a', label: 'T' },
          { from: 'cond', to: 'end', label: 'F' }
        ]
      );
    }

    if (level === 5) {
      return makeSpec(
        '計數迴圈結構（for）',
        'for (運算式1; 運算式2; 運算式3) {\n    敘述 A;\n}',
        [
          makeExpectedNode('e1', '執行運算式1', 'expr', 440, 130, ['運算式1']),
          makeExpectedNode('e2', '檢查運算式2', 'cond2', 440, 240, ['運算式2']),
          makeExpectedNode('a', '敘述 A', 'stmtA', 440, 355),
          makeExpectedNode('e3', '執行運算式3', 'expr', 440, 440, ['運算式3'])
        ],
        [
          { from: 'start', to: 'e1', label: '' },
          { from: 'e1', to: 'e2', label: '' },
          { from: 'e2', to: 'a', label: 'T' },
          { from: 'a', to: 'e3', label: '' },
          { from: 'e3', to: 'e2', label: '' },
          { from: 'e2', to: 'end', label: 'F' }
        ]
      );
    }

    if (level === 6) {
      const [c1, c2, sA, sB, sC] = cp;
      return makeSpec(
        '多重階梯選擇（if - else if - else）',
        `if (${c1}) {\n    ${sA};\n} else if (${c2}) {\n    ${sB};\n} else {\n    ${sC};\n}`,
        [
          makeExpectedNode('c1', c1, 'cond', 360, 155),
          makeExpectedNode('a', sA, 'stmtA', 180, 290),
          makeExpectedNode('c2', c2, 'cond2', 540, 280),
          makeExpectedNode('b', sB, 'stmtB', 420, 410),
          makeExpectedNode('c', sC, 'stmtC', 680, 410)
        ],
        [
          { from: 'start', to: 'c1', label: '' },
          { from: 'c1', to: 'a', label: 'T' },
          { from: 'a', to: 'end', label: '' },
          { from: 'c1', to: 'c2', label: 'F' },
          { from: 'c2', to: 'b', label: 'T' },
          { from: 'b', to: 'end', label: '' },
          { from: 'c2', to: 'c', label: 'F' },
          { from: 'c', to: 'end', label: '' }
        ]
      );
    }

    const midTemplates = [
      () => makeSpec(
        '迴圈與強制跳出（while + break）',
        `while (${lv.e2}) {\n    if (${lv.c1})\n        break;\n    ${lv.a};\n}`,
        [
          makeExpectedNode('c1', lv.e2, 'cond2', 440, 150),
          makeExpectedNode('c2', lv.c1, 'cond', 440, 275),
          makeExpectedNode('a', lv.a, 'stmtA', 440, 400)
        ],
        [
          { from: 'start', to: 'c1', label: '' },
          { from: 'c1', to: 'end', label: 'F' },
          { from: 'c1', to: 'c2', label: 'T' },
          { from: 'c2', to: 'end', label: 'T' },
          { from: 'c2', to: 'a', label: 'F' },
          { from: 'a', to: 'c1', label: '' }
        ]
      ),
      () => makeSpec(
        '計數迴圈跳過本次（for + continue）',
        `for (${lv.e1}; ${lv.e2}; ${lv.e3}) {\n    if (${lv.c1})\n        continue;\n    ${lv.a};\n}`,
        [
          makeExpectedNode('e1', lv.e1, 'expr', 440, 120),
          makeExpectedNode('e2', lv.e2, 'cond2', 440, 215),
          makeExpectedNode('c1', lv.c1, 'cond', 440, 315),
          makeExpectedNode('a', lv.a, 'stmtA', 270, 410),
          makeExpectedNode('e3', lv.e3, 'expr', 580, 410)
        ],
        [
          { from: 'start', to: 'e1', label: '' },
          { from: 'e1', to: 'e2', label: '' },
          { from: 'e2', to: 'end', label: 'F' },
          { from: 'e2', to: 'c1', label: 'T' },
          { from: 'c1', to: 'e3', label: 'T' },
          { from: 'c1', to: 'a', label: 'F' },
          { from: 'a', to: 'e3', label: '' },
          { from: 'e3', to: 'e2', label: '' }
        ]
      ),
      () => makeSpec(
        '迴圈內含雙分支（while + if-else）',
        `while (${lv.e2}) {\n    if (${lv.c1}) {\n        ${lv.a};\n    } else {\n        ${lv.b};\n    }\n}`,
        [
          makeExpectedNode('c1', lv.e2, 'cond2', 440, 150),
          makeExpectedNode('c2', lv.c1, 'cond', 440, 270),
          makeExpectedNode('a', lv.a, 'stmtA', 260, 390),
          makeExpectedNode('b', lv.b, 'stmtB', 620, 390)
        ],
        [
          { from: 'start', to: 'c1', label: '' },
          { from: 'c1', to: 'end', label: 'F' },
          { from: 'c1', to: 'c2', label: 'T' },
          { from: 'c2', to: 'a', label: 'T' },
          { from: 'c2', to: 'b', label: 'F' },
          { from: 'a', to: 'c1', label: '' },
          { from: 'b', to: 'c1', label: '' }
        ]
      ),
      () => {
        const [c1, c2, sA, sB, sC] = cp;
        return makeSpec(
          '巢狀條件判斷（Nested if-else）',
          `if (${c1}) {\n    if (${c2}) {\n        ${sA};\n    } else {\n        ${sB};\n    }\n} else {\n    ${sC};\n}`,
          [
            makeExpectedNode('c1', c1, 'cond', 440, 150),
            makeExpectedNode('c2', c2, 'cond2', 290, 275),
            makeExpectedNode('a', sA, 'stmtA', 180, 400),
            makeExpectedNode('b', sB, 'stmtB', 400, 400),
            makeExpectedNode('c', sC, 'stmtC', 670, 330)
          ],
          [
            { from: 'start', to: 'c1', label: '' },
            { from: 'c1', to: 'c2', label: 'T' },
            { from: 'c2', to: 'a', label: 'T' },
            { from: 'c2', to: 'b', label: 'F' },
            { from: 'c1', to: 'c', label: 'F' },
            { from: 'a', to: 'end', label: '' },
            { from: 'b', to: 'end', label: '' },
            { from: 'c', to: 'end', label: '' }
          ]
        );
      }
    ];

    if (level <= 9) return midTemplates[(level - 7) % midTemplates.length]();

    const hardTemplates = [
      () => {
        const [, , sA, sB, sC] = cp;
        return makeSpec(
          'switch 貫穿陷阱（無 break Fall-through！）',
          `switch (k) {\n  case 1:\n    ${sA};   // 注意：無 break!\n  case 2:\n    ${sB};\n    break;\n  default:\n    ${sC};\n}`,
          [
            makeExpectedNode('d1', 'k == 1', 'cond', 360, 155, ['case1', 'k=1']),
            makeExpectedNode('a', sA, 'stmtA', 180, 280),
            makeExpectedNode('d2', 'k == 2', 'cond2', 550, 270, ['case2', 'k=2']),
            makeExpectedNode('b', sB, 'stmtB', 350, 405),
            makeExpectedNode('c', sC, 'stmtC', 680, 405)
          ],
          [
            { from: 'start', to: 'd1', label: '' },
            { from: 'd1', to: 'a', label: 'T' },
            { from: 'a', to: 'b', label: '' },
            { from: 'b', to: 'end', label: '' },
            { from: 'd1', to: 'd2', label: 'F' },
            { from: 'd2', to: 'b', label: 'T' },
            { from: 'd2', to: 'c', label: 'F' },
            { from: 'c', to: 'end', label: '' }
          ]
        );
      },
      () => {
        const [c1, c2, sA, sB] = cp;
        return makeSpec(
          '短路邏輯展開（if (A && B)）',
          `// 限制：請展開短路邏輯（拆成兩個獨立判斷菱形）\nif (${c1} && ${c2}) {\n    ${sA};\n} else {\n    ${sB};\n}`,
          [
            makeExpectedNode('c1', c1, 'cond', 440, 155),
            makeExpectedNode('c2', c2, 'cond2', 280, 280),
            makeExpectedNode('a', sA, 'stmtA', 280, 410),
            makeExpectedNode('b', sB, 'stmtB', 610, 360)
          ],
          [
            { from: 'start', to: 'c1', label: '' },
            { from: 'c1', to: 'c2', label: 'T' },
            { from: 'c1', to: 'b', label: 'F' },
            { from: 'c2', to: 'a', label: 'T' },
            { from: 'c2', to: 'b', label: 'F' },
            { from: 'a', to: 'end', label: '' },
            { from: 'b', to: 'end', label: '' }
          ]
        );
      },
      () => {
        const [c1, c2, sA, sB] = cp;
        return makeSpec(
          '短路邏輯展開（if (A || B)）',
          `// 限制：請展開短路邏輯（拆成兩個獨立判斷菱形）\nif (${c1} || ${c2}) {\n    ${sA};\n} else {\n    ${sB};\n}`,
          [
            makeExpectedNode('c1', c1, 'cond', 440, 155),
            makeExpectedNode('c2', c2, 'cond2', 600, 280),
            makeExpectedNode('a', sA, 'stmtA', 270, 360),
            makeExpectedNode('b', sB, 'stmtB', 600, 410)
          ],
          [
            { from: 'start', to: 'c1', label: '' },
            { from: 'c1', to: 'a', label: 'T' },
            { from: 'c1', to: 'c2', label: 'F' },
            { from: 'c2', to: 'a', label: 'T' },
            { from: 'c2', to: 'b', label: 'F' },
            { from: 'a', to: 'end', label: '' },
            { from: 'b', to: 'end', label: '' }
          ]
        );
      },
      () => makeSpec(
        '後測迴圈跳過本次（do-while + continue）',
        `do {\n    if (${lv.c1})\n        continue;\n    ${lv.a};\n} while (${lv.e2});`,
        [
          makeExpectedNode('c1', lv.c1, 'cond', 440, 155),
          makeExpectedNode('a', lv.a, 'stmtA', 290, 280),
          makeExpectedNode('c2', lv.e2, 'cond2', 440, 395)
        ],
        [
          { from: 'start', to: 'c1', label: '' },
          { from: 'c1', to: 'c2', label: 'T' },
          { from: 'c1', to: 'a', label: 'F' },
          { from: 'a', to: 'c2', label: '' },
          { from: 'c2', to: 'c1', label: 'T' },
          { from: 'c2', to: 'end', label: 'F' }
        ]
      ),
      () => makeSpec(
        '計數迴圈複合結構（for + if + break + 收尾）',
        `for (${lv.e1}; ${lv.e2}; ${lv.e3}) {\n    if (${lv.c1}) break;\n    ${lv.a};\n}\n${lv.c};`,
        [
          makeExpectedNode('e1', lv.e1, 'expr', 440, 115),
          makeExpectedNode('e2', lv.e2, 'cond2', 440, 205),
          makeExpectedNode('c1', lv.c1, 'cond', 300, 305),
          makeExpectedNode('a', lv.a, 'stmtA', 180, 405),
          makeExpectedNode('e3', lv.e3, 'expr', 390, 405),
          makeExpectedNode('c', lv.c, 'stmtC', 680, 385)
        ],
        [
          { from: 'start', to: 'e1', label: '' },
          { from: 'e1', to: 'e2', label: '' },
          { from: 'e2', to: 'c1', label: 'T' },
          { from: 'e2', to: 'c', label: 'F' },
          { from: 'c1', to: 'c', label: 'T' },
          { from: 'c1', to: 'a', label: 'F' },
          { from: 'a', to: 'e3', label: '' },
          { from: 'e3', to: 'e2', label: '' },
          { from: 'c', to: 'end', label: '' }
        ]
      )
    ];

    if (typeof forcedHardIdx === 'number' && forcedHardIdx >= 0) {
      return hardTemplates[forcedHardIdx % hardTemplates.length]();
    }
    return pick(level <= 14 ? hardTemplates : [...hardTemplates, ...midTemplates])();
  }

  // =========================================================
  // 狀態初始化與持久化
  // =========================================================
  function loadProgress() {
    try {
      const raw = localStorage.getItem(FLOW_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Number(p.unlockedLevel) || 1),
          stars: p.stars && typeof p.stars === 'object' ? p.stars : {},
          streak: Math.max(0, Number(p.streak) || 0)
        };
      }
    } catch (_) {}
    return { unlockedLevel: 1, stars: {}, streak: 0 };
  }

  function saveProgress() {
    try {
      localStorage.setItem(FLOW_STORAGE_KEY, JSON.stringify({
        unlockedLevel: state.unlockedLevel,
        stars: state.stars,
        streak: state.streak
      }));
    } catch (_) {}
    if (window.CloudAuth && typeof window.CloudAuth.scheduleSync === 'function') {
      window.CloudAuth.scheduleSync();
    }
  }

  function reloadFromStorage() {
    const p = loadProgress();
    state.unlockedLevel = p.unlockedLevel;
    state.stars = p.stars;
    state.streak = p.streak;
    state.level = Math.min(state.level, state.unlockedLevel);
    state.worldPage = Math.ceil(state.unlockedLevel / LEVELS_PER_WORLD);
    state.resetConfirmArmed = false;
    if (state.view === 'play' && state.level > state.unlockedLevel) {
      state.view = 'map';
      state.puzzle = null;
    }
    renderAll();
  }

  const saved = loadProgress();
  const state = {
    subMode: 'challenge',
    view: 'map',
    worldPage: Math.ceil(saved.unlockedLevel / LEVELS_PER_WORLD),
    unlockedLevel: saved.unlockedLevel,
    stars: saved.stars,
    streak: saved.streak,
    level: 1,
    puzzle: null,

    challengeCanvas: { nodes: [], edges: [], undoStack: [], nextNodeId: 1, nextEdgeId: 1 },
    freeCanvas: {
      nodes: [
        { id: 'start', key: 'start', label: '開始', style: 'terminal', x: 440, y: 46, fixed: true },
        { id: 'end', key: 'end', label: '結束', style: 'terminal', x: 440, y: 496, fixed: true }
      ],
      edges: [],
      undoStack: [],
      nextNodeId: 1,
      nextEdgeId: 1
    },

    arrowToolActive: false,
    wirePendingFromId: null,
    selected: null,
    editingNodeId: null,   // 正在內嵌編輯文字的節點 ID
    gradeResult: null,
    showSolution: false,
    wrongAttempts: 0,
    hintsUsed: 0,
    viewedSolution: false,
    passedThisPuzzle: false,
    resetConfirmArmed: false,
    mapToastTimer: null
  };

  let nodeDrag = null;
  let dockDrag = null;
  let wireDrag = null;
  let hoveredNodeId = null;
  let hoveredEdgeId = null;
  let lastNodeTap = { nodeId: null, time: 0 };
  let editorOpenedAt = 0;
  let initialized = false;
  let lastWindowWidth = window.innerWidth;
  let redockCodeCardFn = null;

  function safeSetCapture(el, pointerId) {
    try { el.setPointerCapture(pointerId); } catch (_) {}
  }
  function safeReleaseCapture(el, pointerId) {
    try { if (el.hasPointerCapture && el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId); } catch (_) {}
  }

  function getCurrentSvgH(svg) {
    return (svg && svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.height) || DEFAULT_SVG_H;
  }

  function findOpenSpawnPos(canvas) {
    const candidates = [
      { x: 440, y: 180 }, { x: 440, y: 280 }, { x: 440, y: 380 },
      { x: 240, y: 240 }, { x: 640, y: 240 }, { x: 240, y: 360 }, { x: 640, y: 360 }
    ];
    for (const pt of candidates) {
      if (!canvas.nodes.some(n => Math.abs(n.x - pt.x) < 70 && Math.abs(n.y - pt.y) < 55)) return pt;
    }
    const idx = canvas.nodes.length;
    return {
      x: Math.max(110, Math.min(SVG_W - 110, snap(200 + (idx * 60) % 480))),
      y: Math.max(100, Math.min(DEFAULT_SVG_H - 100, snap(140 + ((idx * 50) % 280))))
    };
  }

  function deleteSelectedItem() {
    if (!state.selected || (state.subMode === 'challenge' && state.showSolution)) return;
    const c = activeCanvas();
    if (state.selected.kind === 'node') {
      const nd = c.nodes.find(n => n.id === state.selected.id);
      if (!nd || nd.fixed) return;
      if (state.editingNodeId === nd.id) closeInlineEditor(false);
      pushUndo();
      c.nodes = c.nodes.filter(n => n.id !== nd.id);
      c.edges = c.edges.filter(ed => ed.from !== nd.id && ed.to !== nd.id);
      if (state.wirePendingFromId === nd.id) state.wirePendingFromId = null;
      state.selected = null;
      if (state.subMode === 'challenge') state.gradeResult = null;
      renderAll();
    } else if (state.selected.kind === 'edge') {
      pushUndo();
      c.edges = c.edges.filter(ed => ed.id !== state.selected.id);
      state.selected = null;
      if (state.subMode === 'challenge') state.gradeResult = null;
      renderAll();
    }
  }

  // =========================================================
  // 輔助工具函式
  // =========================================================
  const activeCanvas = () => state.subMode === 'challenge' ? state.challengeCanvas : state.freeCanvas;
  const snap = (v) => Math.round(v / GRID_SIZE) * GRID_SIZE;

  function getNodeDims(node) {
    const spec = SHAPE_STYLES[node.style] || SHAPE_STYLES.stmtA;
    const displayLen = Math.max((node.label || '').length, 5);
    const extraW = Math.max(0, (displayLen - 7) * 11);
    return {
      shape: spec.shape,
      fill: spec.fill,
      stroke: spec.stroke,
      w: Math.min(236, spec.w + extraW),
      h: spec.h
    };
  }

  function getPorts(node) {
    const d = getNodeDims(node);
    return {
      top: { x: node.x, y: node.y - d.h / 2 },
      bottom: { x: node.x, y: node.y + d.h / 2 },
      left: { x: node.x - d.w / 2, y: node.y },
      right: { x: node.x + d.w / 2, y: node.y }
    };
  }

  function snapshotCanvas() {
    const c = activeCanvas();
    return {
      nodes: c.nodes.map(n => ({ ...n })),
      edges: c.edges.map(e => ({ ...e })),
      nextNodeId: c.nextNodeId,
      nextEdgeId: c.nextEdgeId
    };
  }

  function pushUndo(snapObj) {
    const c = activeCanvas();
    c.undoStack.push(snapObj || snapshotCanvas());
    if (c.undoStack.length > 60) c.undoStack.shift();
  }

  function restoreUndo() {
    closeInlineEditor(false);
    const c = activeCanvas();
    if (c.undoStack.length === 0) return;
    const snapObj = c.undoStack.pop();
    c.nodes = snapObj.nodes;
    c.edges = snapObj.edges;
    c.nextNodeId = snapObj.nextNodeId;
    c.nextEdgeId = snapObj.nextEdgeId;
    state.selected = null;
    if (state.subMode === 'challenge') state.gradeResult = null;
    renderAll();
  }

  function svgCreate(tag, attrs = {}, text = null) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    if (text !== null) el.textContent = text;
    return el;
  }

  function clientToSvg(svg, clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    return {
      x: ((clientX - rect.left) / rect.width) * vb.width,
      y: ((clientY - rect.top) / rect.height) * vb.height,
      inside: clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
    };
  }

  // =========================================================
  // 方塊內嵌即時文字輸入框（支援中文注音 IME，完全取代 prompt）
  // =========================================================
  function ensureInlineInputEl() {
    let input = document.getElementById('flow-inline-input');
    if (input) return input;
    const stage = document.getElementById('flow-svg')?.parentElement;
    if (!stage) return null;
    stage.style.position = 'relative';

    input = document.createElement('input');
    input.id = 'flow-inline-input';
    input.type = 'text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.className = 'diagram-serif';
    Object.assign(input.style, {
      position: 'absolute',
      display: 'none',
      zIndex: '40',
      transform: 'translate(-50%, -50%)',
      textAlign: 'center',
      fontSize: '16px',
      fontWeight: '600',
      color: '#111111',
      background: 'rgba(255, 255, 255, 0.96)',
      border: '2px solid #2563eb',
      borderRadius: '6px',
      padding: '3px 6px',
      outline: 'none',
      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.22)'
    });

    input.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return; // 完整支援中文輸入法選字 Enter！
      if (e.key === 'Enter') {
        e.preventDefault();
        closeInlineEditor(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeInlineEditor(false);
      }
      e.stopPropagation();
    });
    input.addEventListener('blur', () => {
      if (!state.editingNodeId) return;
      // 手機雙擊或放下圖形開啟編輯框時，瀏覽器隨後補發的相容點擊事件會瞬間搶走焦點；400ms 內自動搶回焦點不關閉
      if (Date.now() - editorOpenedAt < 400) {
        setTimeout(() => {
          if (state.editingNodeId && document.activeElement !== input) {
            input.focus();
          }
        }, 30);
        return;
      }
      closeInlineEditor(true);
    });
    input.addEventListener('pointerdown', (e) => e.stopPropagation());
    input.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    input.addEventListener('click', (e) => e.stopPropagation());

    stage.appendChild(input);
    return input;
  }

  function openInlineEditor(nodeId) {
    if (state.subMode === 'challenge' && state.showSolution) return;
    const c = activeCanvas();
    const node = c.nodes.find(n => n.id === nodeId);
    if (!node || node.fixed) return;

    const svg = document.getElementById('flow-svg');
    const input = ensureInlineInputEl();
    if (!svg || !input) return;

    const vb = svg.viewBox.baseVal;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const d = getNodeDims(node);
    const scaleX = rect.width / vb.width;
    const scaleY = rect.height / vb.height;
    const px = node.x * scaleX;
    const py = node.y * scaleY;
    const boxW = Math.max(106, Math.min(200, (d.shape === 'diamond' ? d.w * 0.66 : d.w * 0.88) * scaleX));

    state.editingNodeId = node.id;
    state.selected = { kind: 'node', id: node.id };
    editorOpenedAt = Date.now();

    input.value = node.label || '';
    input.placeholder = d.shape === 'diamond' ? '輸入條件/運算式' : '輸入敘述內容';
    input.style.left = `${px}px`;
    input.style.top = `${py}px`;
    input.style.width = `${boxW}px`;
    input.style.display = 'block';

    renderFlowSvg();
    input.focus();
    try { input.setSelectionRange(0, input.value.length); } catch (_) {}
  }

  function closeInlineEditor(commit = true) {
    const input = document.getElementById('flow-inline-input');
    const editId = state.editingNodeId;
    if (!editId) {
      if (input) input.style.display = 'none';
      return;
    }
    state.editingNodeId = null;
    if (input) input.style.display = 'none';

    if (commit && input) {
      const c = activeCanvas();
      const node = c.nodes.find(n => n.id === editId);
      if (node) {
        const nextVal = input.value.trim().slice(0, 28);
        if (nextVal !== node.label) {
          pushUndo();
          node.label = nextVal;
          if (state.subMode === 'challenge') state.gradeResult = null;
        }
      }
    }
    renderAll();
  }

  // =========================================================
  // 正交折線路由與避障演算法（支援水平直連、斜向 L 折、跨障拱橋與外側迴圈走廊）
  // =========================================================
  function segHitsRect(p1, p2, minX, maxX, minY, maxY) {
    const sMinX = Math.min(p1.x, p2.x), sMaxX = Math.max(p1.x, p2.x);
    const sMinY = Math.min(p1.y, p2.y), sMaxY = Math.max(p1.y, p2.y);
    return sMaxX >= minX && sMinX <= maxX && sMaxY >= minY && sMinY <= maxY;
  }

  function countPathHits(pts, allNodes, fromNode, toNode) {
    let hits = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (Math.hypot(b.x - a.x, b.y - a.y) < 0.5) continue;
      if (a.x < 10 || a.x > SVG_W - 10 || b.x < 10 || b.x > SVG_W - 10 || a.y < 10 || b.y < 10) hits += 4;
      for (const o of allNodes) {
        const od = getNodeDims(o);
        if (o.id === fromNode.id || o.id === toNode.id) {
          // 嚴禁任何線段穿透起點或終點節點內部（根治水平拉線穿框問題！）
          const ix1 = o.x - od.w / 2 + 6, ix2 = o.x + od.w / 2 - 6;
          const iy1 = o.y - od.h / 2 + 5, iy2 = o.y + od.h / 2 - 5;
          if (ix1 < ix2 && iy1 < iy2 && segHitsRect(a, b, ix1, ix2, iy1, iy2)) hits += 20;
        } else {
          const pad = 6;
          if (segHitsRect(a, b, o.x - od.w / 2 - pad, o.x + od.w / 2 + pad, o.y - od.h / 2 - pad, o.y + od.h / 2 + pad)) {
            hits += 10;
          }
        }
      }
    }
    return hits;
  }

  function computeEdgeRoute(fromNode, toNode, edgeIndex = 0, allNodes = [], allEdges = []) {
    const pf = getPorts(fromNode);
    const pt = getPorts(toNode);
    const df = getNodeDims(fromNode);
    const dt = getNodeDims(toNode);
    const dx = toNode.x - fromNode.x;
    const dy = toNode.y - fromNode.y;

    const entryTip = (side) => {
      if (side === 'top') return { x: pt.top.x, y: pt.top.y - 3 };
      if (side === 'bottom') return { x: pt.bottom.x, y: pt.bottom.y + 3 };
      if (side === 'left') return { x: pt.left.x - 3, y: pt.left.y };
      return { x: pt.right.x + 3, y: pt.right.y };
    };

    const hasReverse = allEdges.some(e => e.from === toNode.id && e.to === fromNode.id);
    const targetHasBottomOut = allEdges.some(e => {
      if (e.from !== toNode.id) return false;
      const tn = allNodes.find(n => n.id === e.to);
      return tn && tn.y > toNode.y + 20 && Math.abs(tn.x - toNode.x) < 40;
    });
    const isFromSideBusy = (side) => allEdges.some(e => {
      if (e.from === fromNode.id && e.to === toNode.id) return false;
      const otherId = e.from === fromNode.id ? e.to : (e.to === fromNode.id ? e.from : null);
      if (!otherId) return false;
      const o = allNodes.find(n => n.id === otherId);
      if (!o) return false;
      const odx = o.x - fromNode.x, ody = o.y - fromNode.y;
      if (side === 'right') return odx > 40 && Math.abs(ody) < 48;
      if (side === 'left') return odx < -40 && Math.abs(ody) < 48;
      if (side === 'top') return ody < -20 && Math.abs(odx) < 60;
      return ody > 20 && Math.abs(odx) < 60;
    });

    const candidates = [];
    const addCand = (rawPts, labelPos, bias = 0) => {
      const pts = [rawPts[0]];
      for (let i = 1; i < rawPts.length; i++) {
        const prev = pts[pts.length - 1];
        if (Math.hypot(rawPts[i].x - prev.x, rawPts[i].y - prev.y) >= 0.5) pts.push(rawPts[i]);
      }
      if (pts.length < 2) return;
      const hits = countPathHits(pts, allNodes, fromNode, toNode);
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      const bends = Math.max(0, pts.length - 2);
      const score = hits * 10000 + len + bends * 38 + bias;
      candidates.push({ points: pts, labelPos, score });
    };

    // 1. 水平同列直連 / Z 字微調（右連或左連，根治同列互連繞遠穿框！）
    if (pt.left.x >= pf.right.x + 12) {
      const tip = entryTip('left');
      if (Math.abs(dy) <= 10) {
        addCand([pf.right, { x: tip.x, y: pf.right.y }], { x: (pf.right.x + tip.x) / 2, y: pf.right.y - 11 }, hasReverse ? 600 : -70);
      } else if (Math.abs(dy) <= 44) {
        const midX = (pf.right.x + tip.x) / 2;
        addCand([pf.right, { x: midX, y: pf.right.y }, { x: midX, y: tip.y }, tip], { x: (pf.right.x + midX) / 2, y: pf.right.y - 10 }, hasReverse ? 600 : -35);
      }
    }
    if (pf.left.x >= pt.right.x + 12) {
      const tip = entryTip('right');
      if (Math.abs(dy) <= 10) {
        addCand([pf.left, { x: tip.x, y: pf.left.y }], { x: (pf.left.x + tip.x) / 2, y: pf.left.y - 11 }, hasReverse ? 600 : -70);
      } else if (Math.abs(dy) <= 44) {
        const midX = (pf.left.x + tip.x) / 2;
        addCand([pf.left, { x: midX, y: pf.left.y }, { x: midX, y: tip.y }, tip], { x: (pf.left.x + midX) / 2, y: pf.left.y - 10 }, hasReverse ? 600 : -35);
      }
    }

    // 2. 垂直向下直連 & 垂直向上直連（無反向重疊線時）
    if (dy > 16 && Math.abs(dx) <= 20 && pt.top.y >= pf.bottom.y + 8) {
      const tip = entryTip('top');
      addCand([pf.bottom, { x: pf.bottom.x, y: tip.y }], { x: pf.bottom.x + 42, y: (pf.bottom.y + tip.y) / 2 + 4 }, hasReverse ? 600 : -85);
    }
    if (dy < -16 && Math.abs(dx) <= 20 && pf.top.y >= pt.bottom.y + 8 && !hasReverse) {
      const tip = entryTip('bottom');
      addCand([pf.top, { x: pf.top.x, y: tip.y }], { x: pf.top.x + 42, y: (pf.top.y + tip.y) / 2 + 4 }, targetHasBottomOut ? 180 : -20);
    }

    // 3. 向下斜向路徑（菱形側出進頂端、底出 Z 折進頂端、底出 L 折進側端）
    if (dy > 14) {
      if (Math.abs(dx) > 16) {
        if (df.shape === 'diamond') {
          const sideName = dx > 0 ? 'right' : 'left';
          const exitPort = dx > 0 ? pf.right : pf.left;
          const tipTop = entryTip('top');
          const clearSideX = dx > 0 ? tipTop.x >= exitPort.x + 14 : tipTop.x <= exitPort.x - 14;
          if (clearSideX && tipTop.y >= exitPort.y + 10) {
            addCand(
              [exitPort, { x: tipTop.x, y: exitPort.y }, tipTop],
              { x: exitPort.x + (dx > 0 ? Math.min(56, (tipTop.x - exitPort.x) * 0.48) : Math.max(-56, (tipTop.x - exitPort.x) * 0.48)), y: exitPort.y - 10 },
              (isFromSideBusy(sideName) ? 140 : -60)
            );
          }
        }
        const tipSide = entryTip(dx > 0 ? 'left' : 'right');
        const clearMergeX = dx > 0 ? tipSide.x >= pf.bottom.x + 14 : pf.bottom.x >= tipSide.x + 14;
        if (clearMergeX && tipSide.y >= pf.bottom.y + 14) {
          addCand(
            [pf.bottom, { x: pf.bottom.x, y: tipSide.y }, tipSide],
            { x: pf.bottom.x + (dx > 0 ? 36 : -36), y: (pf.bottom.y + tipSide.y) / 2 },
            (toNode.key === 'end' ? -55 : -10) + (isFromSideBusy('bottom') ? 160 : 0)
          );
        }
      }
      if (pt.top.y >= pf.bottom.y + 16) {
        const tipTop = entryTip('top');
        const midY = pf.bottom.y + (tipTop.y - pf.bottom.y) * 0.55;
        addCand(
          [pf.bottom, { x: pf.bottom.x, y: midY }, { x: tipTop.x, y: midY }, tipTop],
          { x: pf.bottom.x + (dx >= 0 ? 36 : -36), y: (pf.bottom.y + midY) / 2 + 2 },
          (df.shape === 'diamond' ? 20 : -35) + (isFromSideBusy('bottom') ? 160 : 0)
        );
      }
    }

    // 4. 向上斜向路徑（側出 L 折進目標底端，例如「敘述A → 右上方運算式3」；或頂出 L 折進目標側端）
    if (dy < -14 && Math.abs(dx) > 16) {
      const exitPort = dx > 0 ? pf.right : pf.left;
      const tipBot = entryTip('bottom');
      const clearBotX = dx > 0 ? tipBot.x >= exitPort.x + 14 : tipBot.x <= exitPort.x - 14;
      if (clearBotX && exitPort.y >= tipBot.y + 12) {
        addCand(
          [exitPort, { x: tipBot.x, y: exitPort.y }, tipBot],
          { x: (exitPort.x + tipBot.x) / 2, y: exitPort.y - 10 },
          targetHasBottomOut ? 140 : -55
        );
      }
      const tipSide = entryTip(dx > 0 ? 'left' : 'right');
      const clearTopX = dx > 0 ? tipSide.x >= pf.top.x + 14 : pf.top.x >= tipSide.x + 14;
      if (clearTopX && pf.top.y >= tipSide.y + 12) {
        addCand(
          [pf.top, { x: pf.top.x, y: tipSide.y }, tipSide],
          { x: (pf.top.x + tipSide.x) / 2, y: tipSide.y - 10 },
          -35 + (isFromSideBusy('top') ? 160 : 0)
        );
      }
      if (dx > 0 ? pt.left.x >= pf.right.x + 26 : pf.left.x >= pt.right.x + 26) {
        const midX = (exitPort.x + tipSide.x) / 2;
        addCand(
          [exitPort, { x: midX, y: exitPort.y }, { x: midX, y: tipSide.y }, tipSide],
          { x: (exitPort.x + midX) / 2, y: exitPort.y - 10 },
          -15
        );
      }
    }

    // 5. 同列跨障／反向雙線用的上下拱橋路徑（僅限同一水平列附近，避免向下連線誤從頂部繞出！）
    if (Math.abs(dy) <= 48 && Math.abs(dx) > 30) {
      const spanMinX = Math.min(fromNode.x, toNode.x) - 40;
      const spanMaxX = Math.max(fromNode.x, toNode.x) + 40;
      let minTopY = Math.min(pf.top.y, pt.top.y);
      let maxBotY = Math.max(pf.bottom.y, pt.bottom.y);
      allNodes.forEach(o => {
        if (o.x >= spanMinX && o.x <= spanMaxX && o.y >= Math.min(fromNode.y, toNode.y) - 60 && o.y <= Math.max(fromNode.y, toNode.y) + 60) {
          const od = getNodeDims(o);
          minTopY = Math.min(minTopY, o.y - od.h / 2);
          maxBotY = Math.max(maxBotY, o.y + od.h / 2);
        }
      });
      const archGap = 30 + (edgeIndex % 2) * 14;
      const archTopY = Math.max(18, minTopY - archGap);
      const archBotY = maxBotY + archGap;
      addCand([pf.top, { x: pf.top.x, y: archTopY }, { x: pt.top.x, y: archTopY }, entryTip('top')], { x: (pf.top.x + pt.top.x) / 2, y: archTopY - 8 }, 35);
      addCand([pf.bottom, { x: pf.bottom.x, y: archBotY }, { x: pt.bottom.x, y: archBotY }, entryTip('bottom')], { x: (pf.bottom.x + pt.bottom.x) / 2, y: archBotY + 14 }, 45);
    }

    // 6. 外側迴圈與跨箱走廊（左側走廊優先給向上迴圈、右側走廊優先給向下跳出；並自動避開已被佔用的連接埠）
    const laneOffset = 48 + (edgeIndex % 3) * 18;
    const bandMinY = Math.min(fromNode.y, toNode.y) - 32;
    const bandMaxY = Math.max(fromNode.y, toNode.y) + 32;

    let minLeftX = Math.min(pf.left.x, pt.left.x);
    let maxRightX = Math.max(pf.right.x, pt.right.x);
    allNodes.forEach(o => {
      if (o.y >= bandMinY && o.y <= bandMaxY) {
        const od = getNodeDims(o);
        minLeftX = Math.min(minLeftX, o.x - od.w / 2);
        maxRightX = Math.max(maxRightX, o.x + od.w / 2);
      }
    });
    const leftCorridorX = Math.max(24, minLeftX - laneOffset);
    const rightCorridorX = Math.min(SVG_W - 24, maxRightX + laneOffset);

    addCand(
      [pf.left, { x: leftCorridorX, y: pf.left.y }, { x: leftCorridorX, y: pt.left.y }, entryTip('left')],
      { x: pf.left.x - Math.min(48, Math.max(28, (pf.left.x - leftCorridorX) * 0.55)), y: pf.left.y - 10 },
      (dy <= 14 ? -15 : 20) + (isFromSideBusy('left') ? 160 : 0)
    );
    addCand(
      [pf.right, { x: rightCorridorX, y: pf.right.y }, { x: rightCorridorX, y: pt.right.y }, entryTip('right')],
      { x: pf.right.x + Math.min(48, Math.max(28, (rightCorridorX - pf.right.x) * 0.55)), y: pf.right.y - 10 },
      (dy > 14 ? -15 : 20) + (isFromSideBusy('right') ? 160 : 0)
    );

    candidates.sort((a, b) => a.score - b.score);
    const best = candidates[0] || {
      points: [pf.bottom, entryTip('top')],
      labelPos: { x: (fromNode.x + toNode.x) / 2, y: (fromNode.y + toNode.y) / 2 }
    };

    return {
      d: best.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '),
      points: best.points,
      labelPos: best.labelPos
    };
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2));
    return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
  }

  function findNearestEdge(svgX, svgY, canvas) {
    let bestId = null, bestDist = 34;
    canvas.edges.forEach((edge, idx) => {
      const fn = canvas.nodes.find(n => n.id === edge.from);
      const tn = canvas.nodes.find(n => n.id === edge.to);
      if (!fn || !tn) return;
      const route = computeEdgeRoute(fn, tn, idx, canvas.nodes, canvas.edges);
      for (let i = 1; i < route.points.length; i++) {
        const dist = distToSegment(svgX, svgY, route.points[i - 1].x, route.points[i - 1].y, route.points[i].x, route.points[i].y);
        if (dist < bestDist) { bestDist = dist; bestId = edge.id; }
      }
    });
    return bestId;
  }

  function findNodeAt(svgX, svgY, canvas, excludeId = null) {
    for (let i = canvas.nodes.length - 1; i >= 0; i--) {
      const n = canvas.nodes[i];
      if (n.id === excludeId) continue;
      const d = getNodeDims(n);
      if (Math.abs(svgX - n.x) <= d.w / 2 + 12 && Math.abs(svgY - n.y) <= d.h / 2 + 12) return n;
    }
    return null;
  }

  // =========================================================
  // 闖關操作與「形狀 + 自訂內容 + 結構同構」批改引擎
  // =========================================================
  let mockCallback = null;

  function startMockChallenge(opts) {
    closeInlineEditor(false);
    mockCallback = opts && typeof opts.onResult === 'function' ? opts.onResult : null;
    state.subMode = 'challenge';
    state.view = 'play';
    state.level = 15;
    state.puzzle = generateFlowPuzzle(15, (opts && typeof opts.hardIdx === 'number') ? opts.hardIdx : null);
    state.challengeCanvas = {
      nodes: [
        { id: 'start', key: 'start', label: '開始', style: 'terminal', x: 440, y: 44, fixed: true },
        { id: 'end', key: 'end', label: '結束', style: 'terminal', x: 440, y: 506, fixed: true }
      ],
      edges: [],
      undoStack: [],
      nextNodeId: 1,
      nextEdgeId: 1
    };
    state.arrowToolActive = false;
    state.wirePendingFromId = null;
    state.selected = null;
    state.gradeResult = null;
    state.showSolution = false;
    state.wrongAttempts = 0;
    state.hintsUsed = 0;
    state.viewedSolution = false;
    state.passedThisPuzzle = false;
    state.resetConfirmArmed = false;
    renderAll();
  }

  function endMockChallenge() {
    mockCallback = null;
    closeInlineEditor(false);
    if (redockCodeCardFn) redockCodeCardFn();
    state.view = 'map';
    renderAll();
  }

  function startFlowLevel(levelNum) {
    mockCallback = null;
    if (levelNum > state.unlockedLevel) {
      showFlowMapToast(`第 ${levelNum} 關尚未解鎖！不可跳關，請先通過第 ${state.unlockedLevel} 關。`);
      return;
    }
    closeInlineEditor(false);
    state.view = 'play';
    state.level = levelNum;
    state.worldPage = Math.ceil(levelNum / LEVELS_PER_WORLD);
    state.puzzle = generateFlowPuzzle(levelNum);
    state.challengeCanvas = {
      nodes: [
        { id: 'start', key: 'start', label: '開始', style: 'terminal', x: 440, y: 44, fixed: true },
        { id: 'end', key: 'end', label: '結束', style: 'terminal', x: 440, y: 506, fixed: true }
      ],
      edges: [],
      undoStack: [],
      nextNodeId: 1,
      nextEdgeId: 1
    };
    state.arrowToolActive = false;
    state.wirePendingFromId = null;
    state.selected = null;
    state.gradeResult = null;
    state.showSolution = false;
    state.wrongAttempts = 0;
    state.hintsUsed = 0;
    state.viewedSolution = false;
    state.passedThisPuzzle = false;
    state.resetConfirmArmed = false;
    renderAll();
  }

  function openFlowMap() {
    closeInlineEditor(false);
    if (redockCodeCardFn) redockCodeCardFn();
    state.view = 'map';
    state.wirePendingFromId = null;
    state.resetConfirmArmed = false;
    state.worldPage = Math.ceil(state.level / LEVELS_PER_WORLD);
    renderAll();
  }

  function showFlowMapToast(msg) {
    const el = document.getElementById('flow-map-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    el.classList.add('visible');
    if (state.mapToastTimer) clearTimeout(state.mapToastTimer);
    state.mapToastTimer = setTimeout(() => { el.classList.remove('visible'); el.classList.add('hidden'); }, 2400);
  }

  // 依據使用者輸入的文字與形狀，嘗試將每個使用者節點配對到題目預期節點
  function matchUserNodesToExpected(canvas, puzzle) {
    const idToExpectedKey = new Map([['start', 'start'], ['end', 'end']]);
    const matchedKeys = new Set(['start', 'end']);
    const blankNodes = [];
    const wrongShapeNodes = [];
    const unrecognizedNodes = [];
    const duplicateNodes = [];

    for (const u of canvas.nodes) {
      if (u.fixed) continue;
      const norm = normalizeExpr(u.label);
      if (!norm) {
        blankNodes.push(u);
        continue;
      }
      const uShape = SHAPE_STYLES[u.style]?.shape || 'rect';

      // 先找形狀與文字都符合、且尚未被配對的預期節點
      let match = puzzle.requiredNodes.find(r => !matchedKeys.has(r.key) && r.shapeKind === uShape && r.acceptsSet.has(norm));
      if (match) {
        idToExpectedKey.set(u.id, match.key);
        matchedKeys.add(match.key);
        continue;
      }

      // 檢查是否文字對了、但形狀用錯（例如把條件寫進矩形，或把敘述寫進菱形！）
      const wrongShapeMatch = puzzle.requiredNodes.find(r => !matchedKeys.has(r.key) && r.shapeKind !== uShape && r.acceptsSet.has(norm));
      if (wrongShapeMatch) {
        wrongShapeNodes.push({ userNode: u, expected: wrongShapeMatch });
        continue;
      }

      // 檢查是否重複放了同一個節點
      const dupMatch = puzzle.requiredNodes.find(r => matchedKeys.has(r.key) && r.acceptsSet.has(norm));
      if (dupMatch) {
        duplicateNodes.push({ userNode: u, expected: dupMatch });
        continue;
      }

      unrecognizedNodes.push(u);
    }

    const missingExpectedNodes = puzzle.requiredNodes.filter(r => !matchedKeys.has(r.key));
    return { idToExpectedKey, matchedKeys, blankNodes, wrongShapeNodes, duplicateNodes, unrecognizedNodes, missingExpectedNodes };
  }

  function gradeFlowChallenge() {
    closeInlineEditor(true);
    const p = state.puzzle;
    if (!p) return;
    const profile = getFlowHintProfile(p.level);
    const canvas = state.challengeCanvas;

    const failWith = (wrongNodeIds, wrongEdgeIds, fullMsg, edgeOnlyMsg, minimalMsg) => {
      state.wrongAttempts += 1;
      if (mockCallback) {
        state.gradeResult = {
          passed: false,
          type: 'error',
          wrongNodeIds: new Set(),
          wrongEdgeIds: new Set(),
          message: '答案尚未正確（模擬訓練無提示，不揭露錯誤位置，請自行排查）。'
        };
        renderAll();
        mockCallback({ passed: false });
        return;
      }
      let msg;
      if (profile.gradeDetail === 'full') msg = fullMsg;
      else if (profile.gradeDetail === 'edgeOnly') msg = edgeOnlyMsg;
      else if (profile.gradeDetail === 'minimal') msg = minimalMsg;
      else msg = '流程圖不正確，請重新檢查圖形種類、文字內容、箭頭方向與 True(非0) / False(0) 標籤！（本關為無提示大師模式）';

      state.gradeResult = {
        passed: false,
        type: 'error',
        wrongNodeIds: profile.markWrong ? new Set(wrongNodeIds) : new Set(),
        wrongEdgeIds: profile.markWrong ? new Set(wrongEdgeIds) : new Set(),
        message: msg
      };
      renderAll();
    };

    const m = matchUserNodesToExpected(canvas, p);
    const keyToLabel = (k) => k === 'start' ? '開始' : (k === 'end' ? '結束' : (p.requiredNodes.find(n => n.key === k)?.label || k));

    // 1. 尚有未填寫文字的空白圖形
    if (m.blankNodes.length > 0) {
      failWith(m.blankNodes.map(n => n.id), [],
        `畫布上還有 ${m.blankNodes.length} 個尚未輸入內容的空白圖形（已標紅框），請雙擊圖形自行輸入條件或敘述！`,
        '畫布仍有尚未輸入文字的空白圖形（已標紅）。',
        '有空白圖形尚未填寫文字。'
      );
      return;
    }

    // 2. 文字正確但圖形種類用錯（菱形 vs 矩形）
    if (m.wrongShapeNodes.length > 0) {
      const ws = m.wrongShapeNodes[0];
      const wantShapeName = ws.expected.shapeKind === 'diamond' ? '菱形（◇ 條件判斷）' : '矩形（▭ 執行敘述）';
      failWith(m.wrongShapeNodes.map(x => x.userNode.id), [],
        `「${ws.userNode.label}」的圖形種類不對！它應該使用「${wantShapeName}」（已標紅框）。`,
        '有圖形的形狀種類（菱形／矩形）使用錯誤（已標紅）。',
        '有節點使用了錯誤的流程圖形狀（已標紅）。'
      );
      return;
    }

    // 3. 重複節點
    if (m.duplicateNodes.length > 0) {
      const dp = m.duplicateNodes[0];
      failWith(m.duplicateNodes.map(x => x.userNode.id), [],
        `畫布中重複放置了「${dp.userNode.label}」，請右鍵刪除多餘的圖形！`,
        '畫布中有重複的流程圖節點（已標紅）。',
        '存在多餘的重複節點（已標紅）。'
      );
      return;
    }

    // 4. 無法對應題目程式碼的文字內容
    if (m.unrecognizedNodes.length > 0) {
      const bad = m.unrecognizedNodes[0];
      failWith(m.unrecognizedNodes.map(x => x.id), [],
        `圖形內輸入的「${bad.label}」與題目程式碼中的條件或敘述不符（已標紅框），請雙擊修改文字！`,
        '有圖形內填寫的文字與題目不符（已標紅）。',
        '有節點文字內容與題目不符（已標紅）。'
      );
      return;
    }

    // 5. 缺少必要節點
    if (m.missingExpectedNodes.length > 0) {
      const miss = m.missingExpectedNodes[0];
      const shapeDesc = miss.shapeKind === 'diamond' ? '菱形 ◇' : '矩形 ▭';
      failWith([], [],
        `畫布還缺少 ${m.missingExpectedNodes.length} 個圖形（例如：請拖曳「${shapeDesc}」並輸入「${miss.label}」）！`,
        `畫布尚缺少 ${m.missingExpectedNodes.length} 個必要的流程圖圖形！`,
        '流程圖尚未放齊所有必要節點。'
      );
      return;
    }

    // 6. 檢驗箭頭與 True(非0) / False(0) 標籤
    const nodeById = new Map(canvas.nodes.map(n => [n.id, n]));
    const userEdgeRecords = canvas.edges.map(e => {
      const fn = nodeById.get(e.from);
      return {
        id: e.id,
        fromKey: m.idToExpectedKey.get(e.from) || '',
        toKey: m.idToExpectedKey.get(e.to) || '',
        label: e.label || '',
        fromIsDiamond: fn ? (SHAPE_STYLES[fn.style]?.shape === 'diamond') : false
      };
    });

    const unlabeledDiamondEdge = userEdgeRecords.find(r => r.fromIsDiamond && !r.label);
    if (unlabeledDiamondEdge) {
      failWith([], [unlabeledDiamondEdge.id],
        `條件菱形「${keyToLabel(unlabeledDiamondEdge.fromKey)}」有輸出箭頭尚未貼上 True(非0) 或 False(0) 標籤！`,
        '有條件菱形的箭頭尚未貼上 True(非0) / False(0) 標籤（已標紅）。',
        '有分支箭頭缺少標籤（已標紅）。'
      );
      return;
    }

    const badLabeledNormal = userEdgeRecords.find(r => !r.fromIsDiamond && r.label);
    if (badLabeledNormal) {
      failWith([], [badLabeledNormal.id],
        `「${keyToLabel(badLabeledNormal.fromKey)}」不是條件菱形，其輸出箭頭不應貼上 True/False 標籤（點擊箭頭可清除）！`,
        '一般處理方塊的箭頭不應貼有 True/False 標籤（已標紅）。',
        '有箭頭貼錯標籤（已標紅）。'
      );
      return;
    }

    const edgeSig = (f, l, t) => `${f}|${l}|${t}`;
    const expectedSigs = new Set(p.expectedEdges.map(e => edgeSig(e.from, e.label, e.to)));
    const userSigSet = new Set(userEdgeRecords.map(r => edgeSig(r.fromKey, r.label, r.toKey)));
    const wrongUserEdges = userEdgeRecords.filter(r => !expectedSigs.has(edgeSig(r.fromKey, r.label, r.toKey)));
    const missingExpected = p.expectedEdges.filter(e => !userSigSet.has(edgeSig(e.from, e.label, e.to)));

    if (wrongUserEdges.length > 0) {
      const bad = wrongUserEdges[0];
      const lblStr = bad.label === 'T' ? ' [True(非0)]' : (bad.label === 'F' ? ' [False(0)]' : '');
      const swapped = p.expectedEdges.find(e => e.from === bad.fromKey && e.to === bad.toKey && e.label && e.label !== bad.label);
      let fullMsg;
      if (swapped) fullMsg = `條件菱形「${keyToLabel(bad.fromKey)}」連往「${keyToLabel(bad.toKey)}」的 True(非0) / False(0) 標籤貼反了！`;
      else if (bad.toKey === 'e1' && bad.fromKey !== 'start') fullMsg = `迴圈折返位置有誤！「${keyToLabel(bad.fromKey)}」應回到條件檢查，而非只執行一次的初始運算式「${keyToLabel('e1')}」！`;
      else fullMsg = `箭頭連線有誤：「${keyToLabel(bad.fromKey)}」${lblStr} 不應連向「${keyToLabel(bad.toKey)}」（已標紅，右鍵可刪除）。`;

      failWith([], wrongUserEdges.map(w => w.id),
        fullMsg,
        `有 ${wrongUserEdges.length} 條箭頭方向或標籤不正確（已標紅）。`,
        '流程連線方向或分支有誤（已標紅）。'
      );
      return;
    }

    if (missingExpected.length > 0) {
      const miss = missingExpected[0];
      const lblStr = miss.label === 'T' ? '的 True(非0) 分支' : (miss.label === 'F' ? '的 False(0) 分支' : '');
      failWith([], [],
        `圖形與已有連線都正確，但還缺少 ${missingExpected.length} 條箭頭（例如：「${keyToLabel(miss.from)}」${lblStr} 尚未連接）！`,
        `目前圖形與已有箭頭皆正確，但還缺少 ${missingExpected.length} 條連線！`,
        '連線尚未完整，請補齊剩餘箭頭。'
      );
      return;
    }

    // 過關！
    if (mockCallback) {
      state.gradeResult = {
        passed: true,
        type: 'success',
        wrongNodeIds: new Set(),
        wrongEdgeIds: new Set(),
        message: '✓ 模擬訓練通過！'
      };
      renderAll();
      mockCallback({ passed: true });
      return;
    }
    let earnedStars = 3;
    if (state.viewedSolution || state.wrongAttempts >= 3) earnedStars = 1;
    else if (state.wrongAttempts > 0 || state.hintsUsed > 0) earnedStars = 2;

    state.stars[p.level] = Math.max(state.stars[p.level] || 0, earnedStars);
    if (p.level >= state.unlockedLevel) state.unlockedLevel = p.level + 1;
    if (!state.passedThisPuzzle) {
      state.passedThisPuzzle = true;
      state.streak += 1;
    }
    saveProgress();

    const starText = '★'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars);
    state.gradeResult = {
      passed: true,
      type: 'success',
      wrongNodeIds: new Set(),
      wrongEdgeIds: new Set(),
      message: `恭喜通過第 ${p.level} 關（${starText}）！圖形、內容與邏輯 100% 正確，已解鎖第 ${p.level + 1} 關！`
    };
    renderAll();
    if (window.StageQuiz) {
      const curLv = p.level;
      setTimeout(() => window.StageQuiz.trigger({
        subject: 'flow',
        level: curLv,
        onNextLevel: () => startFlowLevel(curLv + 1),
        onBackMap: openFlowMap
      }), 380);
    }
  }

  function giveFlowHint() {
    closeInlineEditor(true);
    const p = state.puzzle;
    if (!p) return;
    const profile = getFlowHintProfile(p.level);
    if (profile.maxHints === 0 || state.hintsUsed >= profile.maxHints) return;

    state.hintsUsed += 1;
    const canvas = state.challengeCanvas;
    const m = matchUserNodesToExpected(canvas, p);
    const keyToLabel = (k) => k === 'start' ? '開始' : (k === 'end' ? '結束' : (p.requiredNodes.find(n => n.key === k)?.label || k));

    let msg = null;
    if (m.blankNodes.length > 0) {
      msg = '提示：畫布上有空白圖形尚未填寫內容，請雙擊圖形輸入對應的條件或敘述。';
    } else if (m.wrongShapeNodes.length > 0) {
      const ws = m.wrongShapeNodes[0];
      msg = profile.hintStyle === 'exact'
        ? `提示：「${ws.userNode.label}」應該放在${ws.expected.shapeKind === 'diamond' ? '菱形（◇）' : '矩形（▭）'}裡面！`
        : '模糊提示：請檢查條件判斷是否用菱形、執行敘述是否用矩形！';
    } else if (m.missingExpectedNodes.length > 0) {
      const miss = m.missingExpectedNodes[0];
      msg = profile.hintStyle === 'exact'
        ? `提示：請拖曳一個「${miss.shapeKind === 'diamond' ? '菱形 ◇' : '矩形 ▭'}」到畫布並輸入「${miss.label}」。`
        : `模糊提示：還缺少 ${m.missingExpectedNodes.length} 個圖形，請仔細拆解程式碼中的條件與敘述！`;
    } else {
      const uSet = new Set(canvas.edges.map(e => `${m.idToExpectedKey.get(e.from) || ''}|${e.label || ''}|${m.idToExpectedKey.get(e.to) || ''}`));
      const missEdge = p.expectedEdges.find(e => !uSet.has(`${e.from}|${e.label}|${e.to}`));
      if (missEdge) {
        const lbl = missEdge.label === 'T' ? '（True(非0)）' : (missEdge.label === 'F' ? '（False(0)）' : '');
        msg = profile.hintStyle === 'exact'
          ? `提示：請將「${keyToLabel(missEdge.from)}」連一條箭頭${lbl}到「${keyToLabel(missEdge.to)}」。`
          : `模糊提示：請檢查「${keyToLabel(missEdge.from)}」的輸出箭頭方向與 True/False 分支！`;
      } else {
        msg = '提示：所有正確圖形與連線都齊全了，請檢查是否有多餘圖形或連線！';
      }
    }

    state.gradeResult = { passed: false, type: 'info', wrongNodeIds: new Set(), wrongEdgeIds: new Set(), message: msg };
    renderAll();
  }

  function buildSolutionCanvasData() {
    const p = state.puzzle;
    if (!p) return null;
    const nodes = [
      { id: 'start', key: 'start', label: '開始', style: 'terminal', x: 440, y: 44, fixed: true },
      ...p.requiredNodes.map(n => ({ id: 'sol_' + n.key, key: n.key, label: n.label, style: n.style, x: n.sx, y: n.sy })),
      { id: 'end', key: 'end', label: '結束', style: 'terminal', x: 440, y: 506, fixed: true }
    ];
    const idOf = (k) => (k === 'start' || k === 'end') ? k : 'sol_' + k;
    return {
      nodes,
      edges: p.expectedEdges.map((e, i) => ({ id: 'sole_' + i, from: idOf(e.from), to: idOf(e.to), label: e.label }))
    };
  }

  // =========================================================
  // SVG 渲染引擎
  // =========================================================
  function getThemeColors(forcePaper = false) {
    if (forcePaper) return { bg: '#ffffff', grid: '#e5e7eb', ink: '#111111', primary: '#1d4ed8', success: '#15803d', error: '#dc2626', labelHalo: '#ffffff' };
    const cs = getComputedStyle(document.documentElement);
    const isAntigravity = Boolean(cs.getPropertyValue('--content').trim());
    if (!isAntigravity) return { bg: '#ffffff', grid: '#eef2f7', ink: '#111111', primary: '#1d4ed8', success: '#15803d', error: '#dc2626', labelHalo: '#ffffff' };
    const pickC = (v, fb) => cs.getPropertyValue(v).trim() || fb;
    return {
      bg: pickC('--content', '#ffffff'), grid: pickC('--card-border', '#e5e7eb'), ink: pickC('--foreground', '#111111'),
      primary: pickC('--primary', '#2563eb'), success: pickC('--success', '#16a34a'), error: pickC('--error', '#dc2626'),
      labelHalo: pickC('--content', '#ffffff')
    };
  }

  function renderFlowSvg(forcePaper = false) {
    const svg = document.getElementById('flow-svg');
    if (!svg) return;
    const pal = getThemeColors(forcePaper);
    const isSolutionPreview = state.subMode === 'challenge' && state.showSolution;
    const data = isSolutionPreview ? buildSolutionCanvasData() : activeCanvas();
    if (!data) return;

    const svgH = Math.max(DEFAULT_SVG_H, data.nodes.reduce((m, n) => Math.max(m, n.y + 56), DEFAULT_SVG_H));
    svg.setAttribute('viewBox', `0 0 ${SVG_W} ${svgH}`);
    svg.innerHTML = '';

    const defs = svgCreate('defs');
    const addMk = (id, fill) => {
      const mk = svgCreate('marker', { id, markerWidth: '10', markerHeight: '7', refX: '8.5', refY: '3.5', orient: 'auto' });
      mk.appendChild(svgCreate('polygon', { points: '0 0.6, 9.6 3.5, 0 6.4', fill }));
      defs.appendChild(mk);
    };
    addMk('flow-arr-ink', pal.ink);
    addMk('flow-arr-primary', pal.primary);
    addMk('flow-arr-green', pal.success);
    addMk('flow-arr-red', pal.error);

    const gridPat = svgCreate('pattern', { id: 'flow-grid', width: GRID_SIZE, height: GRID_SIZE, patternUnits: 'userSpaceOnUse' });
    gridPat.appendChild(svgCreate('circle', { cx: '1', cy: '1', r: '1', fill: pal.grid }));
    defs.appendChild(gridPat);
    svg.appendChild(defs);

    svg.appendChild(svgCreate('rect', { x: 0, y: 0, width: SVG_W, height: svgH, fill: pal.bg }));
    if (!forcePaper) svg.appendChild(svgCreate('rect', { x: 0, y: 0, width: SVG_W, height: svgH, fill: 'url(#flow-grid)', opacity: '0.85' }));

    if (isSolutionPreview && !forcePaper) {
      const bar = svgCreate('g', { 'pointer-events': 'none' });
      bar.appendChild(svgCreate('rect', { x: 18, y: 12, width: 245, height: 26, rx: 13, fill: pal.success }));
      bar.appendChild(svgCreate('text', { x: 140, y: 29, 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#ffffff' }, '✓ 目前為標準解答圖預覽（唯讀）'));
      svg.appendChild(bar);
    }

    const profile = state.subMode === 'challenge' && state.puzzle ? getFlowHintProfile(state.puzzle.level) : null;
    const gr = state.subMode === 'challenge' ? state.gradeResult : null;

    // 繪製連線箭頭
    const edgesGroup = svgCreate('g');
    data.edges.forEach((edge, idx) => {
      const fn = data.nodes.find(n => n.id === edge.from);
      const tn = data.nodes.find(n => n.id === edge.to);
      if (!fn || !tn) return;
      const route = computeEdgeRoute(fn, tn, idx, data.nodes, data.edges);

      const isSelected = !isSolutionPreview && state.selected?.kind === 'edge' && state.selected.id === edge.id;
      const isHovered = !isSolutionPreview && hoveredEdgeId === edge.id;
      const isWrong = !isSolutionPreview && gr?.wrongEdgeIds?.has(edge.id);
      const isPassed = !isSolutionPreview && gr?.passed;

      let stroke = pal.ink, marker = 'url(#flow-arr-ink)';
      if (isSolutionPreview || isPassed) { stroke = pal.success; marker = 'url(#flow-arr-green)'; }
      else if (isWrong) { stroke = pal.error; marker = 'url(#flow-arr-red)'; }
      else if (isSelected || isHovered) { stroke = pal.primary; marker = 'url(#flow-arr-primary)'; }

      const eg = svgCreate('g', { style: isSolutionPreview ? '' : 'cursor: pointer;' });
      if (!isSolutionPreview) eg.appendChild(svgCreate('path', { d: route.d, fill: 'none', stroke: 'transparent', 'stroke-width': '24' }));
      eg.appendChild(svgCreate('path', {
        d: route.d, fill: 'none', stroke,
        'stroke-width': (isSelected || isHovered || isWrong) ? '2.4' : '1.7',
        'stroke-linejoin': 'round', 'marker-end': marker
      }));

      const fromIsDiamond = SHAPE_STYLES[fn.style]?.shape === 'diamond';
      const labelText = edge.label === 'T' ? 'True(非0)' : (edge.label === 'F' ? 'False(0)' : '');
      if (labelText) {
        eg.appendChild(svgCreate('text', {
          x: route.labelPos.x, y: route.labelPos.y, 'text-anchor': 'middle',
          'font-size': '14', 'font-weight': '600',
          fill: isWrong ? pal.error : (isSolutionPreview || isPassed ? pal.success : pal.ink),
          stroke: pal.labelHalo, 'stroke-width': '5', 'paint-order': 'stroke', class: 'diagram-serif'
        }, labelText));
      } else if (!isSolutionPreview && !forcePaper && fromIsDiamond && (!profile || profile.showMissingLabelCue)) {
        eg.appendChild(svgCreate('rect', {
          x: route.labelPos.x - 42, y: route.labelPos.y - 11, width: 84, height: 18, rx: 9,
          fill: pal.labelHalo, stroke: pal.primary, 'stroke-width': '1', 'stroke-dasharray': '3,2'
        }));
        eg.appendChild(svgCreate('text', {
          x: route.labelPos.x, y: route.labelPos.y + 2, 'text-anchor': 'middle',
          'font-size': '10.5', 'font-weight': '700', fill: pal.primary
        }, '點此貼 T / F'));
      }

      if (!isSolutionPreview && !forcePaper && isSelected) {
        const delX = route.labelPos.x + (labelText ? 48 : 34);
        const delY = route.labelPos.y - 6;
        const delBtn = svgCreate('g', { style: 'cursor: pointer;' });
        delBtn.appendChild(svgCreate('circle', { cx: delX, cy: delY, r: '18', fill: 'transparent' }));
        delBtn.appendChild(svgCreate('circle', { cx: delX, cy: delY, r: '10', fill: pal.error, stroke: '#ffffff', 'stroke-width': '1.5' }));
        delBtn.appendChild(svgCreate('text', { x: delX, y: delY + 4, 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#ffffff', 'pointer-events': 'none' }, '×'));
        delBtn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeInlineEditor(true);
          pushUndo();
          activeCanvas().edges = activeCanvas().edges.filter(x => x.id !== edge.id);
          state.selected = null;
          if (state.subMode === 'challenge') state.gradeResult = null;
          renderAll();
        });
        eg.appendChild(delBtn);
      }

      if (!isSolutionPreview) {
        eg.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || nodeDrag || wireDrag) return; hoveredEdgeId = edge.id; renderFlowSvg(); });
        eg.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; if (hoveredEdgeId === edge.id) { hoveredEdgeId = null; renderFlowSvg(); } });
        eg.addEventListener('pointerdown', (e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.stopPropagation();
          closeInlineEditor(true);
          state.selected = { kind: 'edge', id: edge.id };
          if (fromIsDiamond) {
            pushUndo();
            edge.label = edge.label === '' ? 'T' : (edge.label === 'T' ? 'F' : '');
            if (state.subMode === 'challenge') state.gradeResult = null;
          } else if (edge.label) {
            pushUndo();
            edge.label = '';
            if (state.subMode === 'challenge') state.gradeResult = null;
          }
          renderAll();
        });
        eg.addEventListener('contextmenu', (e) => {
          e.preventDefault(); e.stopPropagation(); closeInlineEditor(true);
          pushUndo();
          activeCanvas().edges = activeCanvas().edges.filter(x => x.id !== edge.id);
          if (state.selected?.id === edge.id) state.selected = null;
          if (state.subMode === 'challenge') state.gradeResult = null;
          renderAll();
        });
      }
      edgesGroup.appendChild(eg);
    });
    svg.appendChild(edgesGroup);

    // 繪製節點圖形
    const nodesGroup = svgCreate('g');
    data.nodes.forEach(node => {
      const d = getNodeDims(node);
      const isSel = !isSolutionPreview && state.selected?.kind === 'node' && state.selected.id === node.id;
      const isHov = !isSolutionPreview && hoveredNodeId === node.id;
      const isWrongNode = !isSolutionPreview && gr?.wrongNodeIds?.has(node.id);
      const isEditing = !isSolutionPreview && state.editingNodeId === node.id;

      let strokeColor = d.stroke;
      let strokeW = '1.6';
      if (isSolutionPreview) { strokeColor = pal.success; strokeW = '1.8'; }
      else if (isWrongNode) { strokeColor = pal.error; strokeW = '2.8'; }
      else if (isSel || isEditing) { strokeColor = pal.primary; strokeW = '2.6'; }

      const ng = svgCreate('g', {
        style: isSolutionPreview ? '' : (state.arrowToolActive ? 'cursor: crosshair;' : 'cursor: grab;')
      });

      if (d.shape === 'diamond') {
        const pts = `${node.x},${node.y - d.h / 2} ${node.x + d.w / 2},${node.y} ${node.x},${node.y + d.h / 2} ${node.x - d.w / 2},${node.y}`;
        ng.appendChild(svgCreate('polygon', { points: pts, fill: d.fill, stroke: strokeColor, 'stroke-width': strokeW }));
      } else if (d.shape === 'oval') {
        ng.appendChild(svgCreate('rect', {
          x: node.x - d.w / 2, y: node.y - d.h / 2, width: d.w, height: d.h, rx: d.h / 2, ry: d.h / 2,
          fill: d.fill, stroke: strokeColor, 'stroke-width': strokeW
        }));
      } else {
        ng.appendChild(svgCreate('rect', {
          x: node.x - d.w / 2, y: node.y - d.h / 2, width: d.w, height: d.h,
          fill: d.fill, stroke: strokeColor, 'stroke-width': strokeW
        }));
      }

      // 內部文字（正在編輯時隱藏底層文字以免重疊；空白時顯示淡灰提示）
      if (!isEditing) {
        const hasText = Boolean(node.label && node.label.trim());
        const displayText = hasText ? node.label : (forcePaper ? '' : '雙擊輸入內容');
        ng.appendChild(svgCreate('text', {
          x: node.x,
          y: node.y + 6,
          'text-anchor': 'middle',
          'font-size': hasText ? (node.label.length > 11 ? '14' : '17') : '12.5',
          'font-weight': node.fixed ? '700' : (hasText ? '500' : '400'),
          fill: hasText ? '#111111' : '#64748b',
          'font-style': hasText ? 'normal' : 'italic',
          class: hasText ? 'diagram-serif' : '',
          'pointer-events': 'none'
        }, displayText));
      }

      // 選取或懸停非固定節點時，右上角顯示「✎ 編輯文字」與「× 刪除」按鈕（含觸控放大感應區）
      if (!isSolutionPreview && !forcePaper && !node.fixed && !isEditing && (isSel || isHov)) {
        const bx = node.x + (d.shape === 'diamond' ? d.w * 0.34 : d.w / 2 - 4);
        const by = node.y - (d.shape === 'diamond' ? d.h * 0.34 : d.h / 2 + 2);
        const editBtn = svgCreate('g', { style: 'cursor: pointer;' });
        editBtn.appendChild(svgCreate('circle', { cx: bx, cy: by, r: '18', fill: 'transparent' }));
        editBtn.appendChild(svgCreate('circle', { cx: bx, cy: by, r: '11', fill: pal.primary, stroke: '#ffffff', 'stroke-width': '1.5' }));
        editBtn.appendChild(svgCreate('text', { x: bx, y: by + 4, 'text-anchor': 'middle', 'font-size': '11', fill: '#ffffff', 'pointer-events': 'none' }, '✎'));
        editBtn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openInlineEditor(node.id);
        });
        ng.appendChild(editBtn);

        if (isSel) {
          const dx = node.x - (d.shape === 'diamond' ? d.w * 0.34 : d.w / 2 - 4);
          const dy = by;
          const delBtn = svgCreate('g', { style: 'cursor: pointer;' });
          delBtn.appendChild(svgCreate('circle', { cx: dx, cy: dy, r: '18', fill: 'transparent' }));
          delBtn.appendChild(svgCreate('circle', { cx: dx, cy: dy, r: '11', fill: pal.error, stroke: '#ffffff', 'stroke-width': '1.5' }));
          delBtn.appendChild(svgCreate('text', { x: dx, y: dy + 4, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: '#ffffff', 'pointer-events': 'none' }, '×'));
          delBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            state.selected = { kind: 'node', id: node.id };
            deleteSelectedItem();
          });
          ng.appendChild(delBtn);
        }
      }

      // 連接埠（四方向拉線小圓點，含觸控放大感應區）
      const showPorts = !isSolutionPreview && !forcePaper && !isEditing && (
        isHov || isSel || state.arrowToolActive || Boolean(wireDrag) ||
        (profile && profile.showStepHintBar === 'full')
      );
      if (showPorts) {
        const ports = getPorts(node);
        Object.entries(ports).forEach(([portName, pt]) => {
          if (node.key === 'end' && !wireDrag) return;
          if (node.key === 'start' && portName === 'top' && !wireDrag) return;
          const pg = svgCreate('g', { style: 'cursor: crosshair;' });
          pg.appendChild(svgCreate('circle', { cx: pt.x, cy: pt.y, r: '18', fill: 'transparent' }));
          pg.appendChild(svgCreate('circle', {
            cx: pt.x, cy: pt.y, r: wireDrag ? '6.5' : '5.5',
            fill: '#ffffff', stroke: pal.primary, 'stroke-width': '2'
          }));
          pg.addEventListener('pointerdown', (e) => {
            if (!e.isPrimary || e.button !== 0 || node.key === 'end') return;
            e.stopPropagation();
            closeInlineEditor(true);
            startWireFrom(node, pt, e.pointerId, svg);
          });
          ng.appendChild(pg);
        });
      }

      if (!isSolutionPreview) {
        ng.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || nodeDrag || wireDrag) return; hoveredNodeId = node.id; renderFlowSvg(); });
        ng.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; if (hoveredNodeId === node.id) { hoveredNodeId = null; if (!nodeDrag && !wireDrag) renderFlowSvg(); } });

        ng.addEventListener('pointerdown', (e) => {
          if (!e.isPrimary || e.button !== 0) return;
          if (e.pointerType === 'touch') e.preventDefault();
          e.stopPropagation();
          if (state.editingNodeId && state.editingNodeId !== node.id) closeInlineEditor(true);
          if (state.arrowToolActive) {
            if (state.wirePendingFromId && state.wirePendingFromId !== node.id && node.key !== 'start') {
              const c = activeCanvas();
              if (!c.edges.some(ed => ed.from === state.wirePendingFromId && ed.to === node.id)) {
                pushUndo();
                c.edges.push({ id: 'e_' + c.nextEdgeId++, from: state.wirePendingFromId, to: node.id, label: '' });
                if (state.subMode === 'challenge') state.gradeResult = null;
              }
              state.wirePendingFromId = null;
              renderAll();
              return;
            }
            if (node.key !== 'end') {
              startWireFrom(node, { x: node.x, y: node.y }, e.pointerId, svg);
            }
            return;
          }
          state.selected = { kind: 'node', id: node.id };
          const pt = clientToSvg(svg, e.clientX, e.clientY);
          nodeDrag = { nodeId: node.id, pointerId: e.pointerId, startX: pt.x, startY: pt.y, offsetX: pt.x - node.x, offsetY: pt.y - node.y, snapshot: snapshotCanvas(), moved: false };
          safeSetCapture(svg, e.pointerId);
          renderAll();
        });

        ng.addEventListener('contextmenu', (e) => {
          e.preventDefault(); e.stopPropagation();
          if (node.fixed) return;
          state.selected = { kind: 'node', id: node.id };
          hoveredNodeId = null;
          deleteSelectedItem();
        });
      }

      nodesGroup.appendChild(ng);
    });
    svg.appendChild(nodesGroup);

    if (wireDrag && !forcePaper) {
      svg.appendChild(svgCreate('line', {
        x1: wireDrag.startX, y1: wireDrag.startY, x2: wireDrag.curX, y2: wireDrag.curY,
        stroke: pal.primary, 'stroke-width': '2.2', 'stroke-dasharray': '5,4',
        'marker-end': 'url(#flow-arr-primary)', 'pointer-events': 'none'
      }));
    }
  }

  function startWireFrom(fromNode, startPt, pointerId, svg) {
    wireDrag = { fromId: fromNode.id, pointerId, startX: startPt.x, startY: startPt.y, curX: startPt.x, curY: startPt.y, moved: false };
    safeSetCapture(svg, pointerId);
    renderFlowSvg();
  }

  // =========================================================
  // 空白圖形與 True(非0)/False(0) 元件匣拖曳（同時支援手機點擊放置）
  // =========================================================
  function bindDockItemDrag(el, payload) {
    const ghost = document.getElementById('flow-floating-ghost');
    const svg = document.getElementById('flow-svg');

    el.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || (state.subMode === 'challenge' && state.showSolution)) return;
      e.preventDefault();
      closeInlineEditor(true);
      dockDrag = { payload, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, isTouch: e.pointerType === 'touch' };
      safeSetCapture(el, e.pointerId);

      const yOff = e.pointerType === 'touch' ? 56 : 14;
      ghost.style.display = 'inline-flex';
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY - yOff}px`;
      ghost.textContent = payload.kind === 'label'
        ? (payload.value === 'T' ? '貼上 True(非0) 到箭頭' : '貼上 False(0) 到箭頭')
        : `拖曳放置：${payload.title}（放開後輸入文字）`;
    });

    el.addEventListener('pointermove', (e) => {
      if (!dockDrag || dockDrag.pointerId !== e.pointerId) return;
      if (!dockDrag.moved && Math.hypot(e.clientX - dockDrag.startX, e.clientY - dockDrag.startY) > 6) {
        dockDrag.moved = true;
      }
      const yOff = dockDrag.isTouch ? 56 : 14;
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY - yOff}px`;
      const pt = clientToSvg(svg, e.clientX, e.clientY);
      if (payload.kind === 'label') {
        const nearId = pt.inside ? findNearestEdge(pt.x, pt.y, activeCanvas()) : null;
        if (hoveredEdgeId !== nearId) { hoveredEdgeId = nearId; renderFlowSvg(); }
      }
    });

    const cancelDock = (e) => {
      if (!dockDrag || dockDrag.pointerId !== e.pointerId) return;
      ghost.style.display = 'none';
      safeReleaseCapture(el, e.pointerId);
      dockDrag = null;
      hoveredEdgeId = null;
      renderFlowSvg();
    };

    const finishDock = (e) => {
      if (!dockDrag || dockDrag.pointerId !== e.pointerId) return;
      const wasMoved = dockDrag.moved;
      const pt = clientToSvg(svg, e.clientX, e.clientY);
      ghost.style.display = 'none';
      let createdNodeId = null;
      const c = activeCanvas();

      if (!wasMoved) {
        // 手機／桌機皆可「輕點」直接放置圖形或替選取箭頭貼標籤
        if (payload.kind === 'shape') {
          const pos = findOpenSpawnPos(c);
          pushUndo();
          const nid = 'n_' + c.nextNodeId++;
          c.nodes.push({ id: nid, key: nid, label: '', style: payload.style, x: pos.x, y: pos.y });
          state.selected = { kind: 'node', id: nid };
          createdNodeId = nid;
          if (state.subMode === 'challenge') state.gradeResult = null;
        } else if (payload.kind === 'label' && state.selected?.kind === 'edge') {
          const edge = c.edges.find(ed => ed.id === state.selected.id);
          if (edge) {
            pushUndo();
            edge.label = payload.value;
            if (state.subMode === 'challenge') state.gradeResult = null;
          }
        }
      } else if (pt.inside) {
        if (payload.kind === 'shape') {
          const curH = getCurrentSvgH(svg);
          const x = Math.max(96, Math.min(SVG_W - 96, snap(pt.x)));
          const y = Math.max(88, Math.min(curH - 80, snap(pt.y)));
          pushUndo();
          const nid = 'n_' + c.nextNodeId++;
          c.nodes.push({ id: nid, key: nid, label: '', style: payload.style, x, y });
          state.selected = { kind: 'node', id: nid };
          createdNodeId = nid;
          if (state.subMode === 'challenge') state.gradeResult = null;
        } else if (payload.kind === 'label') {
          const nearId = findNearestEdge(pt.x, pt.y, c);
          if (nearId) {
            const edge = c.edges.find(ed => ed.id === nearId);
            if (edge) {
              pushUndo();
              edge.label = payload.value;
              if (state.subMode === 'challenge') state.gradeResult = null;
            }
          }
        }
      }

      safeReleaseCapture(el, e.pointerId);
      dockDrag = null;
      hoveredEdgeId = null;
      renderAll();

      // 放開放下空白圖形後，自動於圖形正中央開啟輸入框！
      if (createdNodeId) {
        e.preventDefault();
        if (!wasMoved && window.innerWidth <= 760) {
          svg.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
        openInlineEditor(createdNodeId);
      }
    };

    el.addEventListener('pointerup', finishDock);
    el.addEventListener('pointercancel', cancelDock);
  }

  function buildMiniShapeIcon(styleKey) {
    const s = SHAPE_STYLES[styleKey] || SHAPE_STYLES.stmtA;
    if (s.shape === 'diamond') {
      return `<svg width="28" height="19" viewBox="0 0 28 19"><polygon points="14,1 27,9.5 14,18 1,9.5" fill="${s.fill}" stroke="#111111" stroke-width="1.4"/></svg>`;
    }
    return `<svg width="26" height="17" viewBox="0 0 26 17"><rect x="1" y="1" width="24" height="15" fill="${s.fill}" stroke="#111111" stroke-width="1.4"/></svg>`;
  }

  function renderFlowPalette() {
    const dock = document.getElementById('flow-shape-dock');
    if (!dock) return;
    dock.innerHTML = '';

    // 全部提供空白標準流程圖圖形，讓使用者拖曳後自行輸入內容
    GENERIC_DOCK_SHAPES.forEach(item => {
      const chip = document.createElement('div');
      chip.className = 'flow-dock-item';
      chip.dataset.dockStyle = item.style;
      chip.title = `按住拖曳至下方畫布放置空白「${item.title}」，放開後直接輸入文字`;
      chip.innerHTML = `${buildMiniShapeIcon(item.style)}<span>${item.title}</span>`;
      bindDockItemDrag(chip, { kind: 'shape', style: item.style, title: item.title });
      dock.appendChild(chip);
    });

    const divider = document.createElement('span');
    divider.className = 'flow-dock-divider';
    dock.appendChild(divider);

    const arrowBtn = document.createElement('button');
    arrowBtn.type = 'button';
    arrowBtn.id = 'btn-flow-arrow-tool';
    arrowBtn.className = `flow-dock-tool${state.arrowToolActive ? ' active' : ''}`;
    arrowBtn.innerHTML = `<svg width="14" height="18" viewBox="0 0 14 18"><line x1="7" y1="1" x2="7" y2="14" stroke="currentColor" stroke-width="1.8"/><polygon points="2.5,11 7,17 11.5,11" fill="currentColor"/></svg><span>${state.arrowToolActive ? '拉箭頭中（點此關閉）' : '拉箭頭工具'}</span>`;
    arrowBtn.addEventListener('click', () => {
      closeInlineEditor(true);
      state.arrowToolActive = !state.arrowToolActive;
      state.wirePendingFromId = null;
      renderAll();
    });
    dock.appendChild(arrowBtn);

    const selEditableNode = (
      state.selected?.kind === 'node' &&
      !(state.subMode === 'challenge' && state.showSolution)
    ) ? activeCanvas().nodes.find(n => n.id === state.selected.id && !n.fixed) : null;

    const editToolBtn = document.createElement('button');
    editToolBtn.type = 'button';
    editToolBtn.id = 'btn-flow-edit-sel';
    editToolBtn.className = 'flow-dock-tool';
    editToolBtn.disabled = !selEditableNode;
    editToolBtn.textContent = '✎ 編輯文字';
    editToolBtn.addEventListener('click', () => {
      if (selEditableNode) openInlineEditor(selEditableNode.id);
    });
    dock.appendChild(editToolBtn);

    const canDeleteSel = Boolean(
      state.selected &&
      !(state.subMode === 'challenge' && state.showSolution) &&
      (state.selected.kind === 'edge' || Boolean(selEditableNode))
    );
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.id = 'btn-flow-delete-sel';
    delBtn.className = 'flow-dock-tool danger-tool';
    delBtn.disabled = !canDeleteSel;
    delBtn.textContent = '刪除選取';
    delBtn.addEventListener('click', deleteSelectedItem);
    dock.appendChild(delBtn);

    const trueChip = document.createElement('div');
    trueChip.className = 'flow-dock-label diagram-serif';
    trueChip.dataset.dockLabel = 'T';
    trueChip.title = '按住並拖曳貼到菱形輸出的箭頭上（或點擊箭頭切換）';
    trueChip.textContent = 'True(非0)';
    bindDockItemDrag(trueChip, { kind: 'label', value: 'T' });
    dock.appendChild(trueChip);

    const falseChip = document.createElement('div');
    falseChip.className = 'flow-dock-label diagram-serif';
    falseChip.dataset.dockLabel = 'F';
    falseChip.title = '按住並拖曳貼到菱形輸出的箭頭上（或點擊箭頭切換）';
    falseChip.textContent = 'False(0)';
    bindDockItemDrag(falseChip, { kind: 'label', value: 'F' });
    dock.appendChild(falseChip);
  }

  function renderFlowLevelMap() {
    const page = state.worldPage, startLv = (page - 1) * LEVELS_PER_WORLD + 1, endLv = page * LEVELS_PER_WORLD;
    const worldTitles = ['世界 1：流程控制啟蒙', '世界 2：魔鬼邏輯領域', '世界 3：無盡迴圈試煉'];
    document.getElementById('flow-map-world-heading').textContent = page <= worldTitles.length ? worldTitles[page - 1] : `世界 ${page}：無盡流程深淵`;
    document.getElementById('flow-world-page-label').textContent = `世界 ${page}（第 ${startLv}–${endLv} 關）`;

    const totalStars = Object.values(state.stars).reduce((acc, s) => acc + (Number(s) || 0), 0);
    document.getElementById('flow-map-total-stars').textContent = String(totalStars);
    document.getElementById('btn-flow-map-continue').textContent = `▶ 挑戰第 ${state.unlockedLevel} 關`;
    document.getElementById('btn-flow-map-reset').textContent = state.resetConfirmArmed ? '再點一次確認重置' : '重置進度';

    document.getElementById('btn-flow-world-prev').disabled = page <= 1;
    document.getElementById('btn-flow-world-next').disabled = page >= Math.ceil(state.unlockedLevel / LEVELS_PER_WORLD) + 1;

    const grid = document.getElementById('flow-map-grid');
    grid.innerHTML = '';
    for (let lv = startLv; lv <= endLv; lv++) {
      const isUnlocked = lv <= state.unlockedLevel, stars = state.stars[lv] || 0, isCleared = stars > 0;
      const isCurrent = lv === state.unlockedLevel && !isCleared, tier = getFlowTierMeta(lv);
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.dataset.flowLevel = String(lv);
      if (!isUnlocked) {
        tile.className = 'level-tile locked';
        tile.innerHTML = `<span class="tile-tag">${tier.short}</span><span class="tile-lock">🔒</span><span style="font-size:12px;font-weight:700;">第 ${lv} 關</span>`;
        tile.addEventListener('click', () => {
          tile.classList.remove('shake', 'tile-shake'); void tile.offsetWidth; tile.classList.add('shake', 'tile-shake');
          showFlowMapToast(`第 ${lv} 關尚未解鎖！不可跳關，請先通過第 ${state.unlockedLevel} 關。`);
        });
      } else {
        tile.className = `level-tile ${isCleared ? 'cleared' : 'current'}`;
        const starsHtml = [1, 2, 3].map(s => `<span class="${s <= stars ? 'star-on' : 'star-off'}">${s <= stars ? '★' : '☆'}</span>`).join('');
        tile.innerHTML = `<span class="tile-tag">${isCurrent ? 'PLAY · ' + tier.short : tier.short}</span><span class="tile-number">${lv}</span><span class="tile-stars">${starsHtml}</span>`;
        tile.addEventListener('click', () => startFlowLevel(lv));
      }
      grid.appendChild(tile);
    }
  }

  function renderFlowPlayPanel() {
    const p = state.puzzle;
    if (!p) return;
    const profile = getFlowHintProfile(p.level);

    document.getElementById('flow-level-badge').textContent = `第 ${p.level} 關`;
    const tierEl = document.getElementById('flow-tier-badge');
    tierEl.textContent = p.tierName;
    tierEl.className = `tier-pill${p.tierClass ? ' ' + p.tierClass : ''}`;

    const dotsHtml = [1, 2, 3, 4, 5].map(idx => `<span class="assist-dot${idx <= profile.dots ? ' on' + (profile.dots <= 2 ? ' low' : '') : ''}"></span>`).join('');
    document.getElementById('flow-assist-meter').innerHTML = `輔助：${profile.label} <span class="assist-dots">${dotsHtml}</span>`;

    document.getElementById('flow-streak').textContent = String(state.streak);
    document.getElementById('flow-unlocked').textContent = String(state.unlockedLevel);
    const bs = state.stars[p.level] || 0;
    const bsEl = document.getElementById('flow-best-stars');
    bsEl.textContent = '★'.repeat(bs) + '☆'.repeat(3 - bs);
    bsEl.style.color = bs > 0 ? '#d97706' : '#94a3b8';

    document.getElementById('flow-puzzle-title').textContent = p.title;
    document.getElementById('flow-code-block').textContent = p.code;
    document.getElementById('flow-distractor-note').textContent = profile.dots >= 4
      ? '從下方拖曳空白菱形（條件）與空白矩形（敘述／運算式）上畫布，放開後直接輸入程式碼內的文字（空白與分號不影響批改），再連接箭頭與 True(非0) / False(0)！'
      : '請自行判斷所需的菱形與矩形數量、輸入對應的條件與敘述文字，並完成箭頭與 True(非0) / False(0) 連線。';

    const fb = document.getElementById('flow-feedback-banner');
    const fbText = document.getElementById('flow-feedback-text');
    const fbActions = document.getElementById('flow-feedback-actions');
    const gr = state.gradeResult, passed = Boolean(gr && gr.passed);

    if (gr) {
      fb.className = `feedback-banner visible ${gr.type}`;
      fbText.textContent = gr.message;
      fbActions.innerHTML = '';
      if (passed) {
        const mb = document.createElement('button'); mb.className = 'btn'; mb.textContent = '☰ 返回選關'; mb.addEventListener('click', openFlowMap); fbActions.appendChild(mb);
        const nb = document.createElement('button'); nb.className = 'btn success'; nb.textContent = `挑戰第 ${p.level + 1} 關 →`; nb.addEventListener('click', () => startFlowLevel(p.level + 1)); fbActions.appendChild(nb);
      }
    } else fb.className = 'feedback-banner';

    const btnHint = document.getElementById('btn-flow-hint');
    const btnSol = document.getElementById('btn-flow-solution');
    const btnCheck = document.getElementById('btn-flow-check');
    const btnUndo = document.getElementById('btn-flow-undo');
    const btnReset = document.getElementById('btn-flow-reset');
    const btnNext = document.getElementById('btn-flow-next');

    if (profile.maxHints === 0) btnHint.classList.add('hidden');
    else {
      btnHint.classList.remove('hidden');
      const rem = profile.maxHints === Infinity ? '∞' : Math.max(0, profile.maxHints - state.hintsUsed);
      const pf = profile.hintStyle === 'fuzzy' ? '模糊提示' : '提示下一步';
      btnHint.textContent = profile.maxHints === Infinity ? pf : `${pf}（剩 ${rem}）`;
      btnHint.disabled = passed || state.showSolution || (profile.maxHints !== Infinity && state.hintsUsed >= profile.maxHints);
    }

    if (profile.solutionMode === 'none') btnSol.classList.add('hidden');
    else if (profile.solutionMode === 'after2Fails') {
      btnSol.classList.remove('hidden');
      const locked = state.wrongAttempts < 2 && !state.showSolution;
      btnSol.disabled = locked;
      btnSol.textContent = locked ? `檢視解答（再錯 ${2 - state.wrongAttempts} 次解鎖）` : (state.showSolution ? '返回我的作答' : '檢視解答');
    } else {
      btnSol.classList.remove('hidden');
      btnSol.disabled = false;
      btnSol.textContent = state.showSolution ? '返回我的作答' : '檢視解答';
    }

    const c = state.challengeCanvas, hasWork = c.nodes.length > 2 || c.edges.length > 0;
    btnCheck.disabled = passed || state.showSolution || !hasWork;
    btnUndo.disabled = c.undoStack.length === 0 || state.showSolution;
    btnReset.disabled = !hasWork || state.showSolution;
    btnNext.classList.toggle('hidden', !passed);
    if (passed) btnNext.textContent = `下一關（第 ${p.level + 1} 關）→`;

    const hintBar = document.getElementById('flow-hint-bar');
    const stepHint = document.getElementById('flow-step-hint');
    if (profile.showStepHintBar === 'none') hintBar.classList.add('hidden');
    else {
      hintBar.classList.remove('hidden');
      stepHint.classList.toggle('faded', profile.showStepHintBar === 'minimal');
      if (profile.showStepHintBar === 'full') stepHint.innerHTML = '操作提示：<strong>拖曳空白圖形</strong>上畫布並<strong>直接輸入文字</strong>（雙擊或點 ✎ 可改字）→ 拉箭頭 → 貼 <strong>True(非0) / False(0)</strong>';
      else if (profile.showStepHintBar === 'short') stepHint.innerHTML = '拖曳空白菱形／矩形並填入對應文字，接好箭頭與 <strong>True(非0) / False(0)</strong>';
      else stepHint.textContent = '請依程式碼自行拖放圖形、填寫文字並完成連線（提示已減弱）';
    }
  }

  function renderAll() {
    const isChallenge = state.subMode === 'challenge', isMap = isChallenge && state.view === 'map', isPlay = isChallenge && state.view === 'play';
    document.getElementById('flow-submode-challenge').className = `mode-btn${isChallenge ? ' challenge-active' : ''}`;
    document.getElementById('flow-submode-free').className = `mode-btn${!isChallenge ? ' active' : ''}`;
    document.getElementById('flow-map-panel').classList.toggle('hidden', !isMap);
    document.getElementById('flow-play-panel').classList.toggle('hidden', !isPlay);
    document.getElementById('flow-workspace').classList.toggle('hidden', isMap);
    document.getElementById('flow-challenge-controls').classList.toggle('hidden', !isChallenge);
    document.getElementById('flow-free-controls').classList.toggle('hidden', isChallenge);

    if (isMap) { renderFlowLevelMap(); return; }
    if (isPlay) renderFlowPlayPanel();
    else {
      const hintBar = document.getElementById('flow-hint-bar'), stepHint = document.getElementById('flow-step-hint');
      hintBar.classList.remove('hidden'); stepHint.classList.remove('faded');
      stepHint.innerHTML = '自由繪圖模式：拖曳空白教科書圖形至畫布並<strong>輸入文字</strong>（雙擊可編輯）、從四邊圓點拉出箭頭並貼上 <strong>True(非0) / False(0)</strong>';
      const fc = state.freeCanvas;
      document.getElementById('btn-flow-free-undo').disabled = fc.undoStack.length === 0;
      document.getElementById('btn-flow-free-clear').disabled = !(fc.nodes.length > 2 || fc.edges.length > 0);
    }
    renderFlowPalette();
    renderFlowSvg(false);
  }

  function exportFlowPng() {
    closeInlineEditor(true);
    renderFlowSvg(true);
    const svg = document.getElementById('flow-svg'), svgStr = new XMLSerializer().serializeToString(svg), vb = svg.viewBox.baseVal;
    renderFlowSvg(false);
    const url = URL.createObjectURL(new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' })), img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = vb.width * 2; c.height = vb.height * 2;
      const ctx = c.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.scale(2, 2); ctx.drawImage(img, 0, 0); URL.revokeObjectURL(url);
      const a = document.createElement('a'); a.download = 'control-flowchart.png'; a.href = c.toDataURL('image/png'); a.click();
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  function initFlowchartModule() {
    if (initialized) return;
    const svg = document.getElementById('flow-svg');
    if (!svg) return;
    initialized = true;

    svg.addEventListener('pointerdown', () => {
      closeInlineEditor(true);
      lastNodeTap = { nodeId: null, time: 0 };
      state.wirePendingFromId = null;
      state.selected = null;
      renderAll();
    });

    svg.addEventListener('dblclick', (e) => {
      if (state.editingNodeId || (state.subMode === 'challenge' && state.showSolution)) return;
      const pt = clientToSvg(svg, e.clientX, e.clientY);
      const target = findNodeAt(pt.x, pt.y, activeCanvas());
      if (target && !target.fixed) {
        e.stopPropagation();
        openInlineEditor(target.id);
      }
    });

    svg.addEventListener('pointermove', (e) => {
      const pt = clientToSvg(svg, e.clientX, e.clientY);
      if (nodeDrag && nodeDrag.pointerId === e.pointerId) {
        const node = activeCanvas().nodes.find(n => n.id === nodeDrag.nodeId);
        if (node) {
          if (!nodeDrag.moved && Math.hypot(pt.x - nodeDrag.startX, pt.y - nodeDrag.startY) < 5) return;
          const curH = getCurrentSvgH(svg);
          const nx = Math.max(84, Math.min(SVG_W - 84, snap(pt.x - nodeDrag.offsetX)));
          const ny = Math.max(36, Math.min(curH - 36, snap(pt.y - nodeDrag.offsetY)));
          if (node.x !== nx || node.y !== ny) { node.x = nx; node.y = ny; nodeDrag.moved = true; renderFlowSvg(); }
        }
      } else if (wireDrag && wireDrag.pointerId === e.pointerId) {
        if (!wireDrag.moved && Math.hypot(pt.x - wireDrag.startX, pt.y - wireDrag.startY) > 8) wireDrag.moved = true;
        wireDrag.curX = pt.x; wireDrag.curY = pt.y; renderFlowSvg();
      }
    });

    const cancelSvgPointer = (e) => {
      if (nodeDrag && nodeDrag.pointerId === e.pointerId) {
        if (nodeDrag.moved) {
          const c = activeCanvas();
          c.nodes = nodeDrag.snapshot.nodes;
          c.edges = nodeDrag.snapshot.edges;
        }
        safeReleaseCapture(svg, e.pointerId);
        nodeDrag = null;
        renderAll();
      } else if (wireDrag && wireDrag.pointerId === e.pointerId) {
        safeReleaseCapture(svg, e.pointerId);
        wireDrag = null;
        renderAll();
      }
    };

    const endSvgPointer = (e) => {
      if (nodeDrag && nodeDrag.pointerId === e.pointerId) {
        const dragInfo = nodeDrag;
        if (dragInfo.moved) pushUndo(dragInfo.snapshot);
        safeReleaseCapture(svg, e.pointerId);
        nodeDrag = null;

        let openEditId = null;
        if (!dragInfo.moved) {
          const now = Date.now();
          const clickedNode = activeCanvas().nodes.find(n => n.id === dragInfo.nodeId);
          if (clickedNode && !clickedNode.fixed && lastNodeTap.nodeId === clickedNode.id && (now - lastNodeTap.time) < 480) {
            openEditId = clickedNode.id;
            lastNodeTap = { nodeId: null, time: 0 };
          } else {
            lastNodeTap = { nodeId: dragInfo.nodeId, time: now };
          }
        } else {
          lastNodeTap = { nodeId: null, time: 0 };
        }

        renderAll();
        if (openEditId) {
          e.preventDefault();
          openInlineEditor(openEditId);
        }
      } else if (wireDrag && wireDrag.pointerId === e.pointerId) {
        const pt = clientToSvg(svg, e.clientX, e.clientY), c = activeCanvas();
        if (!wireDrag.moved && state.arrowToolActive) {
          // 輕點起點節點：進入兩點點擊連線模式（手機友善）
          state.wirePendingFromId = wireDrag.fromId;
          state.selected = { kind: 'node', id: wireDrag.fromId };
        } else {
          const target = findNodeAt(pt.x, pt.y, c, wireDrag.fromId);
          if (target && target.key !== 'start' && !c.edges.some(ed => ed.from === wireDrag.fromId && ed.to === target.id)) {
            pushUndo();
            c.edges.push({ id: 'e_' + c.nextEdgeId++, from: wireDrag.fromId, to: target.id, label: '' });
            if (state.subMode === 'challenge') state.gradeResult = null;
          }
          state.wirePendingFromId = null;
        }
        safeReleaseCapture(svg, e.pointerId);
        wireDrag = null; renderAll();
      }
    };
    svg.addEventListener('pointerup', endSvgPointer);
    svg.addEventListener('pointercancel', cancelSvgPointer);

    document.getElementById('flow-submode-challenge').addEventListener('click', () => { closeInlineEditor(true); state.subMode = 'challenge'; state.wirePendingFromId = null; if (!state.puzzle) { state.view = 'map'; if (redockCodeCardFn) redockCodeCardFn(); } renderAll(); });
    document.getElementById('flow-submode-free').addEventListener('click', () => { closeInlineEditor(true); if (redockCodeCardFn) redockCodeCardFn(); state.subMode = 'free'; state.wirePendingFromId = null; renderAll(); });
    document.getElementById('btn-flow-map-continue').addEventListener('click', () => startFlowLevel(state.unlockedLevel));
    document.getElementById('btn-flow-map-reset').addEventListener('click', () => {
      if (!state.resetConfirmArmed) { state.resetConfirmArmed = true; renderFlowLevelMap(); return; }
      state.unlockedLevel = 1; state.stars = {}; state.streak = 0; state.level = 1; state.puzzle = null; state.worldPage = 1; state.resetConfirmArmed = false;
      saveProgress(); showFlowMapToast('進度已重置，請從第 1 關重新開始挑戰！'); renderAll();
    });
    document.getElementById('btn-flow-world-prev').addEventListener('click', () => { if (state.worldPage > 1) { state.worldPage -= 1; renderFlowLevelMap(); } });
    document.getElementById('btn-flow-world-next').addEventListener('click', () => { if (state.worldPage < Math.ceil(state.unlockedLevel / LEVELS_PER_WORLD) + 1) { state.worldPage += 1; renderFlowLevelMap(); } });

    document.getElementById('btn-flow-back-map').addEventListener('click', openFlowMap);
    document.getElementById('btn-flow-check').addEventListener('click', gradeFlowChallenge);
    document.getElementById('btn-flow-hint').addEventListener('click', giveFlowHint);
    document.getElementById('btn-flow-solution').addEventListener('click', () => {
      closeInlineEditor(true);
      const pf = getFlowHintProfile(state.level);
      if (pf.solutionMode === 'none') return;
      if (pf.solutionMode === 'after2Fails' && state.wrongAttempts < 2 && !state.showSolution) return;
      state.showSolution = !state.showSolution;
      if (state.showSolution) state.viewedSolution = true;
      renderAll();
    });
    document.getElementById('btn-flow-reroll').addEventListener('click', () => startFlowLevel(state.level));
    document.getElementById('btn-flow-undo').addEventListener('click', restoreUndo);
    document.getElementById('btn-flow-reset').addEventListener('click', () => {
      closeInlineEditor(false); pushUndo();
      state.challengeCanvas.nodes = [
        { id: 'start', key: 'start', label: '開始', style: 'terminal', x: 440, y: 44, fixed: true },
        { id: 'end', key: 'end', label: '結束', style: 'terminal', x: 440, y: 506, fixed: true }
      ];
      state.challengeCanvas.edges = []; state.gradeResult = null; state.selected = null; renderAll();
    });
    document.getElementById('btn-flow-next').addEventListener('click', () => startFlowLevel(state.level + 1));

    document.getElementById('btn-flow-free-sample').addEventListener('click', () => {
      closeInlineEditor(false); pushUndo();
      const fc = state.freeCanvas;
      fc.nodes = [
        { id: 'start', key: 'start', label: '開始', style: 'terminal', x: 440, y: 44, fixed: true },
        { id: 'n_1', key: 'n_1', label: '執行運算式1', style: 'expr', x: 440, y: 130 },
        { id: 'n_2', key: 'n_2', label: '檢查運算式2', style: 'cond2', x: 440, y: 240 },
        { id: 'n_3', key: 'n_3', label: '敘述 A', style: 'stmtA', x: 440, y: 355 },
        { id: 'n_4', key: 'n_4', label: '執行運算式3', style: 'expr', x: 440, y: 440 },
        { id: 'end', key: 'end', label: '結束', style: 'terminal', x: 440, y: 520, fixed: true }
      ];
      fc.edges = [
        { id: 'e_1', from: 'start', to: 'n_1', label: '' },
        { id: 'e_2', from: 'n_1', to: 'n_2', label: '' },
        { id: 'e_3', from: 'n_2', to: 'n_3', label: 'T' },
        { id: 'e_4', from: 'n_3', to: 'n_4', label: '' },
        { id: 'e_5', from: 'n_4', to: 'n_2', label: '' },
        { id: 'e_6', from: 'n_2', to: 'end', label: 'F' }
      ];
      fc.nextNodeId = 5; fc.nextEdgeId = 7; renderAll();
    });
    document.getElementById('btn-flow-free-undo').addEventListener('click', restoreUndo);
    document.getElementById('btn-flow-free-clear').addEventListener('click', () => {
      closeInlineEditor(false); pushUndo();
      state.freeCanvas.nodes = [
        { id: 'start', key: 'start', label: '開始', style: 'terminal', x: 440, y: 46, fixed: true },
        { id: 'end', key: 'end', label: '結束', style: 'terminal', x: 440, y: 496, fixed: true }
      ];
      state.freeCanvas.edges = []; state.selected = null; renderAll();
    });
    document.getElementById('btn-flow-free-export').addEventListener('click', exportFlowPng);

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      const subjectEl = document.getElementById('subject-flow');
      if (!subjectEl || subjectEl.classList.contains('hidden')) return;
      if (state.editingNodeId) return; // 輸入文字中由 input 自己接管鍵盤
      if (state.subMode === 'challenge' && (state.view === 'map' || state.showSolution)) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); restoreUndo(); return; }
      if (e.key === 'Enter' && state.selected?.kind === 'node') {
        const nd = activeCanvas().nodes.find(n => n.id === state.selected.id);
        if (nd && !nd.fixed) { e.preventDefault(); openInlineEditor(nd.id); return; }
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected) {
        const c = activeCanvas();
        if (state.selected.kind === 'node') {
          const nd = c.nodes.find(n => n.id === state.selected.id);
          if (nd && !nd.fixed) {
            e.preventDefault(); pushUndo();
            c.nodes = c.nodes.filter(n => n.id !== nd.id);
            c.edges = c.edges.filter(ed => ed.from !== nd.id && ed.to !== nd.id);
            state.selected = null;
            if (state.subMode === 'challenge') state.gradeResult = null;
            renderAll();
          }
        } else if (state.selected.kind === 'edge') {
          e.preventDefault(); pushUndo();
          c.edges = c.edges.filter(ed => ed.id !== state.selected.id);
          state.selected = null;
          if (state.subMode === 'challenge') state.gradeResult = null;
          renderAll();
        }
      }
    });

    initDraggableCodeCard();
    window.addEventListener('resize', () => {
      const curW = window.innerWidth;
      if (Math.abs(curW - lastWindowWidth) > 2) {
        lastWindowWidth = curW;
        if (state.editingNodeId) closeInlineEditor(true);
      }
    });
    window.addEventListener('themechange', () => renderAll());
    renderAll();
  }

  // =========================================================
  // 可自由拖動／懸浮的題目程式碼視窗（避免上下捲動對照，手機限標題列拖動避免誤觸捲動）
  // =========================================================
  function initDraggableCodeCard() {
    const card = document.getElementById('flow-code-card');
    const handle = card ? card.querySelector('.code-card-head') : null;
    const placeholder = document.getElementById('flow-code-placeholder');
    const btnToggle = document.getElementById('btn-flow-code-float');
    const btnRedockPh = document.getElementById('btn-flow-code-redock-ph');
    if (!card || !btnToggle || !handle) return;

    let isFloating = false;
    let cardDrag = null;

    const clampCardPos = (left, top) => {
      const w = Math.min(card.offsetWidth || 300, window.innerWidth - 20);
      const h = card.offsetHeight || 120;
      return {
        left: Math.max(10, Math.min(window.innerWidth - w - 10, left)),
        top: Math.max(10, Math.min(window.innerHeight - h - 10, top))
      };
    };

    const setFloating = (left, top, widthPx) => {
      isFloating = true;
      if (placeholder) placeholder.classList.remove('hidden');
      card.classList.add('is-floating');
      const maxW = Math.min(460, Math.max(220, window.innerWidth - 24));
      if (widthPx) card.style.width = `${Math.max(220, Math.min(maxW, Math.round(widthPx)))}px`;
      const pos = clampCardPos(left, top);
      card.style.left = `${pos.left}px`;
      card.style.top = `${pos.top}px`;
      btnToggle.textContent = '↩ 歸位';
    };

    const redock = () => {
      isFloating = false;
      card.classList.remove('is-floating', 'is-dragging');
      card.style.left = '';
      card.style.top = '';
      card.style.width = '';
      if (placeholder) placeholder.classList.add('hidden');
      btnToggle.textContent = '懸浮';
    };
    redockCodeCardFn = redock;

    btnToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isFloating) {
        redock();
      } else {
        const rect = card.getBoundingClientRect();
        const maxW = Math.min(420, Math.max(220, window.innerWidth - 24));
        const w = Math.max(220, Math.min(maxW, rect.width || 320));
        setFloating(window.innerWidth - w - 12, 72, w);
      }
    });

    if (btnRedockPh) {
      btnRedockPh.addEventListener('click', (e) => { e.stopPropagation(); redock(); });
    }

    handle.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
      e.preventDefault();
      const rect = card.getBoundingClientRect();
      cardDrag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        initLeft: rect.left,
        initTop: rect.top,
        initWidth: rect.width,
        activated: isFloating
      };
      safeSetCapture(handle, e.pointerId);
      if (isFloating) card.classList.add('is-dragging');
    });

    handle.addEventListener('pointermove', (e) => {
      if (!cardDrag || cardDrag.pointerId !== e.pointerId) return;
      if (!cardDrag.activated) {
        if (Math.hypot(e.clientX - cardDrag.startX, e.clientY - cardDrag.startY) < 4) return;
        cardDrag.activated = true;
        setFloating(cardDrag.initLeft, cardDrag.initTop, cardDrag.initWidth);
        card.classList.add('is-dragging');
      }
      const pos = clampCardPos(e.clientX - cardDrag.offsetX, e.clientY - cardDrag.offsetY);
      card.style.left = `${pos.left}px`;
      card.style.top = `${pos.top}px`;
    });

    const endDrag = (e) => {
      if (!cardDrag || cardDrag.pointerId !== e.pointerId) return;
      safeReleaseCapture(handle, e.pointerId);
      card.classList.remove('is-dragging');
      cardDrag = null;
    };
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', () => {
      if (!isFloating) return;
      const curL = parseFloat(card.style.left) || 12;
      const curT = parseFloat(card.style.top) || 80;
      const pos = clampCardPos(curL, curT);
      card.style.left = `${pos.left}px`;
      card.style.top = `${pos.top}px`;
    });
  }

  window.FlowchartModule = {
    init: initFlowchartModule,
    render: renderAll,
    reloadFromStorage,
    redockCodeCard: () => { if (redockCodeCardFn) redockCodeCardFn(); },
    startMockChallenge,
    endMockChallenge,
    getState: () => state
  };
})();
