<template>
  <div>
    <!-- The belief this run is about, with where it stands right now. -->
    <wizard-context
      v-if="entry"
      :quote="entry.belief"
      :credibility="beliefTruth"
      :credibility-baseline="beliefBaseline"
    ></wizard-context>

    <p class="wizard-question">In welcher Situation?</p>
    <p class="wizard-body">
      Der Moment, in dem die Überzeugung dich gewöhnlich erwischt. Konkret genug, dass du
      ihn wiedererkennst, wenn er das nächste Mal kommt: wo, mit wem, wann.
    </p>

    <input-card
      v-model="text"
      label="Die Situation"
      :rows="3"
      @focussed="$emit('focussed')"
      @blurred="$emit('blurred')"
    ></input-card>

    <!-- Under the field, where they are a reference rather than a question:
         the moments this belief has already turned up in. -->
    <template v-if="situations.length">
      <p class="wizard-question">Vergangene Situationen</p>
      <situation-rows :situations="situations"></situation-rows>
    </template>
  </div>
</template>

<script>
// Where it happens, asked before what you do there: an action without the
// moment it belongs to is a resolution, not an experiment.
import SituationRows from '@/components/SituationRows.vue';
import WizardContext from '@/components/WizardContext.vue';
import InputCard from '@/components/InputCard.vue';
import { beliefStanding, beliefCredibility } from '@/utils/credibility';

export default {
  name: 'belief-act-context',
  components: { SituationRows, WizardContext, InputCard },
  props: {
    entry: { type: Object, default: null },
    situations: { type: Array, default: function() { return []; } },
    patterns: { type: Array, default: function() { return []; } },
    journal: { type: Array, default: function() { return []; } },
    initialValue: { type: String, default: '' },
  },
  data() {
    return { text: this.initialValue };
  },
  computed: {
    beliefTruth() {
      return beliefStanding(this.patterns, this.entry, this.journal);
    },
    beliefBaseline() {
      return beliefCredibility(this.patterns, this.entry, this.journal);
    },
  },
  watch: {
    text(val) { this.$emit('changed', val); },
  },
};
</script>
