export const HAND_SCREEN_MAP: Record<string, number> = {
  reception: 0,
  agenda: 1,
  chantier: 2,
  facturation: 3,
};

let scrollToScreenIndex: ((index: number) => void) | null = null;

export function registerHandScroll(fn: (index: number) => void) {
  scrollToScreenIndex = fn;
  return () => {
    if (scrollToScreenIndex === fn) scrollToScreenIndex = null;
  };
}

export function goToHandScreen(key: string) {
  const index = HAND_SCREEN_MAP[key];
  if (index === undefined || !scrollToScreenIndex) return false;
  scrollToScreenIndex(index);
  return true;
}