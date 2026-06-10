<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { useForm } from '@inertiajs/vue3'

const props = defineProps<{
    programs: any[]
    openCalls: any[]
}>()

function formatDate(d: string | null) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' })
}

function daysLeft(d: string | null): number | null {
    if (!d) return null
    return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)
}

const applyForm = useForm({ call_id: 0 })
function apply(callId: number) {
    applyForm.call_id = callId
    applyForm.post('/applications', { preserveScroll: true })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-8">
            <h1 class="text-2xl font-bold text-gray-900">Výzvy a programy</h1>
            <p class="mt-1 text-sm text-gray-500">Prezeraj aktuálne otvorené výzvy a podaj svoju žiadosť.</p>
        </div>

        <!-- Open calls highlight -->
        <div v-if="openCalls.length" class="mb-10">
            <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-4">Otvorené výzvy</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div
                    v-for="call in openCalls"
                    :key="call.id"
                    class="bg-white rounded-xl border border-indigo-200 p-6 hover:shadow-md transition-shadow"
                >
                    <div class="flex items-start justify-between gap-4">
                        <div>
                            <span
                                class="inline-block text-xs font-semibold px-2 py-0.5 rounded-full mb-2"
                                :class="call.program?.type === 'program_a'
                                    ? 'bg-indigo-100 text-indigo-700'
                                    : 'bg-emerald-100 text-emerald-700'"
                            >{{ call.program?.type === 'program_a' ? 'Program A' : 'Program B' }}</span>
                            <h3 class="font-semibold text-gray-900">{{ call.title }}</h3>
                            <p class="text-xs text-gray-400 mt-0.5">{{ call.program?.title }}</p>
                        </div>
                        <div class="text-right shrink-0">
                            <p class="text-xs text-gray-400">Uzávierka</p>
                            <p class="text-sm font-semibold text-gray-700">{{ formatDate(call.closes_at) }}</p>
                            <p
                                v-if="daysLeft(call.closes_at) !== null"
                                class="text-xs mt-0.5"
                                :class="daysLeft(call.closes_at)! <= 7 ? 'text-red-500 font-semibold' : 'text-gray-400'"
                            >
                                {{ daysLeft(call.closes_at) }} dní
                            </p>
                        </div>
                    </div>
                    <p v-if="call.description" class="mt-3 text-sm text-gray-500 line-clamp-2">{{ call.description }}</p>
                    <div class="mt-4 flex items-center justify-between">
                        <span class="text-xs text-gray-400">
                            Tím: {{ call.min_team_size }}–{{ call.max_team_size }} členov
                        </span>
                        <button
                            @click="apply(call.id)"
                            :disabled="applyForm.processing"
                            class="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                        >
                            Podať žiadosť
                            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- No open calls -->
        <div v-else class="mb-10 bg-amber-50 border border-amber-200 rounded-xl p-8 text-center">
            <svg class="w-10 h-10 text-amber-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <p class="text-sm font-semibold text-amber-800">Momentálne nie sú otvorené žiadne výzvy.</p>
            <p class="text-xs text-amber-600 mt-1">Nové výzvy sa otvárajú každý semester. Zaregistruj sa a dostaneš upozornenie.</p>
        </div>

        <!-- Programs overview -->
        <div>
            <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-4">Programy NTI</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div
                    v-for="program in programs"
                    :key="program.id"
                    class="bg-white rounded-xl border border-gray-200 p-6"
                >
                    <div class="flex items-center gap-3 mb-4">
                        <div
                            class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                            :class="program.type === 'program_a' ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white'"
                        >{{ program.type === 'program_a' ? 'A' : 'B' }}</div>
                        <div>
                            <h3 class="font-semibold text-gray-900">{{ program.title }}</h3>
                            <p class="text-xs text-gray-400">{{ program.calls?.length ?? 0 }} výziev</p>
                        </div>
                    </div>
                    <p class="text-sm text-gray-500 line-clamp-3">{{ program.description }}</p>
                    <a
                        :href="program.type === 'program_a' ? '/program-a' : '/program-b'"
                        class="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800"
                    >Zistiť viac →</a>
                </div>

                <!-- Placeholder if no programs -->
                <div v-if="!programs.length" class="col-span-2 text-center py-12 text-gray-400 text-sm">
                    Zatiaľ nie sú k dispozícii žiadne programy.
                </div>
            </div>
        </div>
    </DashboardLayout>
</template>
