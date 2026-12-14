<script>
// Variant of correspondence-list (D-90): Phase 1's Email list. The table has no Letter column and the Filter panel no
// Notices quick filter or Letter type field (letters, D-78, are Phase 2). Same screen, state and components.
import List from '../correspondence-list/index.vue';
import { emailQuickFiltersPhase1 } from '~/modules/correspondence/emailColumns';

export default {
  name: 'CorrespondenceListPhase1',
  extends: List,
  prototype: { ...List.prototype, title: 'Communication › Email (Phase 1: no letters)' },
  data() {
    return { phase1: true, quickFilters: emailQuickFiltersPhase1 };
  },
};
</script>
