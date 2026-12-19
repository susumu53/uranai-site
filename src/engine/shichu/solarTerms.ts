// 天文計算（Meeus アルゴリズムに基づく太陽視黄経＋二分法）による二十四節気（節入り）算出
// 対応年範囲: 1900〜2100年（JST / UTC+9 基準）

export interface JstDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  utcMs: number;
}

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DEG2RAD = Math.PI / 180;

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

// ユリウス日（UTC ms -> JD）
function utcMsToJd(utcMs: number): number {
  return utcMs / 86400000 + 2440587.5;
}

// 太陽の見かけ黄経（度、0=春分, 315=立春）
export function solarApparentLongitudeDeg(utcMs: number): number {
  // J2000.0 からのユリウス世紀数 T (TT ≈ UTC + ~69s)
  const jd = utcMsToJd(utcMs + 69184);
  const T = (jd - 2451545.0) / 36525.0;
  const T2 = T * T;

  // 幾何学的平均黄経 L0
  const L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T2);
  // 平均近点角 M
  const M = normalizeDeg(357.52911 + 35999.05029 * T - 0.0001537 * T2);
  const Mrad = M * DEG2RAD;

  // 中心差 C
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);

  const trueLong = L0 + C;
  // 章動・光行差補正（Meeus Ch.25 標準式）
  const omega = (125.04 - 1934.136 * T) * DEG2RAD;
  const apparentLong = trueLong - 0.00569 - 0.00478 * Math.sin(omega);

  return normalizeDeg(apparentLong);
}

// 12の「節」（月柱切替）: 太陽黄経と近似月日
export const JIE_DEFINITIONS: ReadonlyArray<{
  name: string;
  monthIndex: number; // 0=寅月(立春), 1=卯月(啓蟄), ..., 11=丑月(小寒)
  longitude: number;
  approxMonth: number;
  approxDay: number;
}> = [
  { name: '立春', monthIndex: 0, longitude: 315, approxMonth: 2, approxDay: 4 },
  { name: '啓蟄', monthIndex: 1, longitude: 345, approxMonth: 3, approxDay: 6 },
  { name: '清明', monthIndex: 2, longitude: 15, approxMonth: 4, approxDay: 5 },
  { name: '立夏', monthIndex: 3, longitude: 45, approxMonth: 5, approxDay: 6 },
  { name: '芒種', monthIndex: 4, longitude: 75, approxMonth: 6, approxDay: 6 },
  { name: '小暑', monthIndex: 5, longitude: 105, approxMonth: 7, approxDay: 7 },
  { name: '立秋', monthIndex: 6, longitude: 135, approxMonth: 8, approxDay: 8 },
  { name: '白露', monthIndex: 7, longitude: 165, approxMonth: 9, approxDay: 8 },
  { name: '寒露', monthIndex: 8, longitude: 195, approxMonth: 10, approxDay: 8 },
  { name: '立冬', monthIndex: 9, longitude: 225, approxMonth: 11, approxDay: 7 },
  { name: '大雪', monthIndex: 10, longitude: 255, approxMonth: 12, approxDay: 7 },
  { name: '小寒', monthIndex: 11, longitude: 285, approxMonth: 1, approxDay: 6 },
];

export function utcMsToJst(utcMs: number): JstDateTime {
  const d = new Date(utcMs + JST_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    utcMs,
  };
}

export function jstToUtcMs(
  year: number,
  month: number,
  day: number,
  hour = 12,
  minute = 0
): number {
  return Date.UTC(year, month - 1, day, hour, minute, 0, 0) - JST_OFFSET_MS;
}

// 太陽黄経が targetLongitude に達する UTC ミリ秒を二分法で精密算出
export function getJieTimestampJst(year: number, targetLongitude: number): JstDateTime {
  const def = JIE_DEFINITIONS.find((d) => d.longitude === targetLongitude);
  const approxMonth = def ? def.approxMonth : 1;
  const approxDay = def ? def.approxDay : 1;

  let lo = Date.UTC(year, approxMonth - 1, approxDay - 4, 0, 0, 0);
  let hi = Date.UTC(year, approxMonth - 1, approxDay + 4, 0, 0, 0);

  const signedDiff = (lon: number): number => {
    let diff = lon - targetLongitude;
    while (diff > 180) diff -= 360;
    while (diff < -180) diff += 360;
    return diff;
  };

  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const diff = signedDiff(solarApparentLongitudeDeg(mid));
    if (diff < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return utcMsToJst(Math.round((lo + hi) / 2));
}

export function getRisshunJst(year: number): JstDateTime {
  return getJieTimestampJst(year, 315);
}

// 指定年の12節入り日時を時系列昇順で取得（前後年の境界探索にも利用）
export function getAllJieAroundYear(year: number): Array<{
  name: string;
  monthIndex: number;
  longitude: number;
  jst: JstDateTime;
}> {
  const items: Array<{
    name: string;
    monthIndex: number;
    longitude: number;
    jst: JstDateTime;
  }> = [];

  for (const y of [year - 1, year, year + 1]) {
    for (const def of JIE_DEFINITIONS) {
      items.push({
        name: def.name,
        monthIndex: def.monthIndex,
        longitude: def.longitude,
        jst: getJieTimestampJst(y, def.longitude),
      });
    }
  }

  items.sort((a, b) => a.jst.utcMs - b.jst.utcMs);
  return items;
}
