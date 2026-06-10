<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed } from 'vue'

interface DocRow { id: number; document_type: string | null; original_name: string; size: number }
interface Application {
    id: number; public_id: string; status: string; title: string
    description: string | null; problem_statement: string | null; proposed_solution: string | null
    category: string | null; qualification_stack: string | null; submitted_at: string | null
    team_id: number | null
    review_note: string | null
    is_editable: boolean
    call: { id: number; title: string; min_team_size: number; max_team_size: number; closes_at: string | null; program: { title: string; type: string } }
    documents: DocRow[]
}
interface Opt { value: string; label: string }
interface DocOpt { value: string; label: string; hint: string }

const props = defineProps<{
    application: Application
    isProgramA: boolean
    myTeams: { id: number; name: string; members_count: number }[]
    categories: Opt[]
    stacks: Opt[]
    requiredDocuments: DocOpt[]
    statusLabels: Record<string, string>
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600', submitted: 'bg-blue-100 text-blue-700',
    under_review: 'bg-indigo-100 text-indigo-700', supplement_requested: 'bg-amber-100 text-amber-700',
    approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-600', withdrawn: 'bg-gray-100 text-gray-400',
}

const editable = computed(() => props.application.is_editable)

const form = useForm({
    title: props.application.title ?? '',
    description: props.application.description ?? '',
    problem_statement: props.application.problem_statement ?? '',
    proposed_solution: props.application.proposed_solution ?? '',
    category: props.application.category ?? '',
    qualification_stack: props.application.qualification_stack ?? '',
    team_id: props.application.team_id ?? 0,
})
form.transform(d => ({
    ...d,
    category: d.category || null,
    qualification_stack: d.qualification_stack || null,
    team_id: d.team_id || null,
}))

function saveDraft() {
    form.put(`/applications/${props.application.id}`, { preserveScroll: true })
}

// ----- Documents -----
const docByType = computed<Record<string, DocRow>>(() => {
    const m: Record<string, DocRow> = {}
    for (const d of props.application.documents) if (d.document_type) m[d.document_type] = d
    return m
})

const uploadForm = useForm<{ document_type: string; file: File | null }>({ document_type: '', file: null })
function pickFile(type: string, e: Event) {
    const input = e.target as HTMLInputElement
    const f = input.files?.[0]
    if (!f) return
    uploadForm.document_type = type
    uploadForm.file = f
    uploadForm.post(`/applications/${props.application.id}/documents`, {
        forceFormData: true, preserveScroll: true,
        onSuccess: () => uploadForm.reset(),
        onFinish: () => { input.value = '' },
    })
}
function deleteDoc(id: number) {
    router.delete(`/applications/${props.application.id}/documents/${id}`, { preserveScroll: true })
}
function formatSize(b: number) {
    return b < 1024 * 1024 ? `${Math.round(b / 1024)} kB` : `${(b / 1048576).toFixed(1)} MB`
}

// ----- Completeness (live, mirrors server validation) -----
const missing = computed<string[]>(() => {
    const m: string[] = []
    if (!form.title.trim()) m.push('Názov projektu')
    if (!form.description.trim()) m.push('Popis')
    if (!form.problem_statement.trim()) m.push('Definícia problému')
    if (!form.proposed_solution.trim()) m.push('Navrhované riešenie')
    if (props.isProgramA) {
        if (!form.category) m.push('Tematická kategória')
        if (!form.qualification_stack) m.push('Kvalifikačný stack')
        for (const d of props.requiredDocuments) {
            if (!docByType.value[d.value]) m.push(`Dokument: ${d.label}`)
        }
    }
    return m
})
const isComplete = computed(() => missing.value.length === 0)

function submitApplication() {
    // Save the latest field values first, then submit.
    form.put(`/applications/${props.application.id}`, {
        preserveScroll: true,
        onSuccess: () => router.post(`/applications/${props.application.id}/submit`, {}, { preserveScroll: true }),
    })
}
function downloadUrl(id: number) {
    return `/applications/${props.application.id}/documents/${id}/download`
}
</script>

