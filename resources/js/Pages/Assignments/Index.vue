<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface Asg { id: number; title: string; organization: string | null; status: string; status_label: string; budget: string | number | null }
interface Opt { value: string; label: string }
interface OrgOpt { id: number; name: string }

const props = defineProps<{
    assignments: Asg[]; isAdmin: boolean; myOrgs: OrgOpt[]; statuses: Opt[]; filterStatus: string
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)

const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600', backlog: 'bg-blue-100 text-blue-700', matching: 'bg-amber-100 text-amber-700',
    assigned: 'bg-indigo-100 text-indigo-700', in_progress: 'bg-purple-100 text-purple-700', closed: 'bg-green-100 text-green-700',
}

const filter = ref(props.filterStatus)
function applyFilter() {
    router.get('/assignments', filter.value ? { status: filter.value } : {}, { preserveState: true, preserveScroll: true })
}

const showModal = ref(false)
const form = useForm({ organization_id: 0, title: '', summary: '', technical_spec: '', product_owner: '', budget: '', expectations: '' })
function openCreate() {
    form.reset(); form.clearErrors()
    form.organization_id = props.myOrgs[0]?.id ?? 0
    showModal.value = true
}
function submit() { form.post('/assignments', { onSuccess: () => { showModal.value = false } }) }
</script>

<template>
    <DashboardLayout>
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">{{ isAdmin ? 'Backlog zadaní' : 'Zadania firmy' }}</h1>
                <p class="mt-1 text-sm text-gray-500">Firemné zadania pre Program B a ich stav.</p>
            </div>
            <button v-if="!isAdmin && myOrgs.length" @click="openCreate" class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                Nové zadanie
            </button>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>

        <div v-if="isAdmin" class="mb-4">
            <select v-model="filter" @change="applyFilter" class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">Všetky stavy</option>
                <option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
            </select>
        </div>

        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table class="w-full text-sm">
                <thead>
                    <tr class="border-b border-gray-100 bg-gray-50">
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Zadanie</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Firma</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Stav</th>
                        <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Rozpočet</th>
                        <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Akcia</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                    <tr v-for="a in assignments" :key="a.id" class="hover:bg-gray-50 transition-colors">
                        <td class="px-6 py-3.5 font-medium text-gray-900">{{ a.title }}</td>
                        <td class="px-4 py-3.5 text-gray-600">{{ a.organization }}</td>
                        <td class="px-4 py-3.5"><span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[a.status]">{{ a.status_label }}</span></td>
                        <td class="px-4 py-3.5 text-right text-gray-600">{{ a.budget ? `${a.budget} €` : '—' }}</td>
                        <td class="px-6 py-3.5 text-right"><Link :href="`/assignments/${a.id}`" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">Otvoriť</Link></td>
                    </tr>
                    <tr v-if="!assignments.length"><td colspan="5" class="px-6 py-12 text-center text-sm text-gray-400">Žiadne zadania.</td></tr>
                </tbody>
            </table>
        </div>

        <!-- Create modal -->
        <Modal :show="showModal" @close="showModal = false" max-width="lg">
            <form @submit.prevent="submit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">Nové zadanie</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Firma</label>
                        <select v-model.number="form.organization_id" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="org in myOrgs" :key="org.id" :value="org.id">{{ org.name }}</option>
                        </select>
                        <p v-if="form.errors.organization_id" class="mt-1 text-xs text-red-600">{{ form.errors.organization_id }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov zadania</label>
                        <input v-model="form.title" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.title" class="mt-1 text-xs text-red-600">{{ form.errors.title }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Stručný opis</label>
                        <textarea v-model="form.summary" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Technická špecifikácia</label>
                        <textarea v-model="form.technical_spec" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Product Owner</label>
                            <input v-model="form.product_owner" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Rozpočet (€)</label>
                            <input v-model="form.budget" type="number" min="0" step="0.01" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="form.errors.budget" class="mt-1 text-xs text-red-600">{{ form.errors.budget }}</p>
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Cieľové očakávania</label>
                        <textarea v-model="form.expectations" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                </div>
                <div class="mt-6 flex justify-end gap-3">
                    <button type="button" @click="showModal = false" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Zrušiť</button>
                    <button type="submit" :disabled="form.processing" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Vytvoriť</button>
                </div>
            </form>
        </Modal>
    </DashboardLayout>
</template>
