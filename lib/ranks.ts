// 시연용 순위 데이터. 실제 사용자 통합 집계 서버는 아직 연결되지 않았다.
export type Resident = {
  name: string;
  hat: string;
  icon: string;
  title: string;
  base: number;
};

export type Period = 'today' | 'week' | 'all';

export const RANKS: Resident[] = [
  { name: '눈덩이왕', hat: 'gold-hat', icon: '✳', title: '솔로 마스터', base: 184 },
  { name: '연애말고게임', hat: 'blue-hat', icon: '◆', title: '솔로 마스터', base: 147 },
  { name: '크리스마스OFF', hat: 'red-hat', icon: '❄', title: '솔로 마스터', base: 126 },
  { name: '집순이용사', hat: 'green-hat', icon: '●', title: '솔로 전사', base: 99 },
  { name: '그냥12월25일', hat: 'blue-hat', icon: '✦', title: '솔로 전사', base: 87 },
  { name: '산타출입금지', hat: 'gold-hat', icon: '✧', title: '솔로 전사', base: 72 },
  { name: '이불밖은위험해', hat: 'red-hat', icon: '✳', title: '솔로 전사', base: 65 },
];

export const XP_PER_BLOCK = 10;

export const nf = new Intl.NumberFormat('ko-KR');

export function leaderboard(period: Period) {
  const scale = period === 'today' ? 1 : period === 'week' ? 6 : 13;
  return RANKS.map((r, i) => ({
    ...r,
    blocks: r.base * scale + (period === 'today' ? 0 : (7 - i) * 2),
  }));
}

export function levelOf(count: number) {
  const xp = count * XP_PER_BLOCK;
  const lv = Math.floor(xp / 60) + 1;
  const name = ['솔로 견습생', '솔로 전사', '솔로 마스터'][Math.min(2, lv - 1)];
  return `LV. ${lv} ${name}`;
}
