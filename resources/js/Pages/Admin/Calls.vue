<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface Criterion { name: string; weight: number }
interface CallRow {
    id: number; title: string; slug: string; description: string | null
    status: string; program_id: number; opens_at: string | null; closes_at: string | null
    min_team_size: number; max_team_size: number; applications_count: number
    evaluation_criteria: Criterion[] | null
    program?: { id: number; title: string; type: string }; creator?: { name: string }
}
interface ProgramOpt { id: number; title: string; type: string }

const props = defineProps<{
    calls: {
        data: CallRow[]; total: number; current_page: number; last_page: number
        prev_page_url: string | null; next_page_url: string | null
    }
    programs: ProgramOpt[]
    callStatuses: { value: string; label: string }[]
    can: { manage: boolean; close: boolean }
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600', open: 'bg-green-100 text-green-700',
    closed: 'bg-red-100 text-red-600', archived: 'bg-gray-100 text-gray-400',
}
const statusLabel = computed<Record<string, string>>(() =>
    Object.fromEntries(props.callStatuses.map(s => [s.value, s.label])),
)

function formatDate(d: string | null) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' })
}
function toDateTimeInput(d: string | null) {
    return d ? d.slice(0, 16) : ''
}

// ---------- Create / edit ----------
const showModal = ref(false)
const editingId = ref<number | null>(null)
const isEdit = computed(() => editingId.value !== null)

const form = useForm({
    program_id: 0, title: '', description: '', status: 'draft',
    opens_at: '', closes_at: '', min_team_size: 1, max_team_size: 5,
    evaluation_criteria: [] as Criterion[],
})

function addCriterion() {
    form.evaluation_criteria.push({ name: '', weight: 10 })
}
function removeCriterion(i: number) {
    form.evaluation_criteria.splice(i, 1)
}

