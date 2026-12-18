<template>
  <!-- New channel (docs/chat/spec.md §1, Q-C7): a short single-step task, so a compact ModalV2 (D-34): its name, what it
       is for, who is in it, and whether only they can open it. People are chosen here, not in a second task after the
       channel exists (docs/chat/current-state.md §16). A person outside the company is named before the channel is made. -->
  <ModalV2 :is-visible="open" title="New channel" primary-label="Create channel" secondary-label="Cancel" :primary-disabled="!name.trim()" size="md" @onPrimaryClick="create" @closeModal="$emit('close')">
    <template #modal-body>
    <div class="flex flex-col gap-space-16 font-label">
      <InputV2 v-model="name" label="Name" placeholder="Level 3 framing" :input-attrs="{ maxlength: 60 }" />
      <InputV2 v-model="description" label="What it is for (optional)" placeholder="Framing and board on Level 3" />
      <div class="flex flex-col gap-space-4">
        <RecipientField v-model="people" label="People" :contacts="contacts" :internal-domains="internalDomains" :organization-name="organizationName" :allow-unknown="false" unknown-message="{email} isn't on this project. Only people on the project can be added." placeholder="Name" />
        <p v-if="outside.length" class="m-0 text-fontsize-12 leading-lineheight-16 text-text-subtle">{{ outsideNote }}</p>
      </div>
      <Checkbox v-model="isPrivate" label="Private: only the people above can find and open it" size="small" />
    </div>
    </template>
  </ModalV2>
</template>

<script>
import Checkbox from '@/components/Checkbox/Checkbox.vue';
import InputV2 from '@/componentsV2/InputV2/InputV2.vue';
import ModalV2 from '@/componentsV2/ModalV2/ModalV2.vue';
import RecipientField from '~/candidates/RecipientField/RecipientField.vue';
import { PROJECT, getPeople, getPerson } from '~/modules/correspondence/data';
import { chatPeople } from '../data';
import { asRecipient } from '../view';

export default {
  name: 'NewChannelModal',
  components: { Checkbox, InputV2, ModalV2, RecipientField },
  props: {
    open: { type: Boolean, default: false },
    role: { type: Object, required: true },
  },
  // create({ title, description, memberIds, isPrivate }) · close
  data() {
    return { name: '', description: '', people: [], isPrivate: false };
  },
  computed: {
    contacts() {
      return chatPeople(this.role).map(asRecipient);
    },
    internalDomains() {
      return [...new Set(getPeople().filter((p) => !p.guest).map((p) => p.email.split('@')[1].toLowerCase()))];
    },
    organizationName() {
      return PROJECT.gc;
    },
    outside() {
      return this.people.map((r) => getPerson(r.id)).filter((p) => p && p.guest);
    },
    outsideNote() {
      const names = this.outside.map((p) => `${p.name} (${p.company})`).join(', ');
      return `${names} ${this.outside.length === 1 ? 'is' : 'are'} outside ${PROJECT.gc} and will see only this channel.`;
    },
  },
  watch: {
    open(open) {
      if (open) Object.assign(this, { name: '', description: '', people: [], isPrivate: false });
    },
  },
  methods: {
    create() {
      if (!this.name.trim()) return;
      this.$emit('create', { title: this.name, description: this.description, memberIds: this.people.map((r) => r.id).filter(Boolean), isPrivate: this.isPrivate });
    },
  },
};
</script>
