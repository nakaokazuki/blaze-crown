import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ClipboardEvent,
  type DragEvent,
  type RefObject,
} from 'react';
import type { PageSubmissionBlock, PageSubmissionDocument } from '../shared/types';
import { uploadPageSubmissionImage } from './api';
import { createBlock, moveBlock } from './blockUtils';
import { DEFAULT_FORMATION_SIDE_LABEL } from '../shared/deckDefaults';
import {
  CharacterDeckControls,
  CharacterDeckView,
  resolveChipFormationSlots,
} from './SubmissionCharacterDeck';
import { SkillCardsControls, SkillCardsView } from './SubmissionSkillCards';
import { EditableSubmissionTable, SubmissionTableControls } from './SubmissionTable';
import type { PreviewViewport } from './PreviewViewportSwitch';
import type { TurnstileHandle } from './TurnstileWidget';
import { requireTurnstileToken } from './turnstileToken';

type Props = {
  document: PageSubmissionDocument;
  onChange: (document: PageSubmissionDocument) => void;
  viewport?: PreviewViewport;
  turnstileRef: RefObject<TurnstileHandle | null>;
  className?: string;
};

function readPlainText(el: HTMLElement): string {
  return el.innerText.replace(/\r\n/g, '\n');
}

type EditableTextProps = {
  tag: 'h1' | 'h2' | 'h3' | 'p';
  className: string;
  value: string;
  placeholder: string;
  multiline?: boolean;
  maxLength?: number;
  onChange: (text: string) => void;
  onFocusBlock?: () => void;
};

function EditableText({
  tag: Tag,
  className,
  value,
  placeholder,
  multiline,
  maxLength,
  onChange,
  onFocusBlock,
}: EditableTextProps) {
  const ref = useRef<HTMLElement>(null);
  const editing = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || editing.current) return;
    const next = value ?? '';
    if (readPlainText(el) !== next) {
      el.innerText = next;
    }
  }, [value]);

  function commit(el: HTMLElement) {
    let text = readPlainText(el);
    if (!multiline) {
      text = text.replace(/\n/g, ' ').trim();
      if (el.innerText !== text) el.innerText = text;
    }
    if (maxLength != null && text.length > maxLength) {
      text = text.slice(0, maxLength);
      el.innerText = text;
    }
    onChange(text);
  }

  return (
    <Tag
      ref={ref as never}
      className={`${className} ps-editable-field`}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      data-placeholder={placeholder}
      onFocus={() => {
        editing.current = true;
        onFocusBlock?.();
      }}
      onBlur={(e) => {
        editing.current = false;
        commit(e.currentTarget);
      }}
      onInput={(e) => {
        commit(e.currentTarget);
      }}
    />
  );
}

