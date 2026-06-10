<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed } from 'vue'

interface Milestone { id: number; title: string; description: string | null; due_at: string | null; is_completed: boolean; completed_at: string | null }
interface Consultation { id: number; summary: string; met_at: string | null; author: string | null }
interface MentorOpt { id: number; name: string }

const props = defineProps<{
    project: {
        id: number; public_id: string; title: string; description: string | null; status: string
        applicant: { name: string | null; email: string | null }
        call: { title: string; program: { title: string; type: string } }
    }
    mentor: { id: number; name: string } | null
    milestones: Milestone[]
    consultations: Consultation[]
    mentors: MentorOpt[]
    can: { assignMentor: boolean; manage: boolean }
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)

function fmtDate(d: string | null) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' })
}
const progress = computed(() => {
    if (!props.milestones.length) return 0
    return Math.round((props.milestones.filter(m => m.is_completed).length / props.milestones.length) * 100)
})

// ---- Mentor assignment ----
const mentorForm = useForm({ mentor_id: props.mentor?.id ?? 0 })
function assignMentor() {
    if (!mentorForm.mentor_id) return
    mentorForm.post(`/projects/${props.project.id}/assign-mentor`, { preserveScroll: true })
}

// ---- Milestones ----
const milestoneForm = useForm({ title: '', description: '', due_at: '' })
function addMilestone() {
    milestoneForm.post(`/projects/${props.project.id}/milestones`, {
        preserveScroll: true,
        onSuccess: () => milestoneForm.reset(),
    })
}
function toggleMilestone(m: Milestone) {
    router.put(`/projects/${props.project.id}/milestones/${m.id}`, {
        title: m.title, description: m.description, due_at: m.due_at, is_completed: !m.is_completed,
    }, { preserveScroll: true })
}
function deleteMilestone(m: Milestone) {
    if (!confirm(`Odstrániť míľnik „${m.title}“?`)) return
    router.delete(`/projects/${props.project.id}/milestones/${m.id}`, { preserveScroll: true })
}

// ---- Consultations ----
const consultForm = useForm({ summary: '', met_at: '' })
function addConsultation() {
    consultForm.post(`/projects/${props.project.id}/consultations`, {
        preserveScroll: true,
        onSuccess: () => consultForm.reset(),
    })
}
</script>

