<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface Opt { value: string; label: string }
const props = defineProps<{
    assignment: {
        id: number; public_id: string; title: string; summary: string | null; technical_spec: string | null
        product_owner: string | null; budget: string | number | null; expectations: string | null
        status: string; status_label: string; organization: { id: number; name: string }
    }
    statuses: Opt[]
    canManage: boolean
    isAdmin: boolean
    companyStatuses: string[]
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const a = computed(() => props.assignment)
const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600', backlog: 'bg-blue-100 text-blue-700', matching: 'bg-amber-100 text-amber-700',
    assigned: 'bg-indigo-100 text-indigo-700', in_progress: 'bg-purple-100 text-purple-700', closed: 'bg-green-100 text-green-700',
}

// statuses this user may set
const settable = computed(() => props.isAdmin ? props.statuses : props.statuses.filter(s => props.companyStatuses.includes(s.value)))
const canChangeStatus = computed(() => props.canManage && (props.isAdmin || props.companyStatuses.includes(a.value.status)))

const statusForm = useForm({ status: a.value.status })
function changeStatus() { statusForm.patch(`/assignments/${a.value.id}/status`, { preserveScroll: true }) }

const showEdit = ref(false)
const editForm = useForm({
    title: a.value.title, summary: a.value.summary ?? '', technical_spec: a.value.technical_spec ?? '',
    product_owner: a.value.product_owner ?? '', budget: a.value.budget ?? '', expectations: a.value.expectations ?? '',
})
function saveEdit() { editForm.put(`/assignments/${a.value.id}`, { preserveScroll: true, onSuccess: () => { showEdit.value = false } }) }
function destroy() {
    if (!confirm(`Naozaj zmazať zadanie „${a.value.title}“?`)) return
    router.delete(`/assignments/${a.value.id}`)
}
</script>

<template>
    <DashboardLayout>
        <Link href="/assignments" class="text-sm text-gray-400 hover:text-gray-600">← Späť na zadania</Link>

        <div class="mt-3 mb-6 flex items-start justify-between gap-4">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-2xl font-bold text-gray-900">{{ a.title }}</h1>
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[a.status]">{{ a.status_label }}</span>
                </div>
                <p class="mt-1 text-sm text-gray-500">
                    <Link :href="`/organizations/${a.organization.id}`" class="text-indigo-600 hover:text-indigo-800">{{ a.organization.name }}</Link>
                </p>
            </div>
            <div v-if="canManage" class="flex gap-2 shrink-0">
                <button @click="showEdit = true" class="text-xs font-medium text-indigo-600 hover:text-indigo-800 px-3 py-1.5">Upraviť</button>
                <button @click="destroy" class="text-xs font-medium text-red-500 hover:text-red-700 px-3 py-1.5">Zmazať</button>
            </div>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 space-y-6">
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-4">Detail zadania</h2>
                    <dl class="space-y-4 text-sm">
                        <div><dt class="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Stručný opis</dt><dd class="text-gray-700 whitespace-pre-line">{{ a.summary || '—' }}</dd></div>
                        <div><dt class="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Technická špecifikácia</dt><dd class="text-gray-700 whitespace-pre-line">{{ a.technical_spec || '—' }}</dd></div>
                        <div><dt class="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Cieľové očakávania</dt><dd class="text-gray-700 whitespace-pre-line">{{ a.expectations || '—' }}</dd></div>
                    </dl>
                </div>
            </div>

            <div class="space-y-6">
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-3 text-sm">Informácie</h3>
                    <dl class="space-y-2 text-xs">
                        <div class="flex justify-between"><dt class="text-gray-400">Product Owner</dt><dd class="text-gray-700">{{ a.product_owner || '—' }}</dd></div>
                        <div class="flex justify-between"><dt class="text-gray-400">Rozpočet</dt><dd class="text-gray-700">{{ a.budget ? `${a.budget} €` : '—' }}</dd></div>
                        <div class="flex justify-between"><dt class="text-gray-400">Identifikátor</dt><dd class="font-mono text-gray-600">{{ a.public_id?.slice(0, 12) }}</dd></div>
                    </dl>
                </div>

                <!-- Status -->
                <div v-if="canManage" class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-3 text-sm">Stav zadania</h3>
                    <div v-if="canChangeStatus">
                        <select v-model="statusForm.status" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="s in settable" :key="s.value" :value="s.value">{{ s.label }}</option>
                        </select>
                        <button @click="changeStatus" :disabled="statusForm.processing || statusForm.status === a.status" class="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Zmeniť stav</button>
                        <p v-if="!isAdmin" class="text-xs text-gray-400 mt-2">Ďalšie fázy (párovanie, realizácia) riadi NTI.</p>
                    </div>
                    <p v-else class="text-xs text-gray-400">Tento stav riadi NTI. Aktuálne: <span class="font-medium text-gray-600">{{ a.status_label }}</span></p>
                </div>
            </div>
        </div>

        <!-- Edit modal -->
        <Modal :show="showEdit" @close="showEdit = false" max-width="lg">
            <form @submit.prevent="saveEdit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">Upraviť zadanie</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov</label>
                        <input v-model="editForm.title" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="editForm.errors.title" class="mt-1 text-xs text-red-600">{{ editForm.errors.title }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Stručný opis</label>
                        <textarea v-model="editForm.summary" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Technická špecifikácia</label>
                        <textarea v-model="editForm.technical_spec" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Product Owner</label>
                            <input v-model="editForm.product_owner" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Rozpočet (€)</label>
                            <input v-model="editForm.budget" type="number" min="0" step="0.01" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="editForm.errors.budget" class="mt-1 text-xs text-red-600">{{ editForm.errors.budget }}</p>
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Cieľové očakávania</label>
                        <textarea v-model="editForm.expectations" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                </div>
                <div class="mt-6 flex justify-end gap-3">
                    <button type="button" @click="showEdit = false" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Zrušiť</button>
                    <button type="submit" :disabled="editForm.processing" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Uložiť</button>
                </div>
            </form>
        </Modal>
    </DashboardLayout>
</template>