<template>
    <DashboardLayout>
        <Link href="/applications" class="text-sm text-gray-400 hover:text-gray-600">← Späť na prihlášky</Link>

        <div class="mt-3 mb-6 flex items-start justify-between gap-4">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-2xl font-bold text-gray-900">{{ application.title || 'Nová prihláška' }}</h1>
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[application.status]">{{ statusLabels[application.status] }}</span>
                </div>
                <p class="mt-1 text-sm text-gray-500">
                    <span class="font-medium">{{ application.call.program.title }}</span> · výzva „{{ application.call.title }}“ · tím {{ application.call.min_team_size }}–{{ application.call.max_team_size }}
                </p>
            </div>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <div v-if="application.status === 'supplement_requested' && application.review_note" class="mb-6 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
            <p class="font-semibold mb-1">Komisia žiada doplnenie:</p>
            <p class="whitespace-pre-line">{{ application.review_note }}</p>
        </div>
        <div v-else-if="application.status === 'rejected' && application.review_note" class="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            <p class="font-semibold mb-1">Dôvod zamietnutia:</p>
            <p class="whitespace-pre-line">{{ application.review_note }}</p>
        </div>

        <div v-if="!editable" class="mb-6 rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-700">
            Táto prihláška je v stave „{{ statusLabels[application.status] }}“ a nedá sa upravovať. Nižšie je len náhľad.
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Main form -->
            <div class="lg:col-span-2 space-y-6">
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-4">Základné údaje</h2>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Názov projektu *</label>
                            <input v-model="form.title" :disabled="!editable" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="form.errors.title" class="mt-1 text-xs text-red-600">{{ form.errors.title }}</p>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Popis projektu *</label>
                            <textarea v-model="form.description" :disabled="!editable" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Definícia problému *</label>
                            <textarea v-model="form.problem_statement" :disabled="!editable" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Navrhované riešenie *</label>
                            <textarea v-model="form.proposed_solution" :disabled="!editable" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                        </div>
                    </div>
                </div>

                <!-- Team (optional) -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-1">Tím <span class="text-xs font-normal text-gray-400">(voliteľné)</span></h2>
                    <p class="text-xs text-gray-400 mb-4">Prihlášku môžete podať za tím, ktorý vediete.</p>
                    <div v-if="myTeams.length">
                        <select v-model.number="form.team_id" :disabled="!editable" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option :value="0">Bez tímu (individuálna prihláška)</option>
                            <option v-for="t in myTeams" :key="t.id" :value="t.id">{{ t.name }} ({{ t.members_count }} členov)</option>
                        </select>
                        <p v-if="form.errors.team_id" class="mt-1 text-xs text-red-600">{{ form.errors.team_id }}</p>
                    </div>
                    <p v-else class="text-sm text-gray-400">
                        Zatiaľ nevediete žiadny tím pre tento program.
                        <a href="/teams" class="text-indigo-600 hover:text-indigo-800 font-medium">Vytvoriť tím →</a>
                    </p>
                </div>

                <!-- Program A: category + stack -->
                <div v-if="isProgramA" class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-1">Zameranie (Program A)</h2>
                    <p class="text-xs text-gray-400 mb-4">Vyberte tematickú kategóriu a kvalifikačný stack podľa špecifikácie programu.</p>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Tematická kategória *</label>
                            <select v-model="form.category" :disabled="!editable" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                <option value="">— vyberte —</option>
                                <option v-for="c in categories" :key="c.value" :value="c.value">{{ c.label }}</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Kvalifikačný stack *</label>
                            <select v-model="form.qualification_stack" :disabled="!editable" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                <option value="">— vyberte —</option>
                                <option v-for="s in stacks" :key="s.value" :value="s.value">{{ s.label }}</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Documents -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-1">{{ isProgramA ? 'Povinná projektová dokumentácia' : 'Prílohy' }}</h2>
                    <p class="text-xs text-gray-400 mb-4">Akceptované formáty: PDF, DOC, DOCX (max. 10 MB na súbor).</p>

                    <!-- Program A: required slots -->
                    <div v-if="isProgramA" class="space-y-3">
                        <div v-for="d in requiredDocuments" :key="d.value" class="rounded-lg border border-gray-200 p-3">
                            <div class="flex items-start justify-between gap-3">
                                <div>
                                    <p class="text-sm font-medium text-gray-800 flex items-center gap-2">
                                        <span v-if="docByType[d.value]" class="text-green-600">✓</span>
                                        <span v-else class="text-gray-300">○</span>
                                        {{ d.label }}
                                    </p>
                                    <p class="text-xs text-gray-400 ml-5">{{ d.hint }}</p>
                                </div>
                            </div>
                            <div class="mt-2 ml-5 flex items-center gap-3">
                                <template v-if="docByType[d.value]">
                                    <a :href="downloadUrl(docByType[d.value].id)" class="text-xs text-indigo-600 hover:text-indigo-800 font-medium">{{ docByType[d.value].original_name }}</a>
                                    <span class="text-xs text-gray-400">{{ formatSize(docByType[d.value].size) }}</span>
                                    <button v-if="editable" @click="deleteDoc(docByType[d.value].id)" class="text-xs text-red-500 hover:text-red-700">Odstrániť</button>
                                </template>
                                <label v-if="editable" class="text-xs font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer">
                                    {{ docByType[d.value] ? 'Nahradiť' : 'Nahrať súbor' }}
                                    <input type="file" class="hidden" accept=".pdf,.doc,.docx" @change="pickFile(d.value, $event)" />
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- Program B: generic optional doc -->
                    <div v-else>
                        <div v-for="doc in application.documents" :key="doc.id" class="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                            <a :href="downloadUrl(doc.id)" class="text-sm text-indigo-600 hover:text-indigo-800">{{ doc.original_name }}</a>
                            <span class="text-xs text-gray-400">{{ formatSize(doc.size) }}</span>
                            <button v-if="editable" @click="deleteDoc(doc.id)" class="text-xs text-red-500 hover:text-red-700 ml-auto">Odstrániť</button>
                        </div>
                        <label v-if="editable" class="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer">
                            + Nahrať prílohu
                            <input type="file" class="hidden" accept=".pdf,.doc,.docx" @change="pickFile('document', $event)" />
                        </label>
                    </div>
                    <p v-if="uploadForm.errors.file" class="mt-2 text-xs text-red-600">{{ uploadForm.errors.file }}</p>
                </div>
            </div>

            <!-- Sidebar -->
            <div class="space-y-6">
                <div v-if="editable" class="bg-white rounded-xl border border-gray-200 p-6 sticky top-6">
                    <h3 class="font-semibold text-gray-900 mb-3">Pripravenosť na odoslanie</h3>
                    <div v-if="isComplete" class="rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-xs text-green-700 mb-4">
                        Prihláška je kompletná a pripravená na odoslanie.
                    </div>
                    <div v-else class="mb-4">
                        <p class="text-xs text-gray-500 mb-2">Pred odoslaním ešte chýba:</p>
                        <ul class="space-y-1">
                            <li v-for="(m, i) in missing" :key="i" class="text-xs text-amber-700 flex items-center gap-1.5">
                                <span class="text-amber-400">•</span> {{ m }}
                            </li>
                        </ul>
                    </div>

                    <button @click="saveDraft" :disabled="form.processing" class="w-full mb-2 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Uložiť koncept</button>
                    <button @click="submitApplication" :disabled="!isComplete || form.processing" class="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Odoslať prihlášku</button>
                </div>

                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-3 text-sm">Informácie</h3>
                    <dl class="space-y-2 text-xs">
                        <div class="flex justify-between"><dt class="text-gray-400">Identifikátor</dt><dd class="font-mono text-gray-600">{{ application.public_id?.slice(0, 12) }}</dd></div>
                        <div class="flex justify-between"><dt class="text-gray-400">Stav</dt><dd class="text-gray-700">{{ statusLabels[application.status] }}</dd></div>
                        <div class="flex justify-between"><dt class="text-gray-400">Program</dt><dd class="text-gray-700">{{ application.call.program.type === 'program_a' ? 'Program A' : 'Program B' }}</dd></div>
                    </dl>
                </div>
            </div>
        </div>
    </DashboardLayout>
</template>