<template>
    <DashboardLayout>
        <Link href="/projects" class="text-sm text-gray-400 hover:text-gray-600">← Späť na projekty</Link>

        <div class="mt-3 mb-6">
            <div class="flex items-center gap-3">
                <h1 class="text-2xl font-bold text-gray-900">{{ project.title }}</h1>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Schválený projekt</span>
            </div>
            <p class="mt-1 text-sm text-gray-500">{{ project.applicant.name }} · výzva „{{ project.call.title }}“</p>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 space-y-6">
                <!-- Milestones -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="font-semibold text-gray-900">Míľniky</h2>
                        <span class="text-xs text-gray-400">{{ progress }}% hotovo</span>
                    </div>
                    <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-4">
                        <div class="h-full bg-indigo-500 rounded-full transition-all" :style="{ width: `${progress}%` }"></div>
                    </div>

                    <div v-if="milestones.length" class="space-y-2 mb-4">
                        <div v-for="m in milestones" :key="m.id" class="flex items-start gap-3 rounded-lg border border-gray-100 p-3">
                            <input type="checkbox" :checked="m.is_completed" :disabled="!can.manage" @change="toggleMilestone(m)" class="mt-0.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50" />
                            <div class="flex-1">
                                <p class="text-sm font-medium" :class="m.is_completed ? 'text-gray-400 line-through' : 'text-gray-800'">{{ m.title }}</p>
                                <p v-if="m.description" class="text-xs text-gray-400 mt-0.5">{{ m.description }}</p>
                                <p v-if="m.due_at" class="text-xs text-gray-400 mt-0.5">Termín: {{ fmtDate(m.due_at) }}</p>
                            </div>
                            <button v-if="can.manage" @click="deleteMilestone(m)" class="text-gray-300 hover:text-red-600 text-xs">✕</button>
                        </div>
                    </div>
                    <p v-else class="text-sm text-gray-400 mb-4">Zatiaľ žiadne míľniky.</p>

                    <!-- Add milestone -->
                    <form v-if="can.manage" @submit.prevent="addMilestone" class="border-t border-gray-100 pt-4 space-y-2">
                        <div class="flex gap-2">
                            <input v-model="milestoneForm.title" type="text" placeholder="Názov míľnika" class="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <input v-model="milestoneForm.due_at" type="date" class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <button type="submit" :disabled="milestoneForm.processing || !milestoneForm.title" class="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Pridať</button>
                        </div>
                        <p v-if="milestoneForm.errors.title" class="text-xs text-red-600">{{ milestoneForm.errors.title }}</p>
                    </form>
                </div>

                <!-- Consultations -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-4">Záznamy z konzultácií</h2>

                    <div v-if="consultations.length" class="space-y-3 mb-4">
                        <div v-for="c in consultations" :key="c.id" class="border-l-2 border-indigo-200 pl-3 py-1">
                            <div class="flex items-center justify-between">
                                <p class="text-xs font-medium text-gray-600">{{ c.author }}</p>
                                <p class="text-xs text-gray-400">{{ fmtDate(c.met_at) }}</p>
                            </div>
                            <p class="text-sm text-gray-700 mt-0.5 whitespace-pre-line">{{ c.summary }}</p>
                        </div>
                    </div>
                    <p v-else class="text-sm text-gray-400 mb-4">Zatiaľ žiadne záznamy.</p>

                    <form v-if="can.manage" @submit.prevent="addConsultation" class="border-t border-gray-100 pt-4 space-y-2">
                        <textarea v-model="consultForm.summary" rows="2" placeholder="Zápis z konzultácie..." class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                        <div class="flex items-center gap-2">
                            <input v-model="consultForm.met_at" type="date" class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <button type="submit" :disabled="consultForm.processing || !consultForm.summary" class="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50 ml-auto">Pridať záznam</button>
                        </div>
                        <p v-if="consultForm.errors.summary" class="text-xs text-red-600">{{ consultForm.errors.summary }}</p>
                    </form>
                </div>
            </div>

            <!-- Sidebar -->
            <div class="space-y-6">
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-3">Mentor</h3>
                    <div v-if="mentor" class="flex items-center gap-2 mb-3">
                        <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">{{ mentor.name.slice(0, 2).toUpperCase() }}</div>
                        <span class="text-sm font-medium text-gray-700">{{ mentor.name }}</span>
                    </div>
                    <p v-else class="text-sm text-amber-600 mb-3">Mentor zatiaľ nie je pridelený.</p>

                    <div v-if="can.assignMentor" class="border-t border-gray-100 pt-3">
                        <label class="block text-xs font-medium text-gray-600 mb-1">{{ mentor ? 'Zmeniť mentora' : 'Prideliť mentora' }}</label>
                        <select v-model.number="mentorForm.mentor_id" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option :value="0" disabled>— vyberte mentora —</option>
                            <option v-for="m in mentors" :key="m.id" :value="m.id">{{ m.name }}</option>
                        </select>
                        <button @click="assignMentor" :disabled="mentorForm.processing || !mentorForm.mentor_id" class="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Prideliť</button>
                        <p v-if="!mentors.length" class="text-xs text-gray-400 mt-2">Žiadni používatelia s rolou mentor.</p>
                    </div>
                </div>

                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-3 text-sm">Informácie</h3>
                    <dl class="space-y-2 text-xs">
                        <div class="flex justify-between"><dt class="text-gray-400">Identifikátor</dt><dd class="font-mono text-gray-600">{{ project.public_id?.slice(0, 12) }}</dd></div>
                        <div class="flex justify-between"><dt class="text-gray-400">Program</dt><dd class="text-gray-700">{{ project.call.program.type === 'program_a' ? 'Program A' : 'Program B' }}</dd></div>
                        <div class="flex justify-between"><dt class="text-gray-400">Uchádzač</dt><dd class="text-gray-700">{{ project.applicant.email }}</dd></div>
                    </dl>
                </div>
            </div>
        </div>
    </DashboardLayout>
</template>
