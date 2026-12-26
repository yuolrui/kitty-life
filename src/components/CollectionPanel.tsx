import { useState } from 'react';
import { Award, Check, Lock, Sparkles, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  BREED_CODEX,
  RARITY_META,
  RARE_TOY_CODEX,
  type BreedCodexItem,
  type CatState,
  type CollectibleToyId,
  type FurId,
  type RareToyCodexItem,
} from '../types/game';
import { CatPortrait } from './CatPortrait';
import { ItemSprite } from './ItemSprite';

type CodexSection = 'breeds' | 'toys' | 'achievements';

interface CollectionPanelProps {
  cat: CatState;
  unlockedBreeds: Set<FurId>;
  unlockedToys: Set<CollectibleToyId>;
  onSwitchBreed: (breed: BreedCodexItem) => void;
  onRedeemBreed: (breed: BreedCodexItem) => void;
  onRedeemToy: (toy: RareToyCodexItem) => void;
  onUseToy: (toy: RareToyCodexItem) => void;
}

export function CollectionPanel({
  cat,
  unlockedBreeds,
  unlockedToys,
  onSwitchBreed,
  onRedeemBreed,
  onRedeemToy,
  onUseToy,
}: CollectionPanelProps) {
  const [section, setSection] = useState<CodexSection>('breeds');
  const [selectedBreed, setSelectedBreed] = useState<BreedCodexItem | null>(null);
  const [selectedToy, setSelectedToy] = useState<RareToyCodexItem | null>(null);

  const unlockedAchSet = new Set(cat.unlockedAchievements);
  const totalItems = BREED_CODEX.length + RARE_TOY_CODEX.length + ACHIEVEMENTS.length;
  const collectedItems =
    unlockedBreeds.size + unlockedToys.size + unlockedAchSet.size;
  const overallPct = Math.round((collectedItems / Math.max(1, totalItems)) * 100);

  return (
    <div className="space-y-6">
      {/* Summary Header & Overall Progress */}
      <div className="pixel-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-pixel text-2xl text-[#3B281E]">猫咪图鉴收藏</h1>
            <p className="text-xs text-[#786051] flex flex-wrap items-center gap-2">
              <span>品种 <strong className="font-mono tabular-nums text-[#3B281E]">{unlockedBreeds.size}/{BREED_CODEX.length}</strong></span>
              <span aria-hidden="true">·</span>
              <span>玩具 <strong className="font-mono tabular-nums text-[#3B281E]">{unlockedToys.size}/{RARE_TOY_CODEX.length}</strong></span>
              <span aria-hidden="true">·</span>
              <span>徽章 <strong className="font-mono tabular-nums text-[#3B281E]">{unlockedAchSet.size}/{ACHIEVEMENTS.length}</strong></span>
              <span aria-hidden="true">·</span>
              <span>当前小鱼币 <strong className="font-mono tabular-nums text-[#B27219]">{cat.coins}</strong></span>
            </p>
          </div>

          <div className="flex items-center gap-1 bg-[#EFE7D6] p-1 rounded-md border border-[#CBB89D] shrink-0">
            {(
              [
                { id: 'breeds', label: '猫咪品种' },
                { id: 'toys', label: '稀有玩具' },
                { id: 'achievements', label: '成就徽章' },
              ] as { id: CodexSection; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  section === tab.id
                    ? 'bg-[#FFFDF7] text-[#3B281E] shadow-sm font-semibold'
                    : 'text-[#786051] hover:text-[#3B281E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#786051]">图鉴总收集度</span>
            <span className="font-mono tabular-nums font-bold text-[#3B281E]">
              {collectedItems} / {totalItems} ({overallPct}%)
            </span>
          </div>
          <div className="pixel-bar-track h-3">
            <div
              className="pixel-bar-fill bg-[#E06D53]"
              style={{ transform: `scaleX(${overallPct / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* Section 1: Cat Breeds Codex */}
      {section === 'breeds' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BREED_CODEX.map((breed) => {
            const unlocked = unlockedBreeds.has(breed.furId);
            const isCurrent = cat.furId === breed.furId;
            const rarity = RARITY_META[breed.rarity];

            return (
              <div
                key={breed.furId}
                className={`pixel-panel p-4 flex flex-col gap-3 transition-transform hover:-translate-y-0.5 ${
                  !unlocked ? 'bg-[#F5EFE3]' : isCurrent ? 'bg-[#FFF6EE]' : 'bg-[#FFFDF7]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedBreed(breed)}
                  className="flex flex-col items-center gap-2.5 text-center cursor-pointer"
                >
                  <div className="relative">
                    <CatPortrait
                      appearance={{
                        furId: breed.furId,
                        patternId: breed.signaturePattern,
                        eyeId: breed.signatureEye,
                        accessoryId: breed.signatureAccessory,
                        roomId: breed.signatureRoom,
                      }}
                      stage="adult"
                      mood={unlocked ? 'happy' : 'calm'}
                      size={96}
                      className={!unlocked ? 'brightness-[0.22] sepia-[0.4] contrast-75' : ''}
                    />
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-[#3B281E]/85 text-[#FFFDF7] flex items-center justify-center">
                          <Lock className="w-4 h-4" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <div className="font-pixel text-base text-[#3B281E]">
                      {unlocked ? breed.name : '未发现品种'}
                    </div>
                    <div className="text-[11px] flex items-center justify-center gap-1.5">
                      <span className="font-semibold" style={{ color: rarity.color }}>
                        {rarity.label}
                      </span>
                      <span aria-hidden="true" className="text-[#CBB89D]">·</span>
                      <span className="text-[#786051]">
                        {unlocked ? (isCurrent ? '当前形象' : '已收录') : breed.unlockHint}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="mt-auto pt-2 border-t border-[#EAE0CE]">
                  {unlocked ? (
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => onSwitchBreed(breed)}
                      className={`pixel-btn w-full py-2 px-3 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        isCurrent
                          ? 'bg-[#E3F0E6] text-[#2F593B]'
                          : 'bg-[#F9F4E8] text-[#3B281E]'
                      }`}
                    >
                      {isCurrent ? <Check className="w-3.5 h-3.5" /> : null}
                      {isCurrent ? '使用中' : '切换为该品种'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={cat.coins < breed.coinCost}
                      onClick={() => onRedeemBreed(breed)}
                      className="pixel-btn w-full py-2 px-3 rounded-md text-xs font-semibold bg-[#E6A23C] text-[#3B281E] whitespace-nowrap"
                    >
                      {breed.coinCost} 小鱼币解锁
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Section 2: Rare Toys Codex */}
      {section === 'toys' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RARE_TOY_CODEX.map((toy) => {
            const unlocked = unlockedToys.has(toy.id);
            const rarity = RARITY_META[toy.rarity];

            return (
              <div
                key={toy.id}
                className={`pixel-panel p-4 flex flex-col gap-3 transition-transform hover:-translate-y-0.5 ${
                  !unlocked ? 'bg-[#F5EFE3]' : 'bg-[#FFFDF7]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedToy(toy)}
                  className="flex flex-col items-center gap-2.5 text-center cursor-pointer"
                >
                  <div
                    className={`w-24 h-24 rounded-lg border-2 border-[#4A3525] flex items-center justify-center relative ${
                      unlocked ? 'bg-[#F9F4E8]' : 'bg-[#E8DEC9]'
                    }`}
                  >
                    <div className={!unlocked ? 'brightness-[0.2] opacity-55' : ''}>
                      <ItemSprite kind={toy.id} size={56} />
                    </div>
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-[#3B281E]/85 text-[#FFFDF7] flex items-center justify-center">
                          <Lock className="w-4 h-4" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <div className="font-pixel text-base text-[#3B281E]">
                      {unlocked ? toy.name : '神秘玩具'}
                    </div>
                    <div className="text-[11px] flex items-center justify-center gap-1.5">
                      <span className="font-semibold" style={{ color: rarity.color }}>
                        {rarity.label}
                      </span>
                      <span aria-hidden="true" className="text-[#CBB89D]">·</span>
                      <span className="text-[#786051]">
                        {unlocked ? (toy.playableToyId ? '互动玩具' : '珍藏玩具') : toy.unlockHint}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="mt-auto pt-2 border-t border-[#EAE0CE]">
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => onUseToy(toy)}
                      className="pixel-btn w-full py-2 px-3 rounded-md text-xs font-semibold bg-[#5C8F6A] text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {toy.playableToyId ? '去小屋玩耍' : '逗猫试试'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={cat.coins < toy.coinCost}
                      onClick={() => onRedeemToy(toy)}
                      className="pixel-btn w-full py-2 px-3 rounded-md text-xs font-semibold bg-[#E6A23C] text-[#3B281E] whitespace-nowrap"
                    >
                      {toy.coinCost} 小鱼币解锁
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Section 3: Achievement Badges */}
      {section === 'achievements' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const done = unlockedAchSet.has(ach.id);
            const prog = ach.progress(cat);
            const pct = Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100));
            const rarity = RARITY_META[ach.rarity];

            return (
              <div
                key={ach.id}
                className={`pixel-panel p-4 flex flex-col gap-3 ${
                  done ? 'bg-[#FFF8E6]' : 'bg-[#F5EFE3]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-md border-2 flex items-center justify-center shrink-0 ${
                      done
                        ? 'border-[#4A3525] bg-[#F2C14E] text-[#3B281E]'
                        : 'border-[#CBB89D] bg-[#EDE4D3] text-[#9C8470]'
                    }`}
                  >
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-pixel text-base text-[#3B281E] truncate">
                        {ach.title}
                      </span>
                      <span
                        className="text-[11px] font-semibold shrink-0"
                        style={{ color: rarity.color }}
                      >
                        {rarity.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B5445]">{ach.desc}</p>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px] text-[#786051]">
                    <span>{done ? '已达成' : '收集进度'}</span>
                    <span className="font-mono tabular-nums font-bold text-[#3B281E]">
                      {prog.current} / {prog.target}
                    </span>
                  </div>
                  <div className="pixel-bar-track h-2">
                    <div
                      className={`pixel-bar-fill ${done ? 'bg-[#E6A23C]' : 'bg-[#9C8470]'}`}
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Breed Detail Modal */}
      {selectedBreed && (
        <div
          className="fixed inset-0 z-50 bg-[#3B281E]/55 flex items-center justify-center p-4"
          onClick={() => setSelectedBreed(null)}
        >
          <div
            className="pixel-panel max-w-sm w-full p-6 space-y-4 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-pixel text-lg text-[#3B281E]">
                {unlockedBreeds.has(selectedBreed.furId) ? selectedBreed.name : '未发现品种'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBreed(null)}
                className="p-1 text-[#786051] hover:text-[#3B281E]"
                aria-label="关闭详情"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center gap-3">
              <CatPortrait
                appearance={{
                  furId: selectedBreed.furId,
                  patternId: selectedBreed.signaturePattern,
                  eyeId: selectedBreed.signatureEye,
                  accessoryId: selectedBreed.signatureAccessory,
                  roomId: selectedBreed.signatureRoom,
                }}
                stage="adult"
                mood="happy"
                size={128}
                animate={unlockedBreeds.has(selectedBreed.furId)}
                className={!unlockedBreeds.has(selectedBreed.furId) ? 'brightness-[0.22] sepia-[0.4]' : ''}
              />
              <div className="text-xs font-semibold" style={{ color: RARITY_META[selectedBreed.rarity].color }}>
                {RARITY_META[selectedBreed.rarity].label}品种 · {selectedBreed.unlockHint}
              </div>
              <p className="text-sm text-[#5E4638] leading-relaxed">
                {unlockedBreeds.has(selectedBreed.furId)
                  ? selectedBreed.personality
                  : '达成解锁条件或使用小鱼币提前解锁，即可查看这只小猫的完整档案并切换造型。'}
              </p>
            </div>

            {unlockedBreeds.has(selectedBreed.furId) ? (
              <button
                type="button"
                disabled={cat.furId === selectedBreed.furId}
                onClick={() => {
                  onSwitchBreed(selectedBreed);
                  setSelectedBreed(null);
                }}
                className="pixel-btn w-full py-2.5 rounded-md text-sm font-semibold bg-[#E06D53] text-white"
              >
                {cat.furId === selectedBreed.furId ? '当前正在使用' : '切换为该品种'}
              </button>
            ) : (
              <button
                type="button"
                disabled={cat.coins < selectedBreed.coinCost}
                onClick={() => {
                  onRedeemBreed(selectedBreed);
                  setSelectedBreed(null);
                }}
                className="pixel-btn w-full py-2.5 rounded-md text-sm font-semibold bg-[#E6A23C] text-[#3B281E]"
              >
                使用 {selectedBreed.coinCost} 小鱼币解锁
              </button>
            )}
          </div>
        </div>
      )}

      {/* Rare Toy Detail Modal */}
      {selectedToy && (
        <div
          className="fixed inset-0 z-50 bg-[#3B281E]/55 flex items-center justify-center p-4"
          onClick={() => setSelectedToy(null)}
        >
          <div
            className="pixel-panel max-w-sm w-full p-6 space-y-4 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-pixel text-lg text-[#3B281E]">
                {unlockedToys.has(selectedToy.id) ? selectedToy.name : '神秘玩具'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedToy(null)}
                className="p-1 text-[#786051] hover:text-[#3B281E]"
                aria-label="关闭详情"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-28 h-28 rounded-lg border-2 border-[#4A3525] bg-[#F9F4E8] flex items-center justify-center">
                <div className={!unlockedToys.has(selectedToy.id) ? 'brightness-[0.2] opacity-55' : ''}>
                  <ItemSprite kind={selectedToy.id} size={72} />
                </div>
              </div>
              <div className="text-xs font-semibold" style={{ color: RARITY_META[selectedToy.rarity].color }}>
                {RARITY_META[selectedToy.rarity].label}玩具 · {selectedToy.unlockHint}
              </div>
              <p className="text-sm text-[#5E4638] leading-relaxed">
                {unlockedToys.has(selectedToy.id)
                  ? `${selectedToy.desc}（${selectedToy.bonusText}）`
                  : '解锁后即可收入图鉴并随时逗猫玩耍，带来额外经验与心情加成。'}
              </p>
            </div>

            {unlockedToys.has(selectedToy.id) ? (
              <button
                type="button"
                onClick={() => {
                  onUseToy(selectedToy);
                  setSelectedToy(null);
                }}
                className="pixel-btn w-full py-2.5 rounded-md text-sm font-semibold bg-[#5C8F6A] text-white"
              >
                {selectedToy.playableToyId ? '去小屋玩耍' : '逗猫试试'}
              </button>
            ) : (
              <button
                type="button"
                disabled={cat.coins < selectedToy.coinCost}
                onClick={() => {
                  onRedeemToy(selectedToy);
                  setSelectedToy(null);
                }}
                className="pixel-btn w-full py-2.5 rounded-md text-sm font-semibold bg-[#E6A23C] text-[#3B281E]"
              >
                使用 {selectedToy.coinCost} 小鱼币解锁
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
