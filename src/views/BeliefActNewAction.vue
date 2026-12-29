<template>
  <div>
    <!-- The two steps before this one: where it happens, and what happens
         there so far. The question below asks for the other thing to do. -->
    <wizard-context
      v-if="context || oldAction"
      label="Situation"
      :quote="context"
      :reaction="oldAction"
    ></wizard-context>

    <p class="wizard-question">Was probierst du stattdessen?</p>
    <p class="wizard-body">
      Die Handlung, die Sinn ergibt, sobald dieser Satz wahr ist:
    </p>
    <p v-if="affirmationText" class="quote-affirmation new-action-quote">„{{ affirmationText }}“</p>
    <action-prompt :belief="entry"></action-prompt>

    <input-card
      v-model="text"
      label="Deine neue Handlung"
      :rows="3"
      @focussed="$emit('focussed')"
      @blurred="$emit('blurred')"
    ></input-card>

    <!-- Right under the field: writing is still the way in, and a suggestion is
         a starting point for the field, not a replacement for thinking. -->
    <div class="suggest-block">
      <template v-if="showApiKeyInput">
        <p class="wizard-note">Anthropic API Key eingeben, um Vorschläge zu generieren:</p>
        <v-text-field
          v-model="apiKeyInput"
          label="API Key"
          type="password"
          single-line
          hide-details
          class="mb-2"
        ></v-text-field>
        <v-btn small flat color="primary" :disabled="!apiKeyInput" @click="saveKey">
          Speichern &amp; generieren
        </v-btn>
        <v-btn small flat color="grey" @click="showApiKeyInput = false">Abbrechen</v-btn>
      </template>
      <template v-else>
        <div class="action-row">
          <v-progress-circular
            v-if="isLoading"
            indeterminate
            color="#afa9ec"
            size="20"
            width="2"
          ></v-progress-circular>
          <button v-else class="card-btn" @click="generateSuggestions">Vorschläge bekommen</button>
          <v-btn v-if="apiKey" small flat icon @click="showApiKeyInput = true" title="API Key ändern">
            <v-icon small color="grey lighten-1">settings</v-icon>
          </v-btn>
        </div>
      </template>

      <p v-if="errorMsg" class="wizard-note error-text">{{ errorMsg }}</p>
    </div>

    <template v-if="suggestions.length">
      <p class="wizard-note">Tippe auf einen Vorschlag, um ihn zu übernehmen:</p>
      <div
        v-for="(s, i) in suggestions"
        :key="i"
        class="card suggestion-card"
        @click="use(s)"
      >{{ s }}</div>
    </template>
  </div>
</template>

<script>
import ActionPrompt from '@/components/ActionPrompt.vue';
import WizardContext from '@/components/WizardContext.vue';
import InputCard from '@/components/InputCard.vue';
import { askClaude, loadApiKey, saveApiKey, parseLines } from '@/utils/ai';
import { buildActionPrompt, SUGGESTION_COUNT } from '@/utils/actionSuggestions';

export default {
  name: 'belief-act-new-action',
  components: { ActionPrompt, WizardContext, InputCard },
  props: {
    // The whole belief, because the prompt names its need, its new feelings and
    // its affirmation.
    entry: { type: Object, default: null },
    situations: { type: Array, default: function() { return []; } },
    // Every situation in the app, so the credibility recorded for this belief
    // can be read off them.
    patterns: { type: Array, default: function() { return []; } },
    journal: { type: Array, default: function() { return []; } },
    // Every belief, so actions already planned elsewhere are not suggested again.
    allBeliefs: { type: Array, default: function() { return []; } },
    initialValue: { type: String, default: '' },
    // The two answers this step builds on — shown above, and handed to the
    // suggestions so they fit the moment rather than the belief in general.
    context: { type: String, default: '' },
    oldAction: { type: String, default: '' },
  },
  data() {
    return {
      text: this.initialValue,
      suggestions: [],
      isLoading: false,
      errorMsg: '',
      showApiKeyInput: false,
      apiKeyInput: '',
      apiKey: loadApiKey(),
    };
  },
  computed: {
    affirmationText() {
      const list = (this.entry && this.entry.affirmations) || [];
      return list.map(a => a && a.text).filter(Boolean).join(' · ');
    },
  },
  watch: {
    text(val) { this.$emit('changed', val); },
  },
  methods: {
    // A suggestion lands in the field, where it can still be reworded — the
    // same way the affirmation step treats its suggestions.
    use(suggestion) {
      this.text = suggestion;
    },
    saveKey() {
      this.apiKey = this.apiKeyInput;
      saveApiKey(this.apiKey);
      this.apiKeyInput = '';
      this.showApiKeyInput = false;
      this.generateSuggestions();
    },
    async generateSuggestions() {
      if (!this.apiKey) {
        this.showApiKeyInput = true;
        return;
      }
      this.isLoading = true;
      this.errorMsg = '';
      this.suggestions = [];
      try {
        const prompt = buildActionPrompt(
          this.entry, this.situations, this.patterns, this.allBeliefs, this.journal,
          { context: this.context, oldAction: this.oldAction },
        );
        const reply = await askClaude(this.apiKey, prompt, { maxTokens: 600 });
        this.suggestions = parseLines(reply, SUGGESTION_COUNT);
        if (!this.suggestions.length) this.errorMsg = 'Keine Vorschläge erhalten.';
      } catch (e) {
        this.errorMsg = e.message || 'Vorschläge konnten nicht geladen werden.';
      } finally {
        this.isLoading = false;
      }
    },
  },
};
</script>

<style scoped lang="scss">
/* The sentence the new action is supposed to follow from, set where the
   question can still be read above it. */
.new-action-quote {
  margin: 0 16px 14px;
  font-size: 1rem;
  line-height: 1.4;
}
.suggest-block { margin: 0 16px; }
.action-row { display: flex; align-items: center; gap: 8px; }
.error-text { color: var(--danger) !important; }

/* Full-width cards rather than chips: a suggestion is a whole sentence, and a
   chip would either wrap badly or push the line off the screen. */
.suggestion-card {
  font-size: 0.95rem;
  line-height: 1.45;
  color: var(--text-primary);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  &:active { opacity: 0.6; }
}
</style>
