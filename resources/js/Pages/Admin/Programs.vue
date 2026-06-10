<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface ProgramRow {
    id: number; title: string; description: string | null; type: string
    is_active: boolean; starts_at: string | null; ends_at: string | null
    calls_count: number; creator?: { name: string }
}

const props = defineProps<{
    programs: {
        data: ProgramRow[]; total: number; current_page: number; last_page: number
        prev_page_url: string | null; next_page_url: string | null
    }
    programTypes: { value: string; label: string }[]
    callStatuses: { value: string; label: string }[]
    can: { manage: boolean }
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

function formatDate(d: string | null) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' })
}
function toDateInput(d: string | null) {
    return d ? d.slice(0, 10) : ''
}

// ---------- Program create / edit ----------
const showProgramModal = ref(false)
const editingProgramId = ref<number | null>(null)
const isEditProgram = computed(() => editingProgramId.value !== null)

const programForm = useForm({
    title: '', description: '', type: 'program_a',
    is_active: true, starts_at: '', ends_at: '',
})

function openCreateProgram() {
    editingProgramId.value = null
    programForm.reset(); programForm.clearErrors()
    programForm.type = props.programTypes[0]?.value ?? 'program_a'
    programForm.is_active = true
    showProgramModal.value = true
}
function openEditProgram(p: ProgramRow) {
    editingProgramId.value = p.id
    programForm.reset(); programForm.clearErrors()
    programForm.title = p.title
    programForm.description = p.description ?? ''
    programForm.type = p.type
    programForm.is_active = p.is_active
    programForm.starts_at = toDateInput(p.starts_at)
    programForm.ends_at = toDateInput(p.ends_at)
    showProgramModal.value = true
}
function submitProgram() {
    const opts = { preserveScroll: true, onSuccess: () => { showProgramModal.value = false } }
    if (isEditProgram.value) programForm.put(`/admin/programs/${editingProgramId.value}`, opts)
    else programForm.post('/admin/programs', opts)
}
function destroyProgram(p: ProgramRow) {
    if (!confirm(`Naozaj zmazať program „${p.title}“?`)) return
    useForm({}).delete(`/admin/programs/${p.id}`, { preserveScroll: true })
}

