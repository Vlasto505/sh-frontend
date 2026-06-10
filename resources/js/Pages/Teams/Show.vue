<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface Member { id: number; name: string; email: string; role: string; is_leader: boolean }
const props = defineProps<{
    team: {
        id: number; name: string; program_type: string | null; description: string | null
        leader: { id: number; name: string }
        members: Member[]
    }
    isLeader: boolean
    minTeamHint: number
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const belowMin = computed(() => props.team.members.length < props.minTeamHint)

// Add member
const memberForm = useForm({ email: '' })
function addMember() {
    memberForm.post(`/teams/${props.team.id}/members`, {
        preserveScroll: true,
        onSuccess: () => memberForm.reset(),
    })
}
function removeMember(m: Member) {
    if (!confirm(`Odstrániť ${m.name} z tímu?`)) return
    router.delete(`/teams/${props.team.id}/members/${m.id}`, { preserveScroll: true })
}
function leaveTeam() {
    if (!confirm('Naozaj chcete opustiť tím?')) return
    router.post(`/teams/${props.team.id}/leave`, {}, { preserveScroll: true })
}
function deleteTeam() {
    if (!confirm(`Naozaj zrušiť tím „${props.team.name}“?`)) return
    router.delete(`/teams/${props.team.id}`, {})
}

// Edit team
const showEdit = ref(false)
const editForm = useForm({ name: props.team.name, description: props.team.description ?? '' })
function saveEdit() {
    editForm.put(`/teams/${props.team.id}`, { preserveScroll: true, onSuccess: () => { showEdit.value = false } })
}
</script>

<template>
    <DashboardLayout>
        <Link href="/teams" class="text-sm text-gray-400 hover:text-gray-600">← Späť na tímy</Link>

        <div class="mt-3 mb-6 flex items-start justify-between gap-4">
            <div>
                <div class="flex items-center gap-3">
                    <h1 class="text-2xl font-bold text-gray-900">{{ team.name }}</h1>
                    <span class="text-[11px] font-semibold px-1.5 py-0.5 rounded" :class="team.program_type === 'A' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'">Program {{ team.program_type }}</span>
                </div>
                <p v-if="team.description" class="mt-1 text-sm text-gray-500">{{ team.description }}</p>
            </div>
            <div v-if="isLeader" class="flex gap-2 shrink-0">
                <button @click="showEdit = true" class="text-xs font-medium text-indigo-600 hover:text-indigo-800 px-3 py-1.5">Upraviť</button>
                <button @click="deleteTeam" class="text-xs font-medium text-red-500 hover:text-red-700 px-3 py-1.5">Zrušiť tím</button>
            </div>
            <button v-else @click="leaveTeam" class="text-xs font-medium text-red-500 hover:text-red-700 px-3 py-1.5 shrink-0">Opustiť tím</button>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <div v-if="belowMin" class="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
            Odporúčaná minimálna veľkosť tímu pre tento program je {{ minTeamHint }} členov (aktuálne {{ team.members.length }}).
        </div>

        <div class="bg-white rounded-xl border border-gray-200 p-6 max-w-2xl">
            <h2 class="font-semibold text-gray-900 mb-4">Členovia tímu ({{ team.members.length }})</h2>
            <div class="space-y-2 mb-4">
                <div v-for="m in team.members" :key="m.id" class="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                    <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">{{ m.name.slice(0, 2).toUpperCase() }}</div>
                    <div class="flex-1">
                        <p class="text-sm font-medium text-gray-800">{{ m.name }}</p>
                        <p class="text-xs text-gray-400">{{ m.email }}</p>
                    </div>
                    <span v-if="m.is_leader" class="text-xs font-medium text-indigo-600">Vedúci</span>
                    <button v-else-if="isLeader" @click="removeMember(m)" class="text-gray-300 hover:text-red-600 text-sm">✕</button>
                </div>
            </div>

            <form v-if="isLeader" @submit.prevent="addMember" class="border-t border-gray-100 pt-4">
                <label class="block text-xs font-medium text-gray-600 mb-1">Pridať člena (e-mail registrovaného používateľa)</label>
                <div class="flex gap-2">
                    <input v-model="memberForm.email" type="email" placeholder="student@nti.sk" class="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <button type="submit" :disabled="memberForm.processing || !memberForm.email" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Pridať</button>
                </div>
                <p v-if="memberForm.errors.email" class="mt-1 text-xs text-red-600">{{ memberForm.errors.email }}</p>
            </form>
        </div>

        <!-- Edit modal -->
        <Modal :show="showEdit" @close="showEdit = false" max-width="lg">
            <form @submit.prevent="saveEdit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">Upraviť tím</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov</label>
                        <input v-model="editForm.name" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="editForm.errors.name" class="mt-1 text-xs text-red-600">{{ editForm.errors.name }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Popis</label>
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
