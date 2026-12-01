export const HEADER_TEST_IDS = {
  mobileToggle: 'navigation-mobile-toggle',
  mobilePanel: 'navigation-mobile-panel',
  logoLink: 'navigation-logo-link',
  navigation: 'navigation',
  desktopLinks: 'navigation-desktop-links',
  supportButton: 'navigation-support-button',
  supportModalContent: 'support-modal-content',
  accountLink: 'competitor-account-link',
} as const;

export const Theme = {
  Light: 'light',
  Dark: 'dark',
  Competition: 'competition',
} as const;
export type Theme = (typeof Theme)[keyof typeof Theme];

/**
 * The theme toggle cycles light → dark → competition → light and is labelled
 * with the theme it switches to (`bjjeire-app` `uiContent.navigation.switchTo*`).
 */
export const THEME_SWITCH_LABELS = {
  [Theme.Light]: 'Switch to light mode',
  [Theme.Dark]: 'Switch to dark mode',
  [Theme.Competition]: 'Switch to competition mode',
} as const satisfies Record<Theme, string>;

/** Shop, called Stores until the merch shop's first slice (`#4005`). The one place its name and address are written. */
export const SHOP_NAV_LINK = { name: 'Shop', path: '/shop' } as const;

/** The organiser's Admin entry, shown in the navigation only while the organiser is signed in (`#8002`). */
export const ADMIN_NAV_LINK = { name: 'Admin', path: '/admin' } as const;

/** A navigation link that is shown whatever the flags or the session: the anchor for "the header has rendered". */
export const ALWAYS_NAV_LINK = { name: 'About', path: '/about' } as const;

export const HEADER_NAV_LINKS = [
  { name: 'Events', path: '/events' },
  { name: 'Gyms', path: '/gyms' },
  { name: 'Competitions', path: '/competitions' },
  SHOP_NAV_LINK,
  { name: 'About', path: '/about' },
] as const;

/**
 * The retired name of BJJ Éire competitions (ADR-0015). No header entry may carry it, whatever the flags
 * (merge spec FR-005, `#3015`); the word is fixed here, not read from the app.
 */
export const RETIRED_NAME_ENTRY_PATTERN = /tournament/i;
export const ACCOUNT_ENTRY_PATTERN =
  /sign[ -]?in|sign[ -]?up|log[ -]?in|log[ -]?out|register|registration|account|profile|competitor|my |user menu/i;

/** The navigation buttons a visitor sees on desktop: the theme toggle and Support, nothing else. */
export const HEADER_BUTTON_NAMES = { themeToggle: /^Switch to \w+ mode$/, support: 'Support' } as const;
