<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { Link, usePage } from '@inertiajs/vue3'
import { computed } from 'vue'

interface AppRow {
    id: number; public_id: string; title: string; status: string
    submitted_at: string | null; applicant: string | null; call: string | null
    program_type: string | null; evaluations_count: number
    avg_score: number | null; my_status: string | null
}

const props = defineProps<{
    applications: AppRow[]
    statusLabels: Record<string, string>
    can: { evaluate: boolean; decide: boolean }
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)

const statusColors: Record<string, string> = {
    submitted: 'bg-blue-100 text-blue-700', under_review: 'bg-indigo-100 text-indigo-700',
    supplement_requested: 'bg-amber-100 text-amber-700', approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-600',
}
function formatDate(d: string | null) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' })
}
const pending = computed(() => props.applications.filter(a => ['submitted', 'under_review', 'supplement_requested'].includes(a.status)))
</script>

<template>
    <DashboardLayout>
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Hodnotenie prihlášok</h1>
            <p class="mt-1 text-sm text-gray-500">{{ pending.length }} prihlášok čaká na spracovanie komisiou.</p>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>

        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table class="w-full text-sm">
                <thead>
                    <tr class="border-b border-gray-100 bg-gray-50">
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Projekt</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Uchádzač</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Výzva</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Stav</th>
                        <th class="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Hodnotenia</th>
                        <th class="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Priemer</th>
                        <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Akcia</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                    <tr v-for="a in applications" :key="a.id" class="hover:bg-gray-50 transition-colors">
                        <td class="px-6 py-3.5">
                            <p class="font-medium text-gray-900">{{ a.title }}</p>
                            <span
                                class="inline-block text-[11px] font-semibold px-1.5 py-0.5 rounded mt-0.5"
                                :class="a.program_type === 'program_a' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'"
                            >{{ a.program_type === 'program_a' ? 'Program A' : 'Program B' }}</span>
                        </td>
                        <td class="px-4 py-3.5 text-gray-600">{{ a.applicant }}</td>
                        <td class="px-4 py-3.5 text-gray-500">{{ a.call }}</td>
                        <td class="px-4 py-3.5">
                            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[a.status]">{{ statusLabels[a.status] }}</span>
                        </td>
                        <td class="px-4 py-3.5 text-center">
                            <span class="text-gray-700 font-semibold">{{ a.evaluations_count }}</span>
                            <span v-if="a.my_status === 'completed'" class="ml-1 text-green-600" title="Vy ste už hodnotili">✓</span>
                        </td>
                        <td class="px-4 py-3.5 text-center">
                            <span v-if="a.avg_score !== null" class="font-semibold" :class="a.avg_score >= 50 ? 'text-green-600' : 'text-gray-700'">{{ a.avg_score }}</span>
                            <span v-else class="text-gray-300">—</span>
                        </td>
                        <td class="px-6 py-3.5 text-right">
                            <Link :href="`/evaluations/${a.id}`" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">Otvoriť</Link>
                        </td>
                    </tr>
                    <tr v-if="!applications.length">
                        <td colspan="7" class="px-6 py-12 text-center text-sm text-gray-400">Žiadne prihlášky na hodnotenie.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </DashboardLayout>
</template>
