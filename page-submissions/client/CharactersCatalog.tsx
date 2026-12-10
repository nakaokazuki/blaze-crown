import { createContext, useContext, type ReactNode } from 'react';
import type { PageSubmissionCharacterLite } from '../shared/types';

const CharactersContext = createContext<PageSubmissionCharacterLite[]>([]);

export function CharactersCatalogProvider({
  characters,
  children,
}: {
  characters: PageSubmissionCharacterLite[];
  children: ReactNode;
}) {
  return <CharactersContext.Provider value={characters}>{children}</CharactersContext.Provider>;
}

export function useCharactersCatalog(): PageSubmissionCharacterLite[] {
  return useContext(CharactersContext);
}

export function characterDisplayName(
  slug: string | null | undefined,
  catalog: PageSubmissionCharacterLite[],
): string {
  if (!slug) return '';
  return catalog.find((c) => c.slug === slug)?.name ?? slug;
}