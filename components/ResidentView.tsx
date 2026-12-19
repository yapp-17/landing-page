'use client';

import { useState } from 'react';
import { XP_PER_BLOCK, leaderboard, levelOf, nf, type Period } from '@/lib/ranks';

export type Connection = {
  status: 'checking' | 'connected' | 'disconnected';
  /** 확장 프로그램이 알려 준 누적 차단 수. 한 번도 받지 못했으면 null */
  count: number | null;
};

type Props = {
  hidden: boolean;
  connection: Connection;
  onRefresh: () => void;
  nickname: string;
  onNicknameChange: (value: string) => void;
  onNicknameSave: () => void;
  legacyCount: number;
};

const PERIODS: { key: Period; label: string }[] = [
  { key: 'today', label: '오늘' },
  { key: 'week', label: '이번 주' },
  { key: 'all', label: '전체' },
];

const MEDALS = ['1위 · GOLD', '2위 · SILVER', '3위 · BRONZE'];

export default function ResidentView({
  hidden,
  connection,
  onRefresh,
  nickname,
  onNicknameChange,
  onNicknameSave,
  legacyCount,
}: Props) {
  const [period, setPeriod] = useState<Period>('today');
  const rows = leaderboard(period);
  const { status, count } = connection;

  const connectionName =
    status === 'connected' ? '확장 프로그램 연결됨' : status === 'disconnected' ? '확장 프로그램 미연결' : '확장 프로그램 연결 확인 중';
  const connectionInfo =
    status === 'connected'
      ? 'X-MAS 확장 프로그램에 저장된 실제 기록입니다. 통합 순위표와는 별도로 표시됩니다.'
      : status === 'disconnected'
        ? '설치 후 확장 프로그램을 불러오고 이 페이지를 새로고침하세요. 기존 베타 사용자는 최신 버전으로 업데이트해야 연결됩니다.'
        : '설치한 브라우저에서 X-MAS 기록을 확인합니다.';
  const statsTime = count !== null ? '이 브라우저의 누적 기록' : status === 'disconnected' ? '기록 아직 없음' : '연결 확인 중';

  return (
    <section id="resident-view" className="view subpage wrap" hidden={hidden} aria-labelledby="resident-title">
      <div className="page-title">
        <p className="section-kicker">MY DASHBOARD</p>
        <h1 id="resident-title">나의 주민 수첩</h1>
        <p>내 포인트와 누적 차단 콘텐츠, 마을 랭킹을 확인하세요.</p>
      </div>

      <div className="stats-paper panel">
        <div className="stats-person">
          <div className="avatar profile" aria-hidden="true">❄</div>
          <div className="profile-details">
            <label htmlFor="nickname">주민 이름</label>
            <form
              id="nickname-form"
              onSubmit={(e) => {
                e.preventDefault();
                onNicknameSave();
              }}
            >
              <input
                id="nickname"
                maxLength={18}
                placeholder="나의 주민 이름"
                autoComplete="off"
                value={nickname}
                onChange={(e) => onNicknameChange(e.target.value)}
              />
              <button className="copy" type="submit">저장</button>
            </form>
            <span id="resident-level">{count !== null ? levelOf(count) : '확장 프로그램 연결 필요'}</span>
          </div>
        </div>
        <div className="stats-values">
          <div>
            <span>나의 포인트</span>
            <strong id="my-xp">{count !== null ? `${nf.format(count * XP_PER_BLOCK)} XP` : '—'}</strong>
            <span id="stats-time">{statsTime}</span>
          </div>
          <div>
            <span>누적 차단 콘텐츠</span>
            <strong id="my-blocks">{count !== null ? `${nf.format(count)}개` : '—'}</strong>
            <span>차단마다 10 XP</span>
          </div>
        </div>
        <div className="stats-connection">
          <span id="connection-name" className={`connection-status${status === 'connected' ? ' connected' : ''}`}>
            {connectionName}
          </span>
          <button id="refresh-stats" type="button" className="copy" onClick={onRefresh}>
            새로고침
          </button>
          <p id="connection-info">{connectionInfo}</p>
          <a href="#download" id="not-installed" className="text-link" hidden={status !== 'disconnected'}>
            설치 / 업데이트 안내
          </a>
        </div>
      </div>

      <div id="legacy-demo" className="legacy-demo" hidden={legacyCount <= 0}>
        <strong>이전 웹 체험 기록</strong>{' '}
        <span id="legacy-value">
          {nf.format(legacyCount * XP_PER_BLOCK)} XP · {nf.format(legacyCount)}개 차단
        </span>
        <span>실제 확장 프로그램 포인트와 별도입니다.</span>
      </div>

      <div className="dashboard-rank panel">
        <div className="dashboard-rank-head">
          <h2>마을 랭킹</h2>
          <div className="periods" role="group" aria-label="랭킹 기간">
            {PERIODS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={period === key ? 'selected' : undefined}
                aria-pressed={period === key}
                onClick={() => setPeriod(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="rank-note">예시 랭킹 · 실제 참여자 통합 집계는 아직 연결되지 않았습니다.</p>
        <div id="podium" className="podium">
          {[1, 0, 2].map((i) => {
            const r = rows[i];
            return (
              <article key={r.name} className={`podium-card${i === 0 ? ' first' : i === 2 ? ' third' : ''}`}>
                <span className="medal">{MEDALS[i]}</span>
                <div className={`avatar ${r.hat}`} aria-hidden="true">{r.icon}</div>
                <b>{r.name}</b>
                <small>{r.title}</small>
                <strong>{nf.format(r.blocks * XP_PER_BLOCK)} XP</strong>
              </article>
            );
          })}
        </div>
        <div className="ledger">
          <div className="ledger-head">
            <span>순위</span>
            <span>마을 주민</span>
            <span>획득 XP</span>
            <span>차단 수</span>
          </div>
          <div id="rank-list">
            {rows.map((r, i) => (
              <div className="ledger-row" key={r.name}>
                <span className="rank-num">{i + 1}</span>
                <span className="resident-info">
                  <div className="mini-avatar" aria-hidden="true">{r.icon}</div>
                  <span>
                    <b>{r.name}</b>
                    <small>{r.title}</small>
                  </span>
                </span>
                <span>{nf.format(r.blocks * XP_PER_BLOCK)} XP</span>
                <span>{nf.format(r.blocks)}개</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
