import { useState } from 'react';
import { Award, CalendarCheck, Check, Cloud, Fish, RotateCcw, Save } from 'lucide-react';
import {
  ACHIEVEMENTS,
  DAILY_REWARDS,
  MOOD_META,
  RARE_SNACKS,
  STAGE_META,
  type CatState,
  type GrowthStage,
} from '../types/game';
import { ItemSprite } from './ItemSprite';

interface JournalPanelProps {
  cat: CatState;
  isSignedIn: boolean;
  cloudSaving: boolean;
  lastCloudSyncLabel: string | null;
  checkInClaimedToday: boolean;
  checkInStreak: number;
  onClaimDaily: () => void;
  onSaveNow: () => void;
  onResetGame: () => void;
  onOpenCollection: () => void;
}

const STAGE_ORDER: GrowthStage[] = ['kitten', 'junior', 'adult', 'elder'];

export function JournalPanel({
  cat,
  isSignedIn,
  cloudSaving,
  lastCloudSyncLabel,
  checkInClaimedToday,
  checkInStreak,
  onClaimDaily,
  onSaveNow,
  onResetGame,
  onOpenCollection,
}: JournalPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const currentStageIdx = STAGE_ORDER.indexOf(cat.stage);
  const unlockedSet = new Set(cat.unlockedAchievements);

  const cycleDay = checkInClaimedToday
    ? ((Math.max(1, checkInStreak) - 1) % 7) + 1
    : (Math.max(0, checkInStreak) % 7) + 1;

  const savedTime = new Date(cat.lastSavedAt).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="space-y-6">
      {/* 7-Day Daily Check-In Reward Calendar */}
      <div className="pixel-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-pixel text-xl text-[#3B281E] flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-[#E06D53]" />
              每日签到奖励
            </h2>
            <p className="text-xs text-[#786051]">
              {checkInClaimedToday
                ? `今日已签到 · 已连续登录 ${checkInStreak} 天，明天继续来领好礼`
                : `连续登录可领取额外小鱼币与稀有猫咪零食（当前连续 ${checkInStreak} 天）`}
            </p>
          </div>
          <button
            type="button"
            disabled={checkInClaimedToday}
            onClick={onClaimDaily}
            className={`pixel-btn px-5 py-2.5 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 ${
              checkInClaimedToday
                ? 'bg-[#E3F0E6] text-[#2F593B]'
                : 'bg-[#E06D53] text-white'
            }`}
          >
            {checkInClaimedToday ? '今日已领取' : `领取第 ${cycleDay} 天奖励`}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {DAILY_REWARDS.map((reward) => {
            const snack = reward.snackId
              ? RARE_SNACKS.find((s) => s.id === reward.snackId)
              : null;
            const claimed = checkInClaimedToday
              ? reward.day <= cycleDay
              : reward.day < cycleDay;
            const isToday = !checkInClaimedToday && reward.day === cycleDay;

            return (
              <div
                key={reward.day}
                className={`p-3 rounded-lg border-2 flex flex-col items-center text-center gap-2 relative ${
                  isToday
                    ? 'border-[#4A3525] bg-[#FFF4E0] shadow-[2px_2px_0px_#4A3525]'
                    : claimed
                      ? 'border-[#9C8470] bg-[#E8F1EA]'
                      : reward.highlight
                        ? 'border-[#D9A760] bg-[#FFF9ED]'
                        : 'border-[#DFD2BD] bg-[#F9F4E8]'
                }`}
              >
                <div className="text-[11px] font-mono tabular-nums font-bold text-[#786051]">
                  第 {reward.day} 天
                </div>

                <div className="h-10 flex items-center justify-center">
                  {snack ? (
                    <ItemSprite kind={snack.id} size={36} />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#E6EFF6] border-2 border-[#4A3525] flex items-center justify-center">
                      <Fish className="w-5 h-5 text-[#4A7EB0]" />
                    </div>
                  )}
                </div>

                <div className="space-y-0.5 text-[11px]">
                  <div className="font-mono tabular-nums font-bold text-[#B27219]">
                    +{reward.coins} 小鱼币
                  </div>
                  {snack && (
                    <div className="text-[#B9503A] font-semibold truncate">
                      {snack.name} ×{reward.snackCount ?? 1}
                    </div>
                  )}
                </div>

                {claimed && (
                  <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#5C8F6A] text-white flex items-center justify-center">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Save status & lifetime stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 pixel-panel p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-pixel text-xl text-[#3B281E]">成长阶段档案</h2>
              <p className="text-xs text-[#786051] mt-1">
                当前心情：{MOOD_META[cat.mood].label} · 陪伴第 {cat.streakDays} 天
              </p>
            </div>
            <span className="font-mono tabular-nums text-sm font-bold text-[#B9503A]">
              Lv.{cat.level}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STAGE_ORDER.map((stage, idx) => {
              const meta = STAGE_META[stage];
              const reached = idx <= currentStageIdx;
              const isCurrent = idx === currentStageIdx;
              return (
                <div
                  key={stage}
                  className={`p-3.5 rounded-md border-2 ${
                    isCurrent
                      ? 'border-[#4A3525] bg-[#FDE8E2]'
                      : reached
                        ? 'border-[#9C8470] bg-[#FAF4E8]'
                        : 'border-[#E0D5C3] bg-[#F5EFE3] opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-base text-[#3B281E]">
                      {meta.label}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-[#786051]">
                      {meta.range}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5445] mt-1.5 leading-relaxed">
                    {meta.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 pixel-panel p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <h2 className="font-pixel text-xl text-[#3B281E]">存档与记录</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-md bg-[#F9F4E8] border border-[#DFD2BD]">
                <div className="text-xs text-[#786051]">累计喂食</div>
                <div className="font-mono tabular-nums font-bold text-lg text-[#3B281E]">
                  {cat.totalFeeds}
                </div>
              </div>
              <div className="p-3 rounded-md bg-[#F9F4E8] border border-[#DFD2BD]">
                <div className="text-xs text-[#786051]">累计抚摸</div>
                <div className="font-mono tabular-nums font-bold text-lg text-[#3B281E]">
                  {cat.totalPets}
                </div>
              </div>
              <div className="p-3 rounded-md bg-[#F9F4E8] border border-[#DFD2BD]">
                <div className="text-xs text-[#786051]">累计玩耍</div>
                <div className="font-mono tabular-nums font-bold text-lg text-[#3B281E]">
                  {cat.totalPlays}
                </div>
              </div>
              <div className="p-3 rounded-md bg-[#F9F4E8] border border-[#DFD2BD]">
                <div className="text-xs text-[#786051]">亲密度</div>
                <div className="font-mono tabular-nums font-bold text-lg text-[#3B281E]">
                  {cat.bond}
                </div>
              </div>
            </div>

            <div className="text-xs text-[#786051] space-y-1 pt-2 border-t border-[#E8DEC9]">
              <p>本地存档时间：{savedTime}</p>
              <p className="inline-flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5" />
                {isSignedIn
                  ? lastCloudSyncLabel
                    ? `云端已同步 · ${lastCloudSyncLabel}`
                    : '云端同步已就绪'
                  : '未登录账号（当前仅本地存档）'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSaveNow}
              disabled={cloudSaving}
              className="pixel-btn flex-1 bg-[#5C8F6A] text-white text-sm font-medium py-2.5 px-4 rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              {cloudSaving ? '保存中…' : '立即存档'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="pixel-btn bg-[#F3EDE0] text-[#786051] hover:text-[#B9503A] text-sm font-medium py-2.5 px-4 rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              重开
            </button>
          </div>
        </div>
      </div>

      {/* Achievements grid */}
      <div className="pixel-panel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-3">
            <h2 className="font-pixel text-xl text-[#3B281E]">成长徽章</h2>
            <span className="text-xs text-[#786051] font-mono tabular-nums">
              已达成 {cat.unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenCollection}
            className="text-xs font-semibold text-[#B9503A] hover:underline whitespace-nowrap"
          >
            前往完整图鉴
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const done = unlockedSet.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-3.5 rounded-md border-2 flex items-start gap-3 ${
                  done
                    ? 'border-[#4A3525] bg-[#FFF8E6]'
                    : 'border-[#E3D7C3] bg-[#F7F2E7] opacity-70'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-md border-2 flex items-center justify-center shrink-0 ${
                    done
                      ? 'border-[#4A3525] bg-[#F2C14E] text-[#3B281E]'
                      : 'border-[#CBB89D] bg-[#EDE4D3] text-[#9C8470]'
                  }`}
                >
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#3B281E]">
                    {ach.title}
                  </div>
                  <div className="text-xs text-[#786051] mt-0.5">{ach.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* In-app reset confirmation modal (no window.confirm) */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 bg-[#3B281E]/55 flex items-center justify-center p-4"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="pixel-panel max-w-sm w-full p-6 space-y-4 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-pixel text-lg text-[#3B281E]">确认重新开始？</h3>
            <p className="text-sm text-[#6B5445] leading-relaxed">
              重开后将重置当前猫咪「{cat.name}」的本地等级、心情与配饰记录。此操作无法撤销。
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="pixel-btn flex-1 bg-[#F3EDE0] text-[#3B281E] text-sm font-medium py-2 rounded-md"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetGame();
                }}
                className="pixel-btn flex-1 bg-[#B9503A] text-white text-sm font-medium py-2 rounded-md"
              >
                确认重开
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
