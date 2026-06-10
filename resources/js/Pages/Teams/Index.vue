<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface TeamRow {
    id: number; name: string; program_type: string | null; description: string | null
    leader: string | null; members_count: number; is_leader: boolean
}

defineProps<{ teams: TeamRow[] }>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)

const showModal = ref(false)
const form = useForm({ name: '', program_type: 'A', description: '' })

function openCreate() {
    form.reset(); form.clearErrors()
    form.program_type = 'A'
    showModal.value = true
}
function submit() {
    form.post('/teams', { onSuccess: () => { showModal.value = false } })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">Moje tímy</h1>
                <p class="mt-1 text-sm text-gray-500">Zakladaj tímy a pozývaj členov pre podanie prihlášky za tím.</p>
            </div>
            <button @click="openCreate" class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                Vytvoriť tím
            </button>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>

        <div v-if="teams.length" class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link v-for="t in teams" :key="t.id" :href="`/teams/${t.id}`" class="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition-shadow block">
                <div class="flex items-start justify-between gap-3 mb-3">
                    <div>
                        <p class="font-semibold text-gray-900">{{ t.name }}</p>
                        <p class="text-xs text-gray-400 mt-0.5">Vedúci: {{ t.leader }}</p>
                    </div>
                    <span class="shrink-0 text-[11px] font-semibold px-1.5 py-0.5 rounded" :class="t.program_type === 'A' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'">
                        Program {{ t.program_type }}
                    </span>
                </div>
                <p v-if="t.description" class="text-sm text-gray-500 line-clamp-2 mb-3">{{ t.description }}</p>
                <div class="flex items-center justify-between text-xs">
                    <span class="text-gray-400">{{ t.members_count }} členov</span>
                    <span v-if="t.is_leader" class="text-indigo-600 font-medium">Ste vedúci</span>
                </div>
            </Link>
        </div>
        <div v-else class="bg-white rounded-xl border border-gray-200 py-16 text-center text-sm text-gray-400">
            Zatiaľ nemáte žiadne tímy. Vytvorte prvý kliknutím na tlačidlo vyššie.
        </div>

        <!-- Create modal -->
        <Modal :show="showModal" @close="showModal = false" max-width="lg">
            <form @submit.prevent="submit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">Nový tím</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov tímu</label>
                        <input v-model="form.name" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.name" class="mt-1 text-xs text-red-600">{{ form.errors.name }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Program</label>
                        <select v-model="form.program_type" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option value="A">Program A – vlastný nápad</option>
                            <option value="B">Program B – firemné zadanie</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Popis <span class="text-gray-400">(voliteľné)</span></label>
                        <textarea v-model="form.description" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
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
