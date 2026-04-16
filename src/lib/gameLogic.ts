import type { Field, PuyoPair, PuyoColor, GroupData, EliminateResult } from './types';
import {
  ROWS, COLS, SPAWN_ROW, SPAWN_COL, COLORS, MIN_CHAIN,
  ROTATION_OFFSET, ROTATION_ORDER,
  getChainBonus, COLOR_BONUS, getGroupBonus,
} from './constants';

// フィールド初期化
export function createEmptyField(): Field {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ color: null as PuyoColor }))
  );
}

// フィールドのディープコピー
export function cloneField(field: Field): Field {
  return field.map(row => row.map(cell => ({ ...cell })));
}

// ランダムぷよペア生成
export function createRandomPair(): PuyoPair {
  const mainColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  const subColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  return {
    main: { color: mainColor, row: SPAWN_ROW, col: SPAWN_COL },
    sub:  { color: subColor,  row: SPAWN_ROW - 1, col: SPAWN_COL },
    rotation: 'up',
  };
}

// 座標がフィールド内か
function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < ROWS && col >= 0 && col < COLS;
}

// フィールドのセルが空か
function isEmpty(field: Field, row: number, col: number): boolean {
  return inBounds(row, col) && field[row][col].color === null;
}

// 指定位置にぷよを置けるか
function canPlace(field: Field, row: number, col: number): boolean {
  return inBounds(row, col) && field[row][col].color === null;
}

// ぷよペアを指定オフセット分移動できるか
export function canMove(field: Field, pair: PuyoPair, dr: number, dc: number): boolean {
  const newMainRow = pair.main.row + dr;
  const newMainCol = pair.main.col + dc;
  const newSubRow  = pair.sub.row + dr;
  const newSubCol  = pair.sub.col + dc;

  return canPlace(field, newMainRow, newMainCol) && canPlace(field, newSubRow, newSubCol);
}

// ぷよペアを移動（移動不可なら元のまま返す）
export function movePair(field: Field, pair: PuyoPair, dr: number, dc: number): PuyoPair {
  if (!canMove(field, pair, dr, dc)) return pair;
  return {
    ...pair,
    main: { ...pair.main, row: pair.main.row + dr, col: pair.main.col + dc },
    sub:  { ...pair.sub,  row: pair.sub.row  + dr, col: pair.sub.col  + dc },
  };
}

// 回転処理（壁蹴り込み）
export function rotatePair(field: Field, pair: PuyoPair, direction: 'cw' | 'ccw'): PuyoPair {
  const currentIndex = ROTATION_ORDER.indexOf(pair.rotation);
  const nextIndex = direction === 'cw'
    ? (currentIndex + 1) % 4
    : (currentIndex + 3) % 4;
  const nextRotation = ROTATION_ORDER[nextIndex];

  const offset = ROTATION_OFFSET[nextRotation];
  let newSubRow = pair.main.row + offset.row;
  let newSubCol = pair.main.col + offset.col;
  let newMainRow = pair.main.row;
  let newMainCol = pair.main.col;

  // 壁蹴り: subが左壁外
  if (newSubCol < 0) {
    newMainCol += 1;
    newSubCol += 1;
  }
  // 壁蹴り: subが右壁外
  else if (newSubCol >= COLS) {
    newMainCol -= 1;
    newSubCol -= 1;
  }
  // 壁蹴り: subが床下（down回転で底）
  else if (newSubRow >= ROWS) {
    // 回転不可
    return pair;
  }

  // 壁蹴り後もmainが有効か確認
  if (!canPlace(field, newMainRow, newMainCol)) return pair;
  if (!canPlace(field, newSubRow, newSubCol)) return pair;

  return {
    ...pair,
    main: { ...pair.main, row: newMainRow, col: newMainCol },
    sub:  { ...pair.sub,  row: newSubRow,  col: newSubCol },
    rotation: nextRotation,
  };
}

// ハードドロップ: 最下まで即落下
export function hardDrop(field: Field, pair: PuyoPair): PuyoPair {
  let current = pair;
  while (canMove(field, current, 1, 0)) {
    current = movePair(field, current, 1, 0);
  }
  return current;
}

