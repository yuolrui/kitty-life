import { useState } from 'react';
import { Check, Shuffle } from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  CAT_NAME_MAX_LENGTH,
  EYE_OPTIONS,
  FUR_OPTIONS,
  MOOD_META,
  PATTERN_OPTIONS,
  ROOM_OPTIONS,
  SHOUTOUT_MAX_LENGTH,
  STAGE_META,
  sanitizeCatName,
  sanitizeShoutout,
  type CatAppearance,
  type CatState,
} from '../types/game';
import { ROOM_BG_URLS } from '../engine/pixelRenderer';
import { CatPortrait } from './CatPortrait';

interface CustomizePanelProps {
  cat: CatState;
  onApply: (updates: Partial<CatAppearance> & { name: string; shoutout: string }) => void;
}

export function CustomizePanel({ cat, onApply }: CustomizePanelProps) {
  const [name, setName] = useState(cat.name);
  const [shoutout, setShoutout] = useState(cat.shoutout);
  const [appearance, setAppearance] = useState<CatAppearance>({
    furId: cat.furId,
    patternId: cat.patternId,
    eyeId: cat.eyeId,
    accessoryId: cat.accessoryId,
    roomId: cat.roomId,
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setAppearance({
      furId: pick(FUR_OPTIONS).id,
      patternId: pick(PATTERN_OPTIONS).id,
      eyeId: pick(EYE_OPTIONS).id,
      accessoryId: pick(ACCESSORY_OPTIONS).id,
      roomId: pick(ROOM_OPTIONS).id,
    });
    setSavedNotice(false);
  };

  const handleSave = () => {
    onApply({
      ...appearance,
      name: sanitizeCatName(name),
      shoutout: sanitizeShoutout(shoutout),
    });
    setName(sanitizeCatName(name));
    setShoutout(sanitizeShoutout(shoutout));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left live pixel preview */}
      <div className="lg:col-span-5 pixel-panel p-6 flex flex-col items-center text-center gap-4">
        <CatPortrait
          appearance={appearance}
          stage={cat.stage}
          mood={cat.mood}
          size={196}
          animate
          className="shadow-[4px_4px_0px_#CBB89D]"
        />
        <div className="space-y-1">
          <h2 className="font-pixel text-2xl text-[#3B281E]">
            {sanitizeCatName(name)}
          </h2>
          <p className="text-xs text-[#786051] flex items-center justify-center gap-2">
            <span>{STAGE_META[cat.stage].label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Lv.{cat.level}</span>
            <span aria-hidden="true">·</span>
            <span>{MOOD_META[cat.mood].label}</span>
          </p>
        </div>

        <div className="w-full pt-2 border-t border-[#E3D7C3] space-y-3 text-left">
          <div>
            <label htmlFor="cat-name-input" className="block text-xs font-semibold text-[#5E4638] mb-1.5">
              猫咪昵称（最多 {CAT_NAME_MAX_LENGTH} 字）
            </label>
            <input
              id="cat-name-input"
              type="text"
              maxLength={CAT_NAME_MAX_LENGTH}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSavedNotice(false);
              }}
              placeholder="给猫咪起个好听的名字"
              className="w-full px-3 py-2 text-sm rounded-md border-2 border-[#4A3525] bg-[#FFFDF7] text-[#3B281E] focus:border-[#E06D53]"
            />
          </div>

          <div>
            <label htmlFor="cat-shoutout-input" className="block text-xs font-semibold text-[#5E4638] mb-1.5">
              上榜签名（最多 {SHOUTOUT_MAX_LENGTH} 字）
            </label>
            <textarea
              id="cat-shoutout-input"
              rows={2}
              maxLength={SHOUTOUT_MAX_LENGTH}
              value={shoutout}
              onChange={(e) => {
                setShoutout(e.target.value);
                setSavedNotice(false);
              }}
              placeholder="写一句想分享给其他铲屎官的话"
              className="w-full px-3 py-2 text-sm rounded-md border-2 border-[#4A3525] bg-[#FFFDF7] text-[#3B281E] focus:border-[#E06D53] resize-none"
            />
          </div>
        </div>

        <div className="w-full flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleRandomize}
            className="pixel-btn flex-1 bg-[#F3EDE0] text-[#3B281E] text-sm font-medium py-2.5 px-4 rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Shuffle className="w-4 h-4" />
            随机搭配
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="pixel-btn flex-1 bg-[#E06D53] text-white text-sm font-medium py-2.5 px-4 rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {savedNotice ? <Check className="w-4 h-4" /> : null}
            {savedNotice ? '已换好装' : '保存装扮'}
          </button>
        </div>
      </div>

      {/* Right customization selectors */}
      <div className="lg:col-span-7 pixel-panel p-6 space-y-6">
        <section className="space-y-2.5">
          <h3 className="font-pixel text-base text-[#3B281E]">毛色品种</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {FUR_OPTIONS.map((fur) => {
              const active = appearance.furId === fur.id;
              return (
                <button
                  key={fur.id}
                  type="button"
                  onClick={() => {
                    setAppearance((prev) => ({ ...prev, furId: fur.id }));
                    setSavedNotice(false);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md border-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#4A3525] bg-[#FDE8E2] text-[#3B281E] shadow-[2px_2px_0px_#4A3525]'
                      : 'border-[#D5C6B0] bg-[#FFFDF7] text-[#5E4638] hover:border-[#8E7563]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-sm border-2 border-[#4A3525] shrink-0"
                    style={{ backgroundColor: fur.base }}
                  />
                  <span>{fur.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2.5 pt-2 border-t border-[#E8DEC9]">
          <h3 className="font-pixel text-base text-[#3B281E]">花纹图案</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PATTERN_OPTIONS.map((pat) => {
              const active = appearance.patternId === pat.id;
              return (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => {
                    setAppearance((prev) => ({ ...prev, patternId: pat.id }));
                    setSavedNotice(false);
                  }}
                  className={`px-3 py-2.5 rounded-md border-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#4A3525] bg-[#FDE8E2] text-[#3B281E] shadow-[2px_2px_0px_#4A3525]'
                      : 'border-[#D5C6B0] bg-[#FFFDF7] text-[#5E4638] hover:border-[#8E7563]'
                  }`}
                >
                  {pat.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2.5 pt-2 border-t border-[#E8DEC9]">
          <h3 className="font-pixel text-base text-[#3B281E]">瞳色选择</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {EYE_OPTIONS.map((eye) => {
              const active = appearance.eyeId === eye.id;
              return (
                <button
                  key={eye.id}
                  type="button"
                  onClick={() => {
                    setAppearance((prev) => ({ ...prev, eyeId: eye.id }));
                    setSavedNotice(false);
                  }}
                  className={`flex items-center justify-center gap-2 px-2.5 py-2.5 rounded-md border-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#4A3525] bg-[#FDE8E2] text-[#3B281E] shadow-[2px_2px_0px_#4A3525]'
                      : 'border-[#D5C6B0] bg-[#FFFDF7] text-[#5E4638] hover:border-[#8E7563]'
                  }`}
                >
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#4A3525]"
                      style={{ backgroundColor: eye.left }}
                    />
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#4A3525]"
                      style={{ backgroundColor: eye.right }}
                    />
                  </span>
                  <span>{eye.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2.5 pt-2 border-t border-[#E8DEC9]">
          <h3 className="font-pixel text-base text-[#3B281E]">可爱配饰</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ACCESSORY_OPTIONS.map((acc) => {
              const active = appearance.accessoryId === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setAppearance((prev) => ({ ...prev, accessoryId: acc.id }));
                    setSavedNotice(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-md border-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#4A3525] bg-[#FDE8E2] text-[#3B281E] shadow-[2px_2px_0px_#4A3525]'
                      : 'border-[#D5C6B0] bg-[#FFFDF7] text-[#5E4638] hover:border-[#8E7563]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-[#4A3525] shrink-0"
                    style={{ backgroundColor: acc.color }}
                  />
                  <span>{acc.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2.5 pt-2 border-t border-[#E8DEC9]">
          <h3 className="font-pixel text-base text-[#3B281E]">小屋主题</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ROOM_OPTIONS.map((room) => {
              const active = appearance.roomId === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    setAppearance((prev) => ({ ...prev, roomId: room.id }));
                    setSavedNotice(false);
                  }}
                  className={`overflow-hidden rounded-lg border-2 text-left transition-all ${
                    active
                      ? 'border-[#4A3525] bg-[#FDE8E2] shadow-[3px_3px_0px_#4A3525]'
                      : 'border-[#D5C6B0] bg-[#FFFDF7] hover:border-[#8E7563]'
                  }`}
                >
                  <div
                    className="w-full aspect-[3/2] overflow-hidden border-b-2 border-[#4A3525]/20"
                    style={{ backgroundColor: room.preview }}
                  >
                    <img
                      src={ROOM_BG_URLS[room.id]}
                      alt={room.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <div className="px-3 py-2 text-xs font-semibold text-[#3B281E] text-center whitespace-nowrap">
                    {room.label}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
