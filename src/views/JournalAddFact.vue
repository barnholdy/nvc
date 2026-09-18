<template>
  <div>
    <p class="wizard-question">Was ist passiert?</p>
    <p class="wizard-body">{{ body }}</p>

    <input-card
      v-model="text"
      label="Was ist passiert"
      :rows="4"
      @focussed="$emit('focussed')"
      @blurred="$emit('blurred')"
    ></input-card>

    <!-- When it happened. Today unless the entry is being caught up on later,
         so the usual case needs no answer at all. -->
    <div class="input-card">
      <p class="input-card-label">
        <v-icon small>event</v-icon>
        Wann war das?
      </p>
      <input
        class="input-card-field date-field"
        type="date"
        :value="date"
        :max="today"
        @input="onDate"
      >
    </div>
  </div>
</template>

<script>
// The entry starts from what happened, not from a belief: which beliefs it
// speaks against is answered later, once there is something to hold them
// against.
import InputCard from '@/components/InputCard.vue';
import { toDateInput } from '@/utils/entryDate';

export default {
  name: 'journal-add-fact',
  components: { InputCard },
  props: {
    isTrigger: { type: Boolean, default: false },
    initialValue: { type: String, default: '' },
    // Empty means today — the wizard hands down the day it opened on.
    initialDate: { type: String, default: '' },
  },
  data() {
    return {
      text: this.initialValue,
      date: this.initialDate || toDateInput(Date.now()),
    };
  },
  computed: {
    // Nothing that has not happened yet: an entry records a moment, so the
    // field cannot reach past today.
    today() { return toDateInput(Date.now()); },
    // Same question either way, but a Trigger is looking for the moment it
    // struck, while a Reflexion is looking for the counter-example.
    body() {
      return this.isTrigger
        ? 'Der Moment, in dem es dich erwischt hat — nur die Fakten, ohne Deutung.'
        : 'Nur die Fakten — was du gesehen, gehört oder erlebt hast, ohne Deutung.';
    },
  },
  watch: {
    text(val) { this.$emit('changed', val); },
    date(val) { this.$emit('dateChanged', val); },
  },
  methods: {
    // An emptied field falls back to today rather than to nothing: every
    // entry has a day, and the one being written is almost always this one.
    onDate(e) {
      this.date = e.target.value || toDateInput(Date.now());
    },
  },
};
</script>