function openCreate() {
    editingId.value = null
    form.reset(); form.clearErrors()
    form.program_id = props.programs[0]?.id ?? 0
    form.status = 'draft'; form.min_team_size = 1; form.max_team_size = 5
    form.evaluation_criteria = []
    showModal.value = true
}
function openEdit(c: CallRow) {
    editingId.value = c.id
    form.reset(); form.clearErrors()
    form.program_id = c.program_id
    form.title = c.title
    form.description = c.description ?? ''
    form.status = c.status
    form.opens_at = toDateTimeInput(c.opens_at)
    form.closes_at = toDateTimeInput(c.closes_at)
    form.min_team_size = c.min_team_size
    form.max_team_size = c.max_team_size
    form.evaluation_criteria = (c.evaluation_criteria ?? []).map(x => ({ ...x }))
    showModal.value = true
}
function submit() {
    const opts = { preserveScroll: true, onSuccess: () => { showModal.value = false } }
    if (isEdit.value) form.put(`/admin/calls/${editingId.value}`, opts)
    else form.post('/admin/calls', opts)
}
function changeStatus(c: CallRow, status: string) {
    if (status === c.status) return
    useForm({ status }).patch(`/admin/calls/${c.id}/status`, { preserveScroll: true })
}
function destroy(c: CallRow) {
    if (!confirm(`Naozaj zmazať výzvu „${c.title}“?`)) return
    useForm({}).delete(`/admin/calls/${c.id}`, { preserveScroll: true })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">Správa výziev</h1>
                <p class="mt-1 text-sm text-gray-500">Celkovo {{ calls.total }} výziev</p>
            </div>
            <button
                v-if="can.manage"
                @click="openCreate"
                :disabled="!programs.length"
                :title="!programs.length ? 'Najprv vytvorte aktívny program' : ''"
                class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                Nová výzva
            </button>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table class="w-full text-sm">
                <thead>
                    <tr class="border-b border-gray-100 bg-gray-50">
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Výzva</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Program</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Stav</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Žiadosti</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Uzávierka</th>
                        <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Akcie</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                    <tr v-for="call in calls.data" :key="call.id" class="hover:bg-gray-50 transition-colors">
                        <td class="px-6 py-4">
                            <p class="font-medium text-gray-900">{{ call.title }}</p>
                            <p class="text-xs text-gray-400 mt-0.5 font-mono">{{ call.slug }}</p>
                            <div v-if="call.evaluation_criteria && call.evaluation_criteria.length" class="flex flex-wrap gap-1 mt-1.5">
                                <span v-for="(crit, i) in call.evaluation_criteria" :key="i" class="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[11px] font-medium" :title="'Váha: ' + crit.weight">
                                    {{ crit.name }} · {{ crit.weight }}
                                </span>
                            </div>
                        </td>
                        <td class="px-4 py-4">
                            <span
                                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                                :class="call.program?.type === 'program_a' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'"
                            >{{ call.program?.title }}</span>
                        </td>
                        <td class="px-4 py-4">
                            <select
                                v-if="can.close"
                                :value="call.status"
                                @change="changeStatus(call, ($event.target as HTMLSelectElement).value)"
                                class="rounded border-0 text-xs font-medium px-2 py-0.5 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                                :class="statusColors[call.status]"
                            >
                                <option v-for="s in callStatuses" :key="s.value" :value="s.value">{{ s.label }}</option>
                            </select>
                            <span v-else class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[call.status]">
                                {{ statusLabel[call.status] }}
                            </span>
                        </td>
                        <td class="px-4 py-4 text-gray-700 font-semibold">{{ call.applications_count }}</td>
                        <td class="px-4 py-4 text-gray-500">{{ formatDate(call.closes_at) }}</td>
                        <td class="px-6 py-4">
                            <div class="flex items-center justify-end gap-3">
                                <button v-if="can.manage" @click="openEdit(call)" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">Upraviť</button>
                                <button v-if="can.manage" @click="destroy(call)" class="text-xs font-medium text-red-500 hover:text-red-700">Zmazať</button>
                                <span v-if="!can.manage && !can.close" class="text-xs text-gray-300">—</span>
                            </div>
                        </td>
                    </tr>
                    <tr v-if="!calls.data.length">
                        <td colspan="6" class="px-6 py-12 text-center text-sm text-gray-400">Žiadne výzvy.</td>
                    </tr>
                </tbody>
            </table>

            <div v-if="calls.last_page > 1" class="px-6 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>Strana {{ calls.current_page }} z {{ calls.last_page }}</span>
                <div class="flex gap-2">
                    <Link v-if="calls.prev_page_url" :href="calls.prev_page_url" preserve-scroll class="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50">‹ Predch.</Link>
                    <Link v-if="calls.next_page_url" :href="calls.next_page_url" preserve-scroll class="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50">Ďalej ›</Link>
                </div>
            </div>
        </div>

        <!-- Create / edit modal -->
        <Modal :show="showModal" @close="showModal = false" max-width="lg">
            <form @submit.prevent="submit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">{{ isEdit ? 'Upraviť výzvu' : 'Nová výzva' }}</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Program</label>
                        <select v-model.number="form.program_id" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="p in programs" :key="p.id" :value="p.id">{{ p.title }}</option>
                        </select>
                        <p v-if="form.errors.program_id" class="mt-1 text-xs text-red-600">{{ form.errors.program_id }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov výzvy</label>
                        <input v-model="form.title" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.title" class="mt-1 text-xs text-red-600">{{ form.errors.title }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Popis</label>
                        <textarea v-model="form.description" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Stav</label>
                        <select v-model="form.status" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="s in callStatuses" :key="s.value" :value="s.value">{{ s.label }}</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Otvorenie</label>
                            <input v-model="form.opens_at" type="datetime-local" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Uzávierka</label>
                            <input v-model="form.closes_at" type="datetime-local" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="form.errors.closes_at" class="mt-1 text-xs text-red-600">{{ form.errors.closes_at }}</p>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Min. veľkosť tímu</label>
                            <input v-model.number="form.min_team_size" type="number" min="1" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="form.errors.min_team_size" class="mt-1 text-xs text-red-600">{{ form.errors.min_team_size }}</p>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Max. veľkosť tímu</label>
                            <input v-model.number="form.max_team_size" type="number" min="1" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="form.errors.max_team_size" class="mt-1 text-xs text-red-600">{{ form.errors.max_team_size }}</p>
                        </div>
                    </div>

                    <!-- Evaluation criteria (spec 10 / 15.1) -->
                    <div class="border-t border-gray-100 pt-4">
                        <div class="flex items-center justify-between mb-2">
                            <label class="block text-xs font-medium text-gray-600">Hodnotiace kritériá <span class="text-gray-400">(podľa čoho komisia boduje)</span></label>
                            <button type="button" @click="addCriterion" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">+ Pridať kritérium</button>
                        </div>
                        <div v-if="!form.evaluation_criteria.length" class="text-xs text-gray-400 py-2">Zatiaľ žiadne kritériá.</div>
                        <div v-for="(crit, i) in form.evaluation_criteria" :key="i" class="flex items-center gap-2 mb-2">
                            <input v-model="crit.name" type="text" placeholder="Názov kritéria (napr. Inovatívnosť)" class="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <div class="flex items-center gap-1">
                                <input v-model.number="crit.weight" type="number" min="1" max="100" class="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <span class="text-xs text-gray-400">váha</span>
                            </div>
                            <button type="button" @click="removeCriterion(i)" class="text-gray-400 hover:text-red-600 px-1" title="Odstrániť">✕</button>
                        </div>
                        <p v-if="form.errors.evaluation_criteria" class="mt-1 text-xs text-red-600">{{ form.errors.evaluation_criteria }}</p>
                    </div>
                </div>
                <div class="mt-6 flex justify-end gap-3">
                    <button type="button" @click="showModal = false" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Zrušiť</button>
                    <button type="submit" :disabled="form.processing" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">{{ isEdit ? 'Uložiť zmeny' : 'Vytvoriť' }}</button>
                </div>
            </form>
        </Modal>
    </DashboardLayout>
</template>
