import { MAX_SKILL_CARDS } from '../shared/skillDefaults';
import type { PageSubmissionSkillCardRef } from '../shared/types';
import { newBlockId } from './blockUtils';
import { characterDisplayName, useCharactersCatalog } from './CharactersCatalog';
import { characterSkillHref, skillImageSrc } from './characterLinks';
import { useSkillCatalog } from './SkillCatalog';

type ViewProps = {
  skills: PageSubmissionSkillCardRef[];
};

export function SkillCardsView({ skills }: ViewProps) {
  const catalog = useCharactersCatalog();

  return (
    <ul className="wiki-guide-skill-chip-grid not-prose" aria-label="スキル例">
      {skills.map((skill) => {
        const href = characterSkillHref(skill.characterSlug, skill.skillName);
        const imageSrc = skillImageSrc(skill.skillName);
        const label = skill.skillName.trim() || '（スキル名）';
        const charName = characterDisplayName(skill.characterSlug, catalog);
        return (
          <li key={skill.id}>
            <a
              href={href}
              className="wiki-tier-char-chip"
              aria-label={charName ? `${label}（${charName}）` : label}
            >
              <div className="wiki-tier-char-chip-portrait">
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt=""
                    width={88}
                    height={88}
                    className="wiki-tier-char-chip-img"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="wiki-tier-char-chip-img wiki-tier-char-chip-img--empty" aria-hidden />
                )}
              </div>
              <span className="wiki-tier-char-chip-name">{label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

type EditableProps = {
  skills: PageSubmissionSkillCardRef[];
  onChange: (skills: PageSubmissionSkillCardRef[]) => void;
};

const skillSelectClass =
  'w-full min-w-0 flex-1 rounded border border-[var(--g8-border,#ccc)] bg-white px-2 py-1.5 text-xs';

export function SkillCardsControls({ skills, onChange }: EditableProps) {
  const skillCatalog = useSkillCatalog();

  function updateFromSkillName(id: string, skillName: string) {
    const opt = skillCatalog.find((s) => s.skillName === skillName);
    if (!opt) return;
    onChange(
      skills.map((s) =>
        s.id === id ? { ...s, skillName: opt.skillName, characterSlug: opt.characterSlug } : s,
      ),
    );
  }

  function addSkill() {
    if (skills.length >= MAX_SKILL_CARDS) return;
    const used = new Set(skills.map((s) => s.skillName));
    const next = skillCatalog.find((s) => !used.has(s.skillName)) ?? skillCatalog[0];
    if (!next) return;
    onChange([
      ...skills,
      { id: newBlockId(), characterSlug: next.characterSlug, skillName: next.skillName },
    ]);
  }

  function removeSkill(id: string) {
    if (skills.length <= 1) return;
    onChange(skills.filter((s) => s.id !== id));
  }

  return (
    <div className="ps-editable-skills-controls">
      <p className="ps-editable-deck-label">スキルカード</p>
      <ul className="ps-editable-skills-form">
        {skills.map((skill, index) => (
          <li key={skill.id} className="ps-editable-skills-row">
            <span className="ps-editable-skills-row-num">{index + 1}</span>
            <select
              className={skillSelectClass}
              value={skill.skillName}
              aria-label={`スキル ${index + 1}`}
              onChange={(e) => updateFromSkillName(skill.id, e.target.value)}
            >
              {!skillCatalog.some((s) => s.skillName === skill.skillName) && skill.skillName ? (
                <option value={skill.skillName}>{skill.skillName}</option>
              ) : null}
              {skillCatalog.map((s) => (
                <option key={s.skillName} value={s.skillName}>
                  {s.skillName}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="ps-btn ps-btn--ghost"
              disabled={skills.length <= 1}
              onClick={() => removeSkill(skill.id)}
            >
              削除
            </button>
          </li>
        ))}
      </ul>
      {skills.length < MAX_SKILL_CARDS ? (
        <button type="button" className="ps-btn" onClick={addSkill}>
          ＋ スキルカードを追加
        </button>
      ) : null}
    </div>
  );
}

export function EditableSkillCards({ skills, onChange }: EditableProps) {
  return (
    <div className="ps-editable-skills">
      <SkillCardsView skills={skills} />
      <SkillCardsControls skills={skills} onChange={onChange} />
    </div>
  );
}
