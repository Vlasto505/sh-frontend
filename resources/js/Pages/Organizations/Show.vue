<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface Member { id: number; name: string; email: string; role: string; is_primary: boolean }
interface Asg { id: number; title: string; status: string; status_label: string }
const props = defineProps<{
    organization: {
        id: number; name: string; ico: string | null; website: string | null; sector: string | null
        description: string | null; address: string | null; city: string | null; is_verified: boolean
        members: Member[]; assignments: Asg[]
    }
    canManage: boolean
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const o = computed(() => props.organization)

const memberForm = useForm({ email: '' })
function addMember() { memberForm.post(`/organizations/${o.value.id}/members`, { preserveScroll: true, onSuccess: () => memberForm.reset() }) }
function removeMember(m: Member) {
    if (!confirm(`Odstrániť ${m.name}?`)) return
    router.delete(`/organizations/${o.value.id}/members/${m.id}`, { preserveScroll: true })
}

const showEdit = ref(false)
const editForm = useForm({
    name: o.value.name, ico: o.value.ico ?? '', website: o.value.website ?? '', sector: o.value.sector ?? '',
    description: o.value.description ?? '', address: o.value.address ?? '', city: o.value.city ?? '',
})
function saveEdit() { editForm.put(`/organizations/${o.value.id}`, { preserveScroll: true, onSuccess: () => { showEdit.value = false } }) }

const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600', backlog: 'bg-blue-100 text-blue-700', matching: 'bg-amber-100 text-amber-700',
    assigned: 'bg-indigo-100 text-indigo-700', in_progress: 'bg-purple-100 text-purple-700', closed: 'bg-green-100 text-green-700',
}
</script>

<template>
    <DashboardLayout>
        <Link href="/organizations" class="text-sm text-gray-400 hover:text-gray-600">← Späť na firmy</Link>

        <div class="mt-3 mb-6 flex items-start justify-between gap-4">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-2xl font-bold text-gray-900">{{ o.name }}</h1>
                    <span v-if="o.is_verified" class="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-green-50 text-green-700">Overená</span>
                </div>
                <p class="mt-1 text-sm text-gray-500"><span v-if="o.ico">IČO {{ o.ico }}</span><span v-if="o.sector"> · {{ o.sector }}</span></p>
            </div>
            <button v-if="canManage" @click="showEdit = true" class="text-xs font-medium text-indigo-600 hover:text-indigo-800 px-3 py-1.5 shrink-0">Upraviť profil</button>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 space-y-6">
                <!-- Profile -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-4">Profil firmy</h2>
                    <dl class="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                        <div><dt class="text-xs text-gray-400">Web</dt><dd class="text-gray-700">{{ o.website || '—' }}</dd></div>
                        <div><dt class="text-xs text-gray-400">Sídlo</dt><dd class="text-gray-700">{{ [o.address, o.city].filter(Boolean).join(', ') || '—' }}</dd></div>
                        <div class="col-span-2"><dt class="text-xs text-gray-400">Opis</dt><dd class="text-gray-700 whitespace-pre-line">{{ o.description || '—' }}</dd></div>
                    </dl>
                </div>

                <!-- Assignments -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="font-semibold text-gray-900">Zadania</h2>
                        <Link href="/assignments" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">Spravovať zadania →</Link>
                    </div>
                    <div v-if="o.assignments.length" class="space-y-2">
                        <Link v-for="a in o.assignments" :key="a.id" :href="`/assignments/${a.id}`" class="flex items-center justify-between py-2 border-b border-gray-50 last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded">
                            <span class="text-sm text-gray-700">{{ a.title }}</span>
                            <span class="text-xs font-medium px-2 py-0.5 rounded" :class="statusColors[a.status]">{{ a.status_label }}</span>
                        </Link>
                    </div>
                    <p v-else class="text-sm text-gray-400">Žiadne zadania.</p>
                </div>
            </div>

            <!-- Members -->
            <div class="bg-white rounded-xl border border-gray-200 p-6 h-fit">
                <h2 class="font-semibold text-gray-900 mb-4">Kontakty</h2>
                <div class="space-y-2 mb-4">
                    <div v-for="m in o.members" :key="m.id" class="flex items-center gap-2 py-1.5 border-b border-gray-50 last:border-0">
                        <div class="flex-1">
                            <p class="text-sm font-medium text-gray-800">{{ m.name }}</p>
                            <p class="text-xs text-gray-400">{{ m.email }}</p>
                        </div>
                        <span v-if="m.is_primary" class="text-[11px] font-medium text-indigo-600">Primárny</span>
                        <button v-else-if="canManage" @click="removeMember(m)" class="text-gray-300 hover:text-red-600 text-sm">✕</button>
                    </div>
                </div>
                <form v-if="canManage" @submit.prevent="addMember" class="border-t border-gray-100 pt-3">
                    <label class="block text-xs font-medium text-gray-600 mb-1">Pridať kontakt (e-mail)</label>
                    <input v-model="memberForm.email" type="email" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <p v-if="memberForm.errors.email" class="text-xs text-red-600 mb-2">{{ memberForm.errors.email }}</p>
                    <button type="submit" :disabled="memberForm.processing || !memberForm.email" class="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Pridať</button>
                </form>
            </div>
        </div>

        <!-- Edit modal -->
        <Modal :show="showEdit" @close="showEdit = false" max-width="lg">
            <form @submit.prevent="saveEdit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">Upraviť profil firmy</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov</label>
                        <input v-model="editForm.name" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="editForm.errors.name" class="mt-1 text-xs text-red-600">{{ editForm.errors.name }}</p>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">IČO</label>
                            <input v-model="editForm.ico" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="editForm.errors.ico" class="mt-1 text-xs text-red-600">{{ editForm.errors.ico }}</p>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Sektor</label>
                            <input v-model="editForm.sector" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Web</label>
                        <input v-model="editForm.website" type="url" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Adresa</label>
                            <input v-model="editForm.address" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Mesto</label>
                            <input v-model="editForm.city" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Opis</label>
                        <textarea v-model="editForm.description" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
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
