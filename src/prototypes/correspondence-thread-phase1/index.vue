<script>
// Variant of correspondence-thread (D-84): the Phase 1 bounce fix. The notice's action is *Resend* and the modal
// resends to a corrected address without editing the contact. Same screen, state and components; open #THR-1031.
// D-88: its composer's drive tool is *Choose from Linarc Drive* (Linarc Drive only, no drive checkboxes).
import Thread from '../correspondence-thread/index.vue';

export default {
  name: 'CorrespondenceThreadPhase1',
  extends: Thread,
  prototype: { ...Thread.prototype, title: 'Communication › Email thread (Phase 1: resend, Linarc Drive)' },
  data() {
    return { resendOnly: true };
  },
};
</script>
