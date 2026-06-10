<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { Link, useForm, usePage } from '@inertiajs/vue3'
import { computed } from 'vue'

interface DocRow { id: number; document_type: string | null; original_name: string; size: number }
interface Criterion { name: string; weight: number }
interface EvalRow { evaluator: string | null; score: string | number | null; notes: string | null; status: string }

const props = defineProps<{
    application: {
        id: number; public_id: string; status: string; title: string
        description: string | null; problem_statement: string | null; proposed_solution: string | null
        category: string | null; qualification_stack: string | null
        submitted_at: string | null; decided_at: string | null; review_note: string | null
        applicant: { name: string | null; email: string | null }
        call: { title: string; program: { title: string; type: string } }
        documents: DocRow[]
    }
    criteria: Criterion[]
    myEvaluation: { score: string | number | null; criteria_scores: Record<string, number>; notes: string | null; status: string } | null
    evaluations: EvalRow[]
    isEditable: boolean
    statusLabels: Record<string, string>
    can: { evaluate: boolean; requestSupplement: boolean; decide: boolean }
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const statusColors: Record<string, string> = {
    submitted: 'bg-blue-100 text-blue-700', under_review: 'bg-indigo-100 text-indigo-700',
    supplement_requested: 'bg-amber-100 text-amber-700', approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-600', draft: 'bg-gray-100 text-gray-600', withdrawn: 'bg-gray-100 text-gray-400',
}
function formatSize(b: number) {
    return b < 1024 * 1024 ? `${Math.round(b / 1024)} kB` : `${(b / 1048576).toFixed(1)} MB`
}
function downloadUrl(id: number) {
    return `/applications/${props.application.id}/documents/${id}/download`
}

const avgScore = computed(() => {
    const scores = props.evaluations.map(e => Number(e.score)).filter(s => !isNaN(s))
    if (!scores.length) return null
    return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
})

// ---- Scoring ----
const initScores: Record<string, number | null> = {}
for (const c of props.criteria) initScores[c.name] = props.myEvaluation?.criteria_scores?.[c.name] ?? null

const scoreForm = useForm({
    criteria_scores: initScores,
    overall_score: props.myEvaluation?.score != null ? Number(props.myEvaluation.score) : null,
    notes: props.myEvaluation?.notes ?? '',
})

const liveScore = computed(() => {
    if (!props.criteria.length) return scoreForm.overall_score
    let w = 0, ws = 0
    for (const c of props.criteria) {
        ws += Number(scoreForm.criteria_scores[c.name] ?? 0) * c.weight
        w += c.weight
    }
    return w > 0 ? Math.round((ws / w) * 10) / 10 : null
})

function saveScore() {
    scoreForm.post(`/evaluations/${props.application.id}/score`, { preserveScroll: true })
}

// ---- Supplement request ----
const supplementForm = useForm({ note: '' })
function requestSupplement() {
    supplementForm.post(`/evaluations/${props.application.id}/request-supplement`, {
        preserveScroll: true,
        onSuccess: () => supplementForm.reset(),
    })
}

// ---- Decision ----
const decisionForm = useForm({ decision: '', note: '' })
function decide(decision: string) {
    decisionForm.decision = decision
    const verb = decision === 'approved' ? 'schváliť' : 'zamietnuť'
    if (!confirm(`Naozaj ${verb} túto prihlášku?`)) return
    decisionForm.post(`/evaluations/${props.application.id}/decide`, { preserveScroll: true })
}
</script>

<template>
    <DashboardLayout>
        <Link href="/evaluations" class="text-sm text-gray-400 hover:text-gray-600">← Späť na hodnotenie</Link>

        <div class="mt-3 mb-6">
            <div class="flex items-center gap-3">
                <h1 class="text-2xl font-bold text-gray-900">{{ application.title }}</h1>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[application.status]">{{ statusLabels[application.status] }}</span>
            </div>
            <p class="mt-1 text-sm text-gray-500">
                {{ application.applicant.name }} · {{ application.applicant.email }} · výzva „{{ application.call.title }}“
                <span class="inline-block text-[11px] font-semibold px-1.5 py-0.5 rounded ml-1" :class="application.call.program.type === 'program_a' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'">{{ application.call.program.type === 'program_a' ? 'Program A' : 'Program B' }}</span>
            </p>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Application details -->
            <div class="lg:col-span-2 space-y-6">
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-4">Prihláška</h2>
                    <dl class="space-y-4 text-sm">
                        <div v-if="application.category || application.qualification_stack" class="flex flex-wrap gap-2">
                            <span v-if="application.category" class="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-xs">{{ application.category }}</span>
                            <span v-if="application.qualification_stack" class="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-xs">{{ application.qualification_stack }}</span>
                        </div>
                        <div><dt class="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Popis</dt><dd class="text-gray-700 whitespace-pre-line">{{ application.description || '—' }}</dd></div>
                        <div><dt class="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Definícia problému</dt><dd class="text-gray-700 whitespace-pre-line">{{ application.problem_statement || '—' }}</dd></div>
                        <div><dt class="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Navrhované riešenie</dt><dd class="text-gray-700 whitespace-pre-line">{{ application.proposed_solution || '—' }}</dd></div>
                    </dl>
                </div>

                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-4">Dokumenty</h2>
                    <div v-if="application.documents.length" class="space-y-2">
                        <div v-for="doc in application.documents" :key="doc.id" class="flex items-center gap-3 py-1.5">
                            <svg class="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                            <a :href="downloadUrl(doc.id)" class="text-sm text-indigo-600 hover:text-indigo-800">{{ doc.original_name }}</a>
                            <span class="text-xs text-gray-400">{{ formatSize(doc.size) }}</span>
                        </div>
                    </div>
                    <p v-else class="text-sm text-gray-400">Žiadne dokumenty.</p>
                </div>

                <!-- All evaluations -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="font-semibold text-gray-900">Hodnotenia komisie</h2>
                        <span v-if="avgScore !== null" class="text-sm">Priemer: <span class="font-bold text-indigo-600">{{ avgScore }}</span></span>
                    </div>
                    <div v-if="evaluations.length" class="space-y-3">
                        <div v-for="(e, i) in evaluations" :key="i" class="flex items-start justify-between gap-3 border-b border-gray-50 pb-3 last:border-0">
                            <div>
                                <p class="text-sm font-medium text-gray-800">{{ e.evaluator }}</p>
                                <p v-if="e.notes" class="text-xs text-gray-500 mt-0.5 whitespace-pre-line">{{ e.notes }}</p>
                            </div>
                            <span class="text-sm font-bold shrink-0" :class="Number(e.score) >= 50 ? 'text-green-600' : 'text-gray-700'">{{ e.score ?? '—' }}</span>
                        </div>
                    </div>
                    <p v-else class="text-sm text-gray-400">Zatiaľ bez hodnotení.</p>
                </div>
            </div>

            <!-- Sidebar: scoring + actions -->
            <div class="space-y-6">
                <!-- My scoring -->
                <div v-if="can.evaluate && isEditable" class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-3">Moje hodnotenie</h3>

                    <div v-if="criteria.length" class="space-y-3 mb-4">
                        <div v-for="c in criteria" :key="c.name">
                            <label class="flex items-center justify-between text-xs font-medium text-gray-600 mb-1">
                                <span>{{ c.name }}</span><span class="text-gray-400">váha {{ c.weight }}</span>
                            </label>
                            <input v-model.number="scoreForm.criteria_scores[c.name]" type="number" min="0" max="100" placeholder="0–100" class="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div class="text-xs text-gray-500 pt-1">Vážené skóre: <span class="font-bold text-indigo-600">{{ liveScore ?? '—' }}</span></div>
                    </div>
                    <div v-else class="mb-4">
                        <label class="block text-xs font-medium text-gray-600 mb-1">Celkové skóre (0–100)</label>
                        <input v-model.number="scoreForm.overall_score" type="number" min="0" max="100" class="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>

                    <div class="mb-4">
                        <label class="block text-xs font-medium text-gray-600 mb-1">Poznámka / odporúčanie</label>
                        <textarea v-model="scoreForm.notes" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <button @click="saveScore" :disabled="scoreForm.processing" class="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">
                        {{ myEvaluation ? 'Aktualizovať hodnotenie' : 'Uložiť hodnotenie' }}
                    </button>
                </div>

                <!-- Request supplement -->
                <div v-if="can.requestSupplement && isEditable" class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-2">Žiadosť o doplnenie</h3>
                    <p class="text-xs text-gray-400 mb-3">Prihláška sa vráti uchádzačovi na úpravu.</p>
                    <textarea v-model="supplementForm.note" rows="3" placeholder="Čo treba doplniť..." class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-amber-500"></textarea>
                    <p v-if="supplementForm.errors.note" class="text-xs text-red-600 mb-2">{{ supplementForm.errors.note }}</p>
                    <button @click="requestSupplement" :disabled="supplementForm.processing" class="w-full px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold disabled:opacity-50">Vyžiadať doplnenie</button>
                </div>

                <!-- Decision (admin) -->
                <div v-if="can.decide && isEditable" class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-2">Rozhodnutie</h3>
                    <textarea v-model="decisionForm.note" rows="2" placeholder="Poznámka k rozhodnutiu (voliteľné)..." class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    <div class="flex gap-2">
                        <button @click="decide('approved')" :disabled="decisionForm.processing" class="flex-1 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold disabled:opacity-50">Schváliť</button>
                        <button @click="decide('rejected')" :disabled="decisionForm.processing" class="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-50">Zamietnuť</button>
                    </div>
                </div>

                <!-- Decided info -->
                <div v-if="!isEditable" class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-2 text-sm">Výsledok</h3>
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[application.status]">{{ statusLabels[application.status] }}</span>
                    <p v-if="application.review_note" class="text-xs text-gray-500 mt-2 whitespace-pre-line">{{ application.review_note }}</p>
                </div>
            </div>
        </div>
    </DashboardLayout>
</template>
