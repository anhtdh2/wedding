"use client";

import {
  getPairStory,
  getPersonStory,
  type CoupleSynergyResult,
  type PersonAstrologyProfile,
} from "@happywed/astrology";
import { CopyButton } from "@/components/shared/CopyButton";
import { ConstellationArt } from "./ConstellationArt";

function PersonChapter({ name, profile }: { name: string; profile: PersonAstrologyProfile }) {
  const { zodiac, eastern } = profile;
  const { day, month, isLeap } = eastern.lunarDate;
  const story = getPersonStory(profile);
  return (
    <article className="flex flex-col rounded-[2rem] bg-white p-7 sm:p-10">
      <p className="text-ink-3">
        <span className="font-medium text-ink">{name}</span>, {zodiac.nameVi}
      </p>
      <h3 className="headline mt-2 text-3xl leading-tight sm:text-4xl">{story.title}</h3>
      <p className="mt-5 text-lg leading-relaxed text-pretty text-ink-2">{story.story}</p>
      <p className="mt-5 leading-relaxed text-pretty text-ink-2">
        <span className="font-medium text-ink">Điều ít người biết:</span> {story.unseen}
      </p>
      <blockquote className="mt-7 border-t border-line pt-6">
        <p className="text-sm text-ink-3">Câu {name} vẫn chờ được nghe</p>
        <p className="headline mt-1.5 text-2xl leading-snug text-brand">“{story.longsToHear}”</p>
      </blockquote>
      <div className="mt-auto pt-8">
        <div className="rounded-2xl bg-mist p-5 leading-relaxed">
          <p className="font-medium">
            Tuổi {eastern.canChi}, {eastern.napAmVi}
          </p>
          <p className="mt-1.5 text-[0.9375rem] text-ink-2">{story.napAmStory}</p>
          <p className="mt-1.5 text-[0.9375rem] text-ink-2">{story.yearStory}</p>
          <p className="mt-3 text-sm text-ink-3">
            Âm lịch: ngày {day} tháng {month}
            {isLeap ? " (nhuận)" : ""} năm {eastern.canChi}
          </p>
        </div>
      </div>
    </article>
  );
}

/** Two birth dates told as one story: each of them, then the home they make together. */
export function CoupleStory({
  synergy,
  groomName,
  brideName,
}: {
  synergy: CoupleSynergyResult;
  groomName: string;
  brideName: string;
}) {
  const pair = getPairStory(synergy);
  return (
    <div className="space-y-4 sm:space-y-5">
      <header className="relative overflow-hidden rounded-[2rem] bg-black px-6 py-16 text-center text-white sm:py-24">
        <ConstellationArt
          name={synergy.groom.zodiac.nameVi}
          className="absolute top-6 -left-8 h-56 w-56 opacity-70 sm:top-1/2 sm:left-10 sm:h-72 sm:w-72 sm:-translate-y-1/2"
        />
        <ConstellationArt
          name={synergy.bride.zodiac.nameVi}
          className="absolute -right-8 bottom-6 h-56 w-56 opacity-70 sm:top-1/2 sm:right-10 sm:bottom-auto sm:h-72 sm:w-72 sm:-translate-y-1/2"
        />
        <div className="relative mx-auto max-w-xl">
          <p className="text-white/75">
            {groomName} và {brideName}
          </p>
          <h2 className="headline mt-3 text-[clamp(2.25rem,5.5vw,4rem)] leading-[1.1] tracking-[-0.035em]">{pair.title}</h2>
          <p className="mt-5 text-white/75">
            {synergy.groom.zodiac.nameVi} mang tính {synergy.groom.zodiac.elementVi}, {synergy.bride.zodiac.nameVi} mang tính{" "}
            {synergy.bride.zodiac.elementVi}
          </p>
        </div>
      </header>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <PersonChapter name={groomName} profile={synergy.groom} />
        <PersonChapter name={brideName} profile={synergy.bride} />
      </div>

      <section className="rounded-[2rem] bg-white p-7 sm:p-12">
        <h3 className="headline text-3xl leading-tight sm:text-4xl">Khi về chung một nhà</h3>
        <p className="mt-5 max-w-3xl text-xl leading-relaxed text-pretty text-ink-2">{pair.story}</p>
        <dl className="mt-9 grid gap-7 border-t border-line pt-8 sm:grid-cols-3 sm:gap-10">
          <div>
            <dt className="font-medium">Chỗ hay vướng</dt>
            <dd className="mt-1.5 leading-relaxed text-ink-2">{pair.friction}</dd>
          </div>
          <div>
            <dt className="font-medium">Một thói quen nhỏ</dt>
            <dd className="mt-1.5 leading-relaxed text-ink-2">{pair.habit}</dd>
          </div>
          <div>
            <dt className="font-medium">Hai mệnh gặp nhau</dt>
            <dd className="mt-1.5 leading-relaxed text-ink-2">{synergy.nguHanhRelationVi}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-[2rem] bg-brand px-7 py-14 text-center text-white sm:py-20">
        <p className="text-white/85">Một câu để in lên thiệp của hai bạn</p>
        <p className="headline mx-auto mt-4 mb-8 max-w-3xl text-[clamp(1.75rem,4.5vw,3.25rem)] leading-[1.2] tracking-[-0.03em]">
          {pair.invitationLine}
        </p>
        <CopyButton text={pair.invitationLine} label="Chép câu này" />
      </section>

      <p className="px-2 text-center text-sm leading-relaxed text-ink-3">
        Cung mệnh là một cách kể chuyện, không phải lời phán. Hợp nhau hay không, hai bạn biết rõ nhất.
      </p>
    </div>
  );
}
