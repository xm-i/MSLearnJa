<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import type { QuizQuestion } from '#shared/content'

const props = defineProps<{ questions: QuizQuestion[] }>()

const uid = useId()
/** 問題ごとの、選んだ選択肢の番号 */
const answers = ref<number[][]>(props.questions.map(() => []))
const checked = ref(false)

const correctCounts = computed(() =>
  props.questions.map((question) => question.choices.filter((choice) => choice.correct).length),
)
const allAnswered = computed(() => answers.value.every((answer) => answer.length > 0))
const score = computed(() => props.questions.filter((_question, index) => isRight(index)).length)

function isRight(question: number): boolean {
  const answer = answers.value[question] ?? []
  const choices = props.questions[question]?.choices ?? []
  return choices.every((choice, index) => choice.correct === answer.includes(index))
}

function toggle(question: number, choice: number) {
  const answer = answers.value[question] ?? []
  if (correctCounts.value[question] === 1) answers.value[question] = [choice]
  else if (answer.includes(choice)) {
    answers.value[question] = answer.filter((index) => index !== choice)
  } else answers.value[question] = [...answer, choice]
}

function reset() {
  answers.value = props.questions.map(() => [])
  checked.value = false
}
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- 自分のコンテンツをビルド時に変換したもの -->
  <form class="quiz" @submit.prevent="checked = true">
    <fieldset v-for="(question, q) in questions" :key="q" :disabled="checked">
      <legend>
        <span class="number">問{{ q + 1 }}</span>
        <span v-html="question.html"></span>
        <span v-if="(correctCounts[q] ?? 0) > 1" class="hint">
          （{{ correctCounts[q] }}つ選んでください）
        </span>
      </legend>

      <div v-for="(choice, c) in question.choices" :key="c" class="choice">
        <label>
          <input
            :type="correctCounts[q] === 1 ? 'radio' : 'checkbox'"
            :name="`${uid}-${q}`"
            :checked="answers[q]?.includes(c)"
            @change="toggle(q, c)"
          />
          <span v-html="choice.html"></span>
        </label>
        <div
          v-if="checked && (choice.correct || answers[q]?.includes(c))"
          :class="['result', choice.correct ? 'right' : 'wrong']"
        >
          <strong>{{ choice.correct ? '正解' : '不正解' }}</strong>
          <span v-html="choice.explanationHtml"></span>
        </div>
      </div>
    </fieldset>

    <div class="actions">
      <button v-if="!checked" type="submit" :disabled="!allAnswered">答え合わせをする</button>
      <button v-else type="button" @click="reset">もう一度解く</button>
      <p role="status">
        <template v-if="checked">{{ questions.length }}問中{{ score }}問正解です。</template>
        <template v-else-if="!allAnswered">すべての問題に答えると押せます。</template>
      </p>
    </div>
  </form>
</template>

<style scoped>
.quiz {
  margin-top: 2rem;
}

fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

fieldset + fieldset {
  margin-top: 2.5rem;
}

legend {
  padding: 0;
  margin-bottom: 0.75rem;
  font-weight: 700;
}

.number {
  margin-inline-end: 0.75em;
  color: var(--link);
}

.hint {
  font-weight: 400;
}

label {
  display: flex;
  gap: 0.75rem;
  align-items: baseline;
  padding: 0.6rem 0.75rem;
  border-radius: var(--radius);
  cursor: pointer;
}

label:hover {
  background: var(--hover);
}

fieldset:disabled label {
  background: none;
  cursor: default;
}

input {
  flex: none;
  width: 1.1rem;
  height: 1.1rem;
  accent-color: var(--link);
  translate: 0 0.15rem;
}

.result {
  margin: 0 0 0.5rem 2.6rem;
  padding: 0.6rem 0.9rem;
  border-radius: var(--radius);
  font-size: 0.9375rem;
}

.result strong {
  margin-inline-end: 0.75em;
}

.right {
  background: var(--tip-bg);
}

.right strong {
  color: var(--tip-text);
}

.wrong {
  background: var(--warning-bg);
}

.wrong strong {
  color: var(--warning-text);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
  margin-top: 2rem;
}

button {
  min-height: 44px;
  padding-inline: 1.5rem;
  border: 0;
  border-radius: var(--radius);
  background: var(--band);
  color: var(--on-band);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

button:disabled {
  background: var(--hover);
  color: var(--text-muted);
  cursor: not-allowed;
}
</style>
