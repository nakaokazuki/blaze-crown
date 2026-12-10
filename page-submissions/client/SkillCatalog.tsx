import { createContext, useContext, type ReactNode } from 'react';
import type { PageSubmissionSkillCatalogItem } from '../shared/types';

const SkillCatalogContext = createContext<PageSubmissionSkillCatalogItem[]>([]);

export function SkillCatalogProvider({
  skills,
  children,
}: {
  skills: PageSubmissionSkillCatalogItem[];
  children: ReactNode;
}) {
  return <SkillCatalogContext.Provider value={skills}>{children}</SkillCatalogContext.Provider>;
}

export function useSkillCatalog(): PageSubmissionSkillCatalogItem[] {
  return useContext(SkillCatalogContext);
}
