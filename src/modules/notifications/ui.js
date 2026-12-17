// Notifications: shell-level UI state that must survive a screen remount but not a reload (docs/notifications/spec.md §7):
// which communication panel is open (Email, Chat or Notifications: one at a time, D-92), and which Critical banners were dismissed this session (a dismissed banner
// never replays on navigation; the item itself stays). Not part of the demo session (nothing a person "did" to data).
import Vue from 'vue';

export const ui = Vue.observable({
  panel: null, // 'email' | 'chat' | 'notifications'
  dismissedBanners: [], // item keys
});

export const openPanel = (id) => {
  ui.panel = id;
};
export const closePanel = () => {
  ui.panel = null;
};
export function dismissBanner(key) {
  if (!ui.dismissedBanners.includes(key)) ui.dismissedBanners.push(key);
}
