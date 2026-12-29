<template>
  <div>
    <wizard-context v-if="context" label="Situation" :quote="context"></wizard-context>

    <p class="wizard-question">Was tust du da sonst?</p>
    <p class="wizard-body">
      Die Handlung, die von selbst kommt — die, die Sinn ergibt, solange dieser Satz
      wahr ist:
    </p>
    <p v-if="beliefText" class="quote-belief old-action-quote">„{{ beliefText }}“</p>

    <input-card
      v-model="text"
      label="Deine gewohnte Handlung"
      :rows="3"
      @focussed="$emit('focussed')"
      @blurred="$emit('blurred')"
    ></input-card>
  </div>
</template>

<script>
// What the belief already has you doing. Naming it first is what gives the
// next step something to be instead of — otherwise the new action is only a
// good intention with nothing to replace.
import WizardContext from '@/components/WizardContext.vue';
import InputCard from '@/components/InputCard.vue';

export default {
  name: 'belief-act-old-action',
  components: { WizardContext, InputCard },
  props: {
    entry: { type: Object, default: null },
    context: { type: String, default: '' },
    initialValue: { type: String, default: '' },
  },
  data() {
    return { text: this.initialValue };
  },
  computed: {
    beliefText() { return (this.entry && this.entry.belief) || ''; },
  },
  watch: {
    text(val) { this.$emit('changed', val); },
  },
};
</script>

<style scoped lang="scss">
/* Sits with the question it belongs to rather than in a card of its own: it
   is part of the sentence above it. */
.old-action-quote {
  margin: 0 16px 14px;
  font-size: 1rem;
  line-height: 1.4;
}
</style>
