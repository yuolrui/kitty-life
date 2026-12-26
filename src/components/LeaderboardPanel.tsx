import { useCallback, useEffect, useMemo, useState } from 'react';
import { type User } from 'firebase/auth';
import { Check, Copy, RefreshCw, Share2, Trophy, X } from 'lucide-react';
import { fetchLeaderboard, publishToLeaderboard } from '../firebase/service';
import {
  MOOD_META,
  STAGE_META,
  type CatState,
  type LeaderboardEntry,
} from '../types/game';
import { CatPortrait } from './CatPortrait';

type SortKey = 'level' | 'bond' | 'happiness';

interface LeaderboardPanelProps {
  cat: CatState;
  user: User | null;
  onRequireSignIn: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function LeaderboardPanel({
  cat,
  user,
  onRequireSignIn,
  onNotify,
}: LeaderboardPanelProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('level');
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLeaderboard();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? '排行榜加载失败，请稍后重试。' : '加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  const sortedEntries = useMemo(() => {
    const copy = [...entries];
    copy.sort((a, b) => {
      if (sortKey === 'bond') {
        return b.bond - a.bond || b.level - a.level;
      }
      if (sortKey === 'happiness') {
        return b.happiness - a.happiness || b.totalInteractions - a.totalInteractions;
      }
      return b.level - a.level || b.xp - a.xp || b.bond - a.bond;
    });
    return copy;
  }, [entries, sortKey]);

  const myRank = useMemo(() => {
    if (!user) return null;
    const idx = sortedEntries.findIndex((e) => e.ownerUid === user.uid);
    return idx >= 0 ? idx + 1 : null;
  }, [sortedEntries, user]);

  const handlePublish = async () => {
    if (!user) {
      await onRequireSignIn();
      return;
    }
    setPublishing(true);
    try {
      await publishToLeaderboard(user, cat);
      onNotify(`已将「${cat.name}」的成长分享到排行榜！`);
      await loadBoard();
    } catch {
      onNotify('分享失败，请确认账号邮箱已验证后重试。');
    } finally {
      setPublishing(false);
    }
  };

  const shareText = `我在「像素喵呜」养了一只超可爱的${STAGE_META[cat.stage].label}猫咪「${cat.name}」！目前 Lv.${cat.level} · 亲密度 ${cat.bond} · 心情${MOOD_META[cat.mood].label}。${cat.shoutout ? `“${cat.shoutout}”` : ''}`;

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      onNotify('成长卡片文案已复制！');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('复制失败，请手动选中文本复制。');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top publish & personal summary bar */}
      <div className="pixel-panel p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <CatPortrait
            appearance={{
              furId: cat.furId,
              patternId: cat.patternId,
              eyeId: cat.eyeId,
              accessoryId: cat.accessoryId,
              roomId: cat.roomId,
            }}
            stage={cat.stage}
            mood={cat.mood}
            size={64}
            animate
          />
          <div className="min-w-0 space-y-1">
            <h2 className="font-pixel text-xl text-[#3B281E] truncate">
              {cat.name}
            </h2>
            <p className="text-xs text-[#786051] flex flex-wrap items-center gap-2">
              <span className="font-mono tabular-nums">Lv.{cat.level}</span>
              <span aria-hidden="true">·</span>
              <span>{STAGE_META[cat.stage].label}</span>
              <span aria-hidden="true">·</span>
              <span>亲密度 <strong className="font-mono tabular-nums text-[#3B281E]">{cat.bond}</strong></span>
              {myRank !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B9503A] font-semibold">当前第 {myRank} 名</span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="pixel-btn bg-[#F3EDE0] text-[#3B281E] text-sm font-medium px-4 py-2 rounded-md inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            生成分享卡
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing}
            className="pixel-btn bg-[#E06D53] text-white text-sm font-medium px-4 py-2 rounded-md inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Trophy className="w-4 h-4" />
            {publishing ? '同步中…' : user ? '分享上榜 / 更新' : '登录并分享上榜'}
          </button>
        </div>
      </div>

      {/* Leaderboard list */}
      <div className="pixel-panel overflow-hidden">
        <div className="px-5 py-4 border-b-2 border-[#E3D7C3] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-[#EFE7D6] p-1 rounded-md border border-[#CBB89D]">
            {(
              [
                { id: 'level', label: '等级总榜' },
                { id: 'bond', label: '亲密度榜' },
                { id: 'happiness', label: '好心情榜' },
              ] as { id: SortKey; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSortKey(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  sortKey === tab.id
                    ? 'bg-[#FFFDF7] text-[#3B281E] shadow-sm font-semibold'
                    : 'text-[#786051] hover:text-[#3B281E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadBoard()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#786051] hover:text-[#3B281E] transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            刷新榜单
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#786051]">
            正在读取小屋排行榜…
          </div>
        ) : error ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-[#B9503A]">{error}</p>
            <button
              type="button"
              onClick={() => void loadBoard()}
              className="pixel-btn bg-[#F3EDE0] text-[#3B281E] text-xs font-medium px-4 py-2 rounded-md"
            >
              重新加载
            </button>
          </div>
        ) : sortedEntries.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="font-pixel text-lg text-[#3B281E]">榜单还空着呢</p>
            <p className="text-sm text-[#786051]">
              点击上方「分享上榜」，让你的「{cat.name}」成为第一位登上排行榜的小猫吧。
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EDE4D3]">
            {sortedEntries.map((entry, idx) => {
              const isMine = user?.uid === entry.ownerUid;
              const rank = idx + 1;
              return (
                <li
                  key={entry.id}
                  className={`px-5 py-3.5 flex items-center gap-4 transition-colors ${
                    isMine ? 'bg-[#FDF1EB]' : 'hover:bg-[#FAF5E9]'
                  }`}
                >
                  <div
                    className={`w-8 text-center font-mono tabular-nums font-bold text-base shrink-0 ${
                      rank === 1
                        ? 'text-[#C88412]'
                        : rank === 2
                          ? 'text-[#6D7D8C]'
                          : rank === 3
                            ? 'text-[#A6633E]'
                            : 'text-[#8C7565]'
                    }`}
                  >
                    #{rank}
                  </div>

                  <CatPortrait
                    appearance={{
                      furId: entry.furId,
                      patternId: entry.patternId,
                      eyeId: entry.eyeId,
                      accessoryId: entry.accessoryId,
                      roomId: entry.roomId,
                    }}
                    stage={entry.stage}
                    mood={entry.mood}
                    size={52}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-pixel text-base text-[#3B281E] truncate">
                        {entry.catName}
                      </span>
                      <span className="text-xs text-[#786051] truncate">
                        {entry.ownerDisplayName}
                        {isMine ? '（我）' : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#786051] mt-0.5 truncate">
                      {STAGE_META[entry.stage]?.label ?? '奶猫期'} · {MOOD_META[entry.mood]?.label ?? '心情愉快'}
                      {entry.shoutout ? ` · ${entry.shoutout}` : ''}
                    </p>
                  </div>

                  <div className="text-right shrink-0 space-y-0.5">
                    <div className="font-mono tabular-nums font-bold text-sm text-[#3B281E]">
                      {sortKey === 'bond'
                        ? `亲密 ${entry.bond}`
                        : sortKey === 'happiness'
                          ? `心情 ${entry.happiness}`
                          : `Lv.${entry.level}`}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[#8C7565]">
                      {sortKey === 'level'
                        ? `亲密 ${entry.bond} · 互动 ${entry.totalInteractions}`
                        : `Lv.${entry.level} · 互动 ${entry.totalInteractions}`}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Share Card Modal */}
      {showShareModal && (
        <div
          className="fixed inset-0 z-50 bg-[#3B281E]/55 flex items-center justify-center p-4"
          onClick={() => setShowShareModal(false)}
        >
          <div
            className="pixel-panel max-w-sm w-full p-6 space-y-4 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-pixel text-lg text-[#3B281E]">猫咪成长分享卡</h3>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="p-1 text-[#786051] hover:text-[#3B281E]"
                aria-label="关闭分享卡"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-md border-2 border-[#4A3525] bg-[#F9F4E8] p-4 flex flex-col items-center text-center gap-3">
              <CatPortrait
                appearance={{
                  furId: cat.furId,
                  patternId: cat.patternId,
                  eyeId: cat.eyeId,
                  accessoryId: cat.accessoryId,
                  roomId: cat.roomId,
                }}
                stage={cat.stage}
                mood={cat.mood}
                size={128}
                animate
              />
              <div>
                <p className="font-pixel text-xl text-[#3B281E]">{cat.name}</p>
                <p className="text-xs text-[#786051] mt-0.5">
                  {STAGE_META[cat.stage].label} · Lv.{cat.level} · {MOOD_META[cat.mood].label}
                </p>
              </div>
              <div className="w-full grid grid-cols-3 gap-2 pt-2 border-t border-[#E3D7C3] text-xs">
                <div>
                  <div className="text-[#786051]">亲密度</div>
                  <div className="font-mono tabular-nums font-bold text-[#3B281E]">{cat.bond}</div>
                </div>
                <div>
                  <div className="text-[#786051]">心情值</div>
                  <div className="font-mono tabular-nums font-bold text-[#3B281E]">{cat.happiness}</div>
                </div>
                <div>
                  <div className="text-[#786051]">总互动</div>
                  <div className="font-mono tabular-nums font-bold text-[#3B281E]">
                    {cat.totalFeeds + cat.totalPets + cat.totalPlays}
                  </div>
                </div>
              </div>
              {cat.shoutout && (
                <p className="text-xs text-[#5E4638] italic">“{cat.shoutout}”</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleCopyShare()}
              className="pixel-btn w-full bg-[#E06D53] text-white text-sm font-medium py-2.5 px-4 rounded-md inline-flex items-center justify-center gap-2"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? '已复制分享文案' : '复制成长文案'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