export function EditableDocumentPreview({
  document,
  onChange,
  viewport = 'desktop',
  turnstileRef,
  className = '',
}: Props) {
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function updateTitle(title: string) {
    onChange({ ...document, title });
  }

  function updateThumbnail(patch: { thumbnailUrl?: string; thumbnailAlt?: string }) {
    onChange({ ...document, ...patch });
  }

  function updateBlockText(id: string, text: string) {
    onChange({
      ...document,
      blocks: document.blocks.map((b) => (b.id === id ? { ...b, text } : b)),
    });
  }

  function updateBlock(id: string, patch: Partial<PageSubmissionBlock>) {
    onChange({
      ...document,
      blocks: document.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  }

  function removeBlock(id: string) {
    if (document.blocks.length <= 1) return;
    onChange({
      ...document,
      blocks: document.blocks.filter((b) => b.id !== id),
    });
  }

  function addBlock(kind: PageSubmissionBlock['kind']) {
    setUploadError(null);
    try {
      onChange({ ...document, blocks: [...document.blocks, createBlock(kind)] });
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'ブロックを追加できませんでした');
    }
  }

  const applyImageUrl = useCallback(
    (url: string, targetBlockId?: string) => {
      const emptyImage = targetBlockId
        ? document.blocks.find((b) => b.id === targetBlockId && b.kind === 'image' && !b.imageUrl)
        : undefined;

      if (emptyImage) {
        onChange({
          ...document,
          blocks: document.blocks.map((b) =>
            b.id === emptyImage.id ? { ...b, imageUrl: url } : b,
          ),
        });
        return;
      }

      const block: PageSubmissionBlock = { ...createBlock('image'), imageUrl: url };
      const anchorId = targetBlockId ?? focusedBlockId;
      const idx =
        anchorId != null
          ? Math.max(0, document.blocks.findIndex((b) => b.id === anchorId) + 1)
          : document.blocks.length;
      const blocks = [...document.blocks];
      blocks.splice(idx, 0, block);
      onChange({ ...document, blocks });
    },
    [document, focusedBlockId, onChange],
  );

  const uploadImages = useCallback(
    async (files: FileList | File[], targetBlockId?: string) => {
      const file = Array.from(files).find((f) => f.type.startsWith('image/'));
      if (!file) return;
      setUploadError(null);
      setUploadingBlockId(targetBlockId ?? 'new');
      try {
        const turnstile_token = requireTurnstileToken(turnstileRef);
        const { url } = await uploadPageSubmissionImage(file, turnstile_token);
        applyImageUrl(url, targetBlockId);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'アップロードに失敗しました';
        setUploadError(
          msg.includes('expected pattern')
            ? '画像のアップロード API に接続できませんでした。画面下の認証を完了するか、しばらくしてから再度お試しください。'
            : msg,
        );
      } finally {
        setUploadingBlockId(null);
      }
    },
    [applyImageUrl, turnstileRef],
  );

  const uploadThumbnail = useCallback(
    async (files: FileList | File[]) => {
      const file = Array.from(files).find((f) => f.type.startsWith('image/'));
      if (!file) return;
      setUploadError(null);
      setUploadingThumbnail(true);
      try {
        const turnstile_token = requireTurnstileToken(turnstileRef);
        const { url } = await uploadPageSubmissionImage(file, turnstile_token);
        onChange({ ...document, thumbnailUrl: url });
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'アップロードに失敗しました';
        setUploadError(
          msg.includes('expected pattern')
            ? '画像のアップロード API に接続できませんでした。画面下の認証を完了するか、しばらくしてから再度お試しください。'
            : msg,
        );
      } finally {
        setUploadingThumbnail(false);
      }
    },
    [document, onChange, turnstileRef],
  );

  function onArticlePaste(e: ClipboardEvent) {
    const items = e.clipboardData?.files;
    if (!items?.length) return;
    const hasImage = Array.from(items).some((f) => f.type.startsWith('image/'));
    if (!hasImage) return;
    e.preventDefault();
    const emptyFocused =
      focusedBlockId != null
        ? document.blocks.find((b) => b.id === focusedBlockId && b.kind === 'image' && !b.imageUrl)
        : undefined;
    void uploadImages(items, emptyFocused?.id);
  }

  function onArticleDrop(e: DragEvent) {
    if ((e.target as HTMLElement).closest('[data-ps-image-slot]')) return;
    const files = e.dataTransfer?.files;
    if (!files?.length) return;
    const hasImage = Array.from(files).some((f) => f.type.startsWith('image/'));
    if (!hasImage) return;
    e.preventDefault();
    const emptyFocused =
      focusedBlockId != null
        ? document.blocks.find((b) => b.id === focusedBlockId && b.kind === 'image' && !b.imageUrl)
        : undefined;
    void uploadImages(files, emptyFocused?.id);
  }

  const previewDeviceClass =
    viewport === 'mobile'
      ? 'ps-editable-preview-device ps-editable-preview-device--mobile'
      : 'ps-editable-preview-device ps-editable-preview-device--desktop';

  function renderBlockPreview(block: PageSubmissionBlock) {
    return (
      <>
        {block.kind === 'h2' && (
          <EditableText
            tag="h2"
            className="ps-preview-h2"
            value={block.text ?? ''}
            placeholder="見出し（h2）"
            maxLength={200}
            onChange={(text) => updateBlockText(block.id, text)}
            onFocusBlock={() => setFocusedBlockId(block.id)}
          />
        )}
        {block.kind === 'h3' && (
          <EditableText
            tag="h3"
            className="ps-preview-h3"
            value={block.text ?? ''}
            placeholder="見出し（h3）"
            maxLength={200}
            onChange={(text) => updateBlockText(block.id, text)}
            onFocusBlock={() => setFocusedBlockId(block.id)}
          />
        )}
        {block.kind === 'paragraph' && (
          <EditableText
            tag="p"
            className="ps-preview-p"
            value={block.text ?? ''}
            placeholder="本文を入力"
            multiline
            maxLength={5000}
            onChange={(text) => updateBlockText(block.id, text)}
            onFocusBlock={() => setFocusedBlockId(block.id)}
          />
        )}
        {block.kind === 'characterDeck' && block.formation && block.chipSlugs && (
          <div className="ps-preview-deck-block">
            <CharacterDeckView
              formation={block.formation}
              chipSlugs={block.chipSlugs}
              sideLabel={block.formationSideLabel ?? DEFAULT_FORMATION_SIDE_LABEL}
            />
          </div>
        )}
        {block.kind === 'skillCards' && block.skills && (
          <div className="ps-preview-skills-block">
            <SkillCardsView skills={block.skills} />
          </div>
        )}
        {block.kind === 'table' && (
          <div className="ps-preview-table-block">
            <EditableSubmissionTable
              block={block}
              onChange={(patch) => updateBlock(block.id, patch)}
              onFocusBlock={() => setFocusedBlockId(block.id)}
            />
          </div>
        )}
        {block.kind === 'image' && !block.imageUrl && (
          <EditableImagePlaceholder
            blockId={block.id}
            uploading={uploadingBlockId === block.id}
            onFocusBlock={() => setFocusedBlockId(block.id)}
            onFiles={(files) => void uploadImages(files, block.id)}
          />
        )}
        {block.kind === 'image' && block.imageUrl && (
          <figure className="ps-preview-figure">
            <img
              src={block.imageUrl}
              alt={block.imageAlt ?? ''}
              className="ps-preview-img"
              loading="lazy"
              decoding="async"
            />
            <EditableText
              tag="p"
              className="ps-preview-caption"
              value={block.imageAlt ?? ''}
              placeholder="画像の説明（任意）"
              maxLength={200}
              onChange={(text) => updateBlock(block.id, { imageAlt: text })}
              onFocusBlock={() => setFocusedBlockId(block.id)}
            />
          </figure>
        )}
      </>
    );
  }

  function renderBlockTools(block: PageSubmissionBlock, index: number) {
    return (
      <>
        <EditableBlockTools
          index={index}
          total={document.blocks.length}
          onMoveUp={() =>
            onChange({ ...document, blocks: moveBlock(document.blocks, block.id, -1) })
          }
          onMoveDown={() =>
            onChange({ ...document, blocks: moveBlock(document.blocks, block.id, 1) })
          }
          onRemove={() => removeBlock(block.id)}
        />
        {block.kind === 'characterDeck' && block.formation && block.chipSlugs && (
          <CharacterDeckControls
            chipSlugs={block.chipSlugs}
            chipFormationSlots={resolveChipFormationSlots(
              block.formation,
              block.chipSlugs,
              block.chipFormationSlots,
            )}
            onChange={(patch) => updateBlock(block.id, patch)}
          />
        )}
        {block.kind === 'skillCards' && block.skills && (
          <SkillCardsControls
            skills={block.skills}
            onChange={(skills) => updateBlock(block.id, { skills })}
          />
        )}
        {block.kind === 'table' && (
          <SubmissionTableControls block={block} onChange={(patch) => updateBlock(block.id, patch)} />
        )}
      </>
    );
  }

  const alignRowCount = document.blocks.length + 1;
  const lastBlockIndex = document.blocks.length - 1;
  const alignGridStyle = {
    '--ps-align-rows': alignRowCount,
  } as CSSProperties;
  const panelClass = `ps-preview-panel ps-preview-panel--editable ${className}`.trim();

  return (
    <div className={`ps-preview-frame ps-preview-frame--${viewport}`}>
      <div
        className="ps-editable-split ps-editable-split--aligned ps-editable-pair-grid"
        style={alignGridStyle}
      >
        <article
          className={`ps-editable-preview-stack ${previewDeviceClass} ${panelClass}`}
          style={{ gridColumn: 1, gridRow: `1 / span ${alignRowCount}` }}
          onPaste={onArticlePaste}
          onDrop={onArticleDrop}
          onDragOver={(e) => {
            if ((e.target as HTMLElement).closest('[data-ps-image-slot]')) return;
            e.preventDefault();
          }}
        >
          <div className="ps-preview-panel-cell ps-preview-panel-cell--title">
            <EditableText
              tag="h1"
              className="ps-preview-title"
              value={document.title}
              placeholder="記事タイトルを入力（必須）"
              maxLength={120}
              onChange={updateTitle}
            />
            <div className="ps-preview-thumbnail">
              {document.thumbnailUrl ? (
                <EditableThumbnailPreview
                  url={document.thumbnailUrl}
                  alt={document.thumbnailAlt ?? ''}
                  uploading={uploadingThumbnail}
                  onAltChange={(text) => updateThumbnail({ thumbnailAlt: text })}
                  onFiles={(files) => void uploadThumbnail(files)}
                  onClear={() => updateThumbnail({ thumbnailUrl: undefined, thumbnailAlt: '' })}
                />
              ) : (
                <EditableImagePlaceholder
                  blockId="__thumbnail__"
                  uploading={uploadingThumbnail}
                  label="サムネイル画像を追加してください"
                  hint="他ページと同じく横長16:9（推奨 640×360）。JPEG / PNG / WebP・5MBまで"
                  onFocusBlock={() => setFocusedBlockId(null)}
                  onFiles={(files) => void uploadThumbnail(files)}
                />
              )}
            </div>
          </div>

          {document.blocks.map((block, index) => (
            <div
              key={block.id}
              className={`ps-preview-panel-cell${
                index === lastBlockIndex ? ' ps-preview-panel-cell--last' : ''
              }`}
            >
              <div className="ps-editable-block-preview">{renderBlockPreview(block)}</div>
            </div>
          ))}
        </article>

        <div
          className="ps-editable-pair-tools-gap"
          style={{ gridColumn: 2, gridRow: 1 }}
          aria-hidden
        />

        {document.blocks.map((block, index) => (
          <aside
            key={`tools-${block.id}`}
            style={{ gridColumn: 2, gridRow: index + 2 }}
            className={`ps-editable-block-tools ps-editable-block-tools--aligned${
              focusedBlockId === block.id ? ' ps-editable-block-tools--focused' : ''
            }`}
            aria-label="ブロックの編集操作"
          >
            {renderBlockTools(block, index)}
          </aside>
        ))}
      </div>

      <div className="ps-editable-add">
        <button type="button" className="ps-btn" onClick={() => addBlock('h2')}>
          ＋ 見出し h2
        </button>
        <button type="button" className="ps-btn" onClick={() => addBlock('h3')}>
          ＋ 見出し h3
        </button>
        <button type="button" className="ps-btn" onClick={() => addBlock('paragraph')}>
          ＋ 本文
        </button>
        <button type="button" className="ps-btn" onClick={() => addBlock('image')}>
          ＋ 画像
        </button>
        <button type="button" className="ps-btn" onClick={() => addBlock('table')}>
          ＋ 表
        </button>
        <button type="button" className="ps-btn" onClick={() => addBlock('characterDeck')}>
          ＋ キャラ編成
        </button>
        <button type="button" className="ps-btn" onClick={() => addBlock('skillCards')}>
          ＋ スキルカード
        </button>
      </div>

      {uploadError && <p className="ps-error m-0 mt-3 px-1 text-xs">{uploadError}</p>}
    </div>
  );
}

type ShellProps = {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
};

type ImagePlaceholderProps = {
  blockId: string;
  uploading: boolean;
  onFocusBlock: () => void;
  onFiles: (files: FileList | File[]) => void;
  label?: string;
  hint?: string;
};

function EditableImagePlaceholder({
  blockId,
  uploading,
  onFocusBlock,
  onFiles,
  label = '画像を追加してください',
  hint = 'タップして選択・ドラッグ＆ドロップ（JPEG / PNG / WebP・5MBまで）',
}: ImagePlaceholderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function pickFile() {
    onFocusBlock();
    inputRef.current?.click();
  }

  return (
    <div
      className={`ps-image-placeholder${dragOver ? ' ps-image-placeholder--drag' : ''}`}
      data-ps-image-slot
      data-block-id={blockId}
      role="button"
      tabIndex={0}
      onClick={pickFile}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pickFile();
        }
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setDragOver(false);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);
        onFocusBlock();
        if (e.dataTransfer?.files?.length) onFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        className="ps-image-placeholder-input"
        accept="image/jpeg,image/png,image/webp"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const list = e.target.files;
          if (list?.length) onFiles(list);
          e.target.value = '';
        }}
      />
      <p className="ps-image-placeholder-text">{uploading ? '画像をアップロード中…' : label}</p>
      <p className="ps-image-placeholder-sub">{hint}</p>
    </div>
  );
}

