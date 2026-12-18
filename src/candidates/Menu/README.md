# Menu (candidate)

The rows of a context or overflow menu: a label, an optional leading icon, Default / Hover / Disabled, with arrow-key movement. The host places it in a Popover `variant="card"`.

The Figma Menu and Menu Item are drawn on `_ ☉ Candidates` (see [docs/components/RecipientField.md](../../../docs/components/RecipientField.md) § Chip menu). Extracted to its own file 2026-12-18 when Chat became the third screen with a menu; RecipientField's chip menu and the Notifications card's More menu still carry their own rows and should move to this one.

```js
import Menu from '~/candidates/Menu/Menu.vue';
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | Array | `[]` | `{ id, label, icon, disabled, hint }` |
| `label` | String | `'Actions'` | Accessible name |
| `autofocus` | Boolean | `true` | The first row takes focus when mounted |

Events: `select(id)`.