// ---------- Add call to a program ----------
const showCallModal = ref(false)
const callProgram = ref<ProgramRow | null>(null)
const callForm = useForm({
    program_id: 0, title: '', description: '', status: 'draft',
    opens_at: '', closes_at: '', min_team_size: 1, max_team_size: 5,
    evaluation_criteria: [] as { name: string; weight: number }[],
})
function addCriterion() {
    callForm.evaluation_criteria.push({ name: '', weight: 10 })
}
function removeCriterion(i: number) {
    callForm.evaluation_criteria.splice(i, 1)
}
function openAddCall(p: ProgramRow) {
    callProgram.value = p
    callForm.reset(); callForm.clearErrors()
    callForm.program_id = p.id
    callForm.status = 'draft'
    callForm.min_team_size = 1
    callForm.max_team_size = 5
    callForm.evaluation_criteria = []
    showCallModal.value = true
}
function submitCall() {
    callForm.post('/admin/calls', {
        preserveScroll: true,
        onSuccess: () => { showCallModal.value = false },
    })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">Správa programov</h1>
                <p class="mt-1 text-sm text-gray-500">Celkovo {{ programs.total }} programov</p>
            </div>
            <button
                v-if="can.manage"
                @click="openCreateProgram"
                class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
            >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                Nový program
            </button>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div
                v-for="program in programs.data"
                :key="program.id"
                class="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition-shadow"
            >
                <div class="flex items-start justify-between gap-4 mb-4">
                    <div class="flex items-center gap-3">
                        <div
                            class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0"
                            :class="program.type === 'program_a' ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white'"
                        >{{ program.type === 'program_a' ? 'A' : 'B' }}</div>
                        <div>
                            <p class="font-semibold text-gray-900">{{ program.title }}</p>
                            <p class="text-xs text-gray-400">{{ program.calls_count }} výziev</p>
                        </div>
                    </div>
                    <span
                        class="shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        :class="program.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'"
                    >{{ program.is_active ? 'Aktívny' : 'Neaktívny' }}</span>
                </div>

                <p class="text-sm text-gray-500 line-clamp-2 mb-4">{{ program.description }}</p>

                <div class="flex items-center justify-between text-xs text-gray-400">
                    <span>{{ formatDate(program.starts_at) }} – {{ formatDate(program.ends_at) }}</span>
                    <span>{{ program.creator?.name }}</span>
                </div>

                <div v-if="can.manage" class="mt-4 flex items-center gap-3 border-t border-gray-100 pt-4">
                    <button @click="openEditProgram(program)" class="text-xs text-indigo-600 hover:text-indigo-800 font-medium">Upraviť</button>
                    <button @click="openAddCall(program)" class="text-xs text-gray-500 hover:text-gray-700 font-medium">Pridať výzvu</button>
                    <button @click="destroyProgram(program)" class="text-xs text-red-500 hover:text-red-700 font-medium ml-auto">Zmazať</button>
                </div>
            </div>

            <div v-if="!programs.data.length" class="col-span-2 bg-white rounded-xl border border-gray-200 py-16 text-center text-sm text-gray-400">
                Žiadne programy. Vytvorte prvý program kliknutím na tlačidlo vyššie.
            </div>
        </div>

        <!-- Pagination -->
        <div v-if="programs.last_page > 1" class="mt-5 flex items-center justify-between text-xs text-gray-500">
            <span>Strana {{ programs.current_page }} z {{ programs.last_page }}</span>
            <div class="flex gap-2">
                <Link v-if="programs.prev_page_url" :href="programs.prev_page_url" preserve-scroll class="px-3 py-1 rounded border border-gray-200 bg-white hover:bg-gray-50">‹ Predch.</Link>
                <Link v-if="programs.next_page_url" :href="programs.next_page_url" preserve-scroll class="px-3 py-1 rounded border border-gray-200 bg-white hover:bg-gray-50">Ďalej ›</Link>
            </div>
        </div>

        <!-- Program modal -->
        <Modal :show="showProgramModal" @close="showProgramModal = false" max-width="lg">
            <form @submit.prevent="submitProgram" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">{{ isEditProgram ? 'Upraviť program' : 'Nový program' }}</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov</label>
                        <input v-model="programForm.title" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="programForm.errors.title" class="mt-1 text-xs text-red-600">{{ programForm.errors.title }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Popis</label>
                        <textarea v-model="programForm.description" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                        <p v-if="programForm.errors.description" class="mt-1 text-xs text-red-600">{{ programForm.errors.description }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Typ programu</label>
                        <select v-model="programForm.type" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="t in programTypes" :key="t.value" :value="t.value">{{ t.label }}</option>
                        </select>
                        <p v-if="programForm.errors.type" class="mt-1 text-xs text-red-600">{{ programForm.errors.type }}</p>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Začiatok</label>
                            <input v-model="programForm.starts_at" type="date" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="programForm.errors.starts_at" class="mt-1 text-xs text-red-600">{{ programForm.errors.starts_at }}</p>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Koniec</label>
                            <input v-model="programForm.ends_at" type="date" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="programForm.errors.ends_at" class="mt-1 text-xs text-red-600">{{ programForm.errors.ends_at }}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 pt-1">
                        <input id="prog_active" v-model="programForm.is_active" type="checkbox" class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label for="prog_active" class="text-sm text-gray-700">Aktívny program</label>
                    </div>
                </div>
                <div class="mt-6 flex justify-end gap-3">
                    <button type="button" @click="showProgramModal = false" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Zrušiť</button>
                    <button type="submit" :disabled="programForm.processing" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">{{ isEditProgram ? 'Uložiť zmeny' : 'Vytvoriť' }}</button>
                </div>
            </form>
        </Modal>

        <!-- Add call modal -->
        <Modal :show="showCallModal" @close="showCallModal = false" max-width="lg">
            <form @submit.prevent="submitCall" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-1">Nová výzva</h2>
                <p class="text-xs text-gray-400 mb-5">Program: <span class="font-medium text-gray-600">{{ callProgram?.title }}</span></p>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov výzvy</label>
                        <input v-model="callForm.title" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="callForm.errors.title" class="mt-1 text-xs text-red-600">{{ callForm.errors.title }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Popis</label>
                        <textarea v-model="callForm.description" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Stav</label>
                        <select v-model="callForm.status" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="s in callStatuses" :key="s.value" :value="s.value">{{ s.label }}</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Otvorenie</label>
                            <input v-model="callForm.opens_at" type="datetime-local" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Uzávierka</label>
                            <input v-model="callForm.closes_at" type="datetime-local" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="callForm.errors.closes_at" class="mt-1 text-xs text-red-600">{{ callForm.errors.closes_at }}</p>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Min. veľkosť tímu</label>
                            <input v-model.number="callForm.min_team_size" type="number" min="1" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="callForm.errors.min_team_size" class="mt-1 text-xs text-red-600">{{ callForm.errors.min_team_size }}</p>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Max. veľkosť tímu</label>
                            <input v-model.number="callForm.max_team_size" type="number" min="1" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="callForm.errors.max_team_size" class="mt-1 text-xs text-red-600">{{ callForm.errors.max_team_size }}</p>
                        </div>
                    </div>

                    <!-- Evaluation criteria (spec 10 / 15.1) -->
                    <div class="border-t border-gray-100 pt-4">
                        <div class="flex items-center justify-between mb-2">
                            <label class="block text-xs font-medium text-gray-600">Hodnotiace kritériá <span class="text-gray-400">(podľa čoho komisia boduje)</span></label>
                            <button type="button" @click="addCriterion" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">+ Pridať kritérium</button>
                        </div>
                        <div v-if="!callForm.evaluation_criteria.length" class="text-xs text-gray-400 py-2">Zatiaľ žiadne kritériá.</div>
                        <div v-for="(crit, i) in callForm.evaluation_criteria" :key="i" class="flex items-center gap-2 mb-2">
                            <input v-model="crit.name" type="text" placeholder="Názov kritéria (napr. Inovatívnosť)" class="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <div class="flex items-center gap-1">
                                <input v-model.number="crit.weight" type="number" min="1" max="100" class="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <span class="text-xs text-gray-400">váha</span>
                            </div>
                            <button type="button" @click="removeCriterion(i)" class="text-gray-400 hover:text-red-600 px-1" title="Odstrániť">✕</button>
                        </div>
                    </div>
                </div>
                <div class="mt-6 flex justify-end gap-3">
                    <button type="button" @click="showCallModal = false" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Zrušiť</button>
                    <button type="submit" :disabled="callForm.processing" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Vytvoriť výzvu</button>
                </div>
            </form>
        </Modal>
    </DashboardLayout>
</template>
