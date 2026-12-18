<template>
  <!-- What stands for a conversation in a list row or a header (view.js avatarOf): the person's Avatar for a direct
       message (two, overlapped, for a group), a mark for a channel (a lock when private) or a record. A composition of
       library parts, not a candidate. The mark is the same 32px circle as the Avatar, so rows line up. -->
  <span class="ca-root relative flex shrink-0 items-center justify-center" aria-hidden="true">
    <template v-if="avatar.type === 'people'">
      <Avatar v-if="avatar.people.length < 2" v-bind="personProps(avatar.people[0])" size="sm" shape="circle" />
      <template v-else>
        <Avatar v-bind="personProps(avatar.people[0])" size="xs" shape="circle" class="ca-a absolute" />
        <Avatar v-bind="personProps(avatar.people[1])" size="xs" shape="circle" class="ca-b absolute" />
      </template>
    </template>
    <span v-else class="flex h-full w-full items-center justify-center rounded-radius-round bg-surface-subtle text-icon-inactive">
      <component :is="icon" :size="16" :stroke-width="1.75" />
    </span>
  </span>
</template>

<script>
import Avatar from '@/components/Avatar/Avatar.vue';
import { FileText, Hash, Lock } from '@development/linarc-icons';

export default {
  name: 'ConversationAvatar',
  components: { Avatar },
  props: {
    /** { type: 'people', people: [sender views] } | { type: 'channel' | 'private' | 'record' } */
    avatar: { type: Object, required: true },
  },
  computed: {
    icon() {
      return { private: Lock, record: FileText }[this.avatar.type] || Hash;
    },
  },
  methods: {
    personProps(p) {
      return p ? { img: p.avatarUrl || undefined, fullNameInitials: p.initials, color: 'auto', colorSeed: p.name } : {};
    },
  },
};
</script>

<style scoped>
.ca-root {
  width: var(--space-32);
  height: var(--space-32);
}
.ca-a {
  top: 0;
  left: 0;
}
.ca-b {
  right: 0;
  bottom: 0;
}
</style>
