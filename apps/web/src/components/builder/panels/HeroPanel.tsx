"use client";

import type { WeddingContent } from "@happywed/themes";
import { Button } from "@happywed/ui";
import { defaultOgTitle } from "@/lib/og";
import { toVietnamDateTimeInput } from "@/lib/wedding-date";
import { isHeroDateInSync, syncHeroDateWithMainEvent, updateHeroDate } from "@/lib/wedding-events";
import { ASPECTS } from "../CropDialog";
import { FieldError, TextField } from "../fields";
import { ImageUploadButton } from "../ImageUploadButton";
import type { ContentPanelProps, UpdateSettings, WeddingSettings } from "../types";

interface HeroPanelProps extends ContentPanelProps {
  settings: WeddingSettings;
  onSettingsChange: UpdateSettings;
}

export function HeroPanel({ content, onChange, settings, onSettingsChange }: HeroPanelProps) {
  const hero = content.heroData;

  function updateHero(patch: Partial<WeddingContent["heroData"]>) {
    onChange((prev) => ({ ...prev, heroData: { ...prev.heroData, ...patch } }));
  }

  function updateNames(patch: { groomName?: string; brideName?: string }) {
    updateHero(patch);
    // An untouched share title keeps following the names
    if (settings.ogTitle === defaultOgTitle(hero.groomName, hero.brideName)) {
      const next = { ...hero, ...patch };
      onSettingsChange({ ogTitle: defaultOgTitle(next.groomName, next.brideName) });
    }
  }

  return (
    <>
      <TextField
        label="Tên Chú rể"
        value={hero.groomName}
        maxLength={100}
        onChange={(event) => updateNames({ groomName: event.target.value })}
      />
      <TextField
        label="Tên Cô dâu"
        value={hero.brideName}
        maxLength={100}
        onChange={(event) => updateNames({ brideName: event.target.value })}
      />
      <TextField
        label="Lời mời"
        value={hero.tagline}
        maxLength={160}
        onChange={(event) => updateHero({ tagline: event.target.value })}
      />
      <TextField
        label="Huy hiệu Cung – Mệnh"
        value={hero.astrologyBadge ?? ""}
        maxLength={80}
        placeholder="Sư Tử (Hỏa) × Song Ngư (Thủy)"
        onChange={(event) => updateHero({ astrologyBadge: event.target.value })}
      />
      <TextField
        label="Ngày giờ cưới chính"
        type="datetime-local"
        value={toVietnamDateTimeInput(hero.weddingDateIso)}
        onChange={(event) => {
          const { value } = event.target;
          onChange((prev) => updateHeroDate(prev, value));
        }}
      />
      {!isHeroDateInSync(content) && (
        <div className="space-y-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <p>Ngày này khác với ngày của lễ chính trong mục Thông tin 2 lễ.</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onChange(syncHeroDateWithMainEvent)}
          >
            Lấy theo lễ chính
          </Button>
        </div>
      )}
      <TextField
        label="Ngày cưới hiển thị trên thiệp"
        value={hero.weddingDateLabel}
        maxLength={60}
        onChange={(event) => updateHero({ weddingDateLabel: event.target.value })}
      />

      <div className="space-y-2">
        <p className="text-xs text-stone-600">Ảnh bìa</p>
        <div className="flex items-start gap-3">
          {hero.coverImageUrl && (
            <img
              src={hero.coverImageUrl}
              alt="Ảnh bìa hiện tại"
              className="aspect-[3/4] w-20 rounded-xl object-cover"
            />
          )}
          <div className="space-y-2">
            <ImageUploadButton
              label={hero.coverImageUrl ? "Đổi ảnh bìa" : "Tải ảnh bìa"}
              type="COVER"
              aspects={[ASPECTS.portrait]}
              includeOg
              onUploaded={(media) => {
                updateHero({ coverImageUrl: media.mobileUrl });
                onSettingsChange({ ogImage: media.ogUrl });
              }}
            />
            {hero.coverImageUrl && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => updateHero({ coverImageUrl: undefined })}
              >
                Gỡ ảnh bìa
              </Button>
            )}
          </div>
        </div>
        <p className="text-xs text-stone-500">Ảnh bìa mới cũng được dùng cho thẻ chia sẻ Zalo.</p>
      </div>

      <FieldError>
        {(!hero.groomName.trim() || !hero.brideName.trim()) && "Cần nhập đủ tên hai bạn để lưu."}
      </FieldError>
    </>
  );
}