type ThumbnailPreviewProps = {
  url: string;
  alt: string;
  uploading: boolean;
  onAltChange: (text: string) => void;
  onFiles: (files: FileList | File[]) => void;
  onClear: () => void;
};

function EditableThumbnailPreview({
  url,
  alt,
  uploading,
  onAltChange,
  onFiles,
  onClear,
}: ThumbnailPreviewProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <figure className="ps-preview-thumbnail-figure">
      <img src={url} alt={alt} className="ps-preview-thumbnail-img" loading="lazy" decoding="async" />
      <div className="ps-preview-thumbnail-actions">
        <input
          ref={inputRef}
          type="file"
          className="ps-image-placeholder-input"
          accept="image/jpeg,image/png,image/webp"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const list = e.target.files;
            if (list?.length) onFiles(list);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          className="ps-btn"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? '変更中…' : '変更'}
        </button>
        <button type="button" className="ps-btn ps-btn--ghost" disabled={uploading} onClick={onClear}>
          削除
        </button>
      </div>
      <EditableText
        tag="p"
        className="ps-preview-caption"
        value={alt}
        placeholder="サムネイルの説明（任意）"
        maxLength={200}
        onChange={onAltChange}
      />
    </figure>
  );
}

function EditableBlockTools({ index, total, onMoveUp, onMoveDown, onRemove }: ShellProps) {
  return (
    <div className="ps-editable-block-actions" aria-label="ブロック操作">
      <button type="button" className="ps-btn ps-btn--ghost" disabled={index === 0} onClick={onMoveUp}>
        ↑
      </button>
      <button
        type="button"
        className="ps-btn ps-btn--ghost"
        disabled={index === total - 1}
        onClick={onMoveDown}
      >
        ↓
      </button>
      <button type="button" className="ps-btn ps-btn--ghost" onClick={onRemove}>
        削除
      </button>
    </div>
  );
}