// フィールドにぷよペアを固定
export function lockPair(field: Field, pair: PuyoPair): Field {
  const newField = cloneField(field);
  const { main, sub } = pair;

  if (inBounds(main.row, main.col)) {
    newField[main.row][main.col].color = main.color;
  }
  if (inBounds(sub.row, sub.col)) {
    newField[sub.row][sub.col].color = sub.color;
  }
  return newField;
}

// 重力処理: 列ごとに非nullセルを下詰め
export function applyGravity(field: Field): Field {
  const newField = createEmptyField();

  for (let c = 0; c < COLS; c++) {
    const nonEmpty: PuyoColor[] = [];
    for (let r = 0; r < ROWS; r++) {
      if (field[r][c].color !== null) {
        nonEmpty.push(field[r][c].color);
      }
    }
    // 下から詰める
    for (let i = 0; i < nonEmpty.length; i++) {
      newField[ROWS - 1 - i][c].color = nonEmpty[nonEmpty.length - 1 - i];
    }
  }
  return newField;
}

// BFS Flood Fill で同色連結グループを検出
export function findGroups(field: Field): Map<string, Set<string>> {
  const visited = new Set<string>();
  const groups = new Map<string, Set<string>>();

  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${r},${c}`;
      if (visited.has(key)) continue;
      const color = field[r][c].color;
      if (color === null) {
        visited.add(key);
        continue;
      }

      // BFS
      const group = new Set<string>();
      const queue: string[] = [key];

      while (queue.length > 0) {
        const current = queue.shift()!;
        if (visited.has(current)) continue;
        visited.add(current);
        group.add(current);

        const [cr, cc] = current.split(',').map(Number);
        for (const [dr, dc] of directions) {
          const nr = cr + dr;
          const nc = cc + dc;
          const nkey = `${nr},${nc}`;
          if (inBounds(nr, nc) && !visited.has(nkey) && field[nr][nc].color === color) {
            queue.push(nkey);
          }
        }
      }

      groups.set(key, group);
    }
  }

  return groups;
}

// 4個以上のグループを消去
export function eliminateGroups(field: Field, groups: Map<string, Set<string>>): EliminateResult {
  const newField = cloneField(field);
  let eliminated = false;
  const groupDataList: GroupData[] = [];
  let eliminatedCount = 0;

  for (const [, group] of groups) {
    if (group.size < MIN_CHAIN) continue;

    // グループの色を取得
    const firstKey = group.values().next().value!;
    const [fr, fc] = firstKey.split(',').map(Number);
    const color = field[fr][fc].color;
    if (!color) continue;

    eliminated = true;
    eliminatedCount += group.size;
    groupDataList.push({ size: group.size, color });

    for (const coord of group) {
      const [r, c] = coord.split(',').map(Number);
      newField[r][c].color = null;
    }
  }

  return { newField, eliminated, groupData: groupDataList, eliminatedCount };
}

// スコア計算
export function calcScore(groupData: GroupData[], chainCount: number): number {
  const totalPuyos = groupData.reduce((sum, g) => sum + g.size, 0);
  const chainBonus = getChainBonus(chainCount);

  const colors = new Set(groupData.map(g => g.color)).size;
  const colorBonus = COLOR_BONUS[colors] ?? 0;

  const groupBonus = groupData.reduce((sum, g) => sum + getGroupBonus(g.size), 0);

  const multiplier = chainBonus + colorBonus + groupBonus;
  return totalPuyos * Math.max(multiplier, 1);
}

// ゲームオーバー判定: スポーン位置に色があるか
export function isGameOver(field: Field): boolean {
  return field[SPAWN_ROW][SPAWN_COL].color !== null ||
         (SPAWN_ROW - 1 >= 0 && field[SPAWN_ROW - 1][SPAWN_COL].color !== null);
}

// フィールドとcurrentPairを合成してdisplay用の色を返す
export function getDisplayColor(
  field: Field,
  currentPair: PuyoPair | null,
  row: number,
  col: number
): PuyoColor {
  if (currentPair) {
    if (currentPair.main.row === row && currentPair.main.col === col) {
      return currentPair.main.color;
    }
    if (currentPair.sub.row === row && currentPair.sub.col === col) {
      return currentPair.sub.color;
    }
  }
  return field[row][col].color;
}
