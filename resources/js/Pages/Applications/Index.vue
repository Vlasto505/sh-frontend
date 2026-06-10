<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed } from 'vue'

interface AppRow {
    id: number; public_id: string; title: string; status: string
    submitted_at: string | null
    call?: { id: number; title: string; program?: { title: string; type: string } }
}
interface OpenCall {
    id: number; title: string; closes_at: string | null
    min_team_size: number; max_team_size: number
    program?: { title: string; type: string }
}

const props = defineProps<{ applications: AppRow[]; openCalls: OpenCall[] }>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600',
    submitted: 'bg-blue-100 text-blue-700',
    under_review: 'bg-indigo-100 text-indigo-700',
    supplement_requested: 'bg-amber-100 text-amber-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-600',
    withdrawn: 'bg-gray-100 text-gray-400',
}
const statusLabels: Record<string, string> = {
    draft: 'Koncept', submitted: 'Podané', under_review: 'V hodnotení',
    supplement_requested: 'Vyžiadané doplnenie', approved: 'Schválené',
    rejected: 'Zamietnuté', withdrawn: 'Stiahnuté',
}

function isEditable(status: string) {
    return status === 'draft' || status === 'supplement_requested'
}
function formatDate(d: string | null) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' })
}

const applyForm = useForm({ call_id: 0 })
function apply(callId: number) {
    applyForm.call_id = callId
    applyForm.post('/applications', { preserveScroll: true })
}
function withdraw(a: AppRow) {
    if (!confirm(`Naozaj stiahnuť prihlášku „${a.title}“?`)) return
    router.post(`/applications/${a.id}/withdraw`, {}, { preserveScroll: true })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Moje prihlášky</h1>
            <p class="mt-1 text-sm text-gray-500">Podávaj a spravuj svoje prihlášky do programov.</p>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <!-- My applications -->
        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden mb-10">
            <table class="w-full text-sm">
                <thead>
                    <tr class="border-b border-gray-100 bg-gray-50">
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Projekt</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Výzva</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Stav</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Podané</th>
                        <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Akcie</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                    <tr v-for="a in applications" :key="a.id" class="hover:bg-gray-50 transition-colors">
                        <td class="px-6 py-3.5">
                            <p class="font-medium text-gray-900">{{ a.title }}</p>
                            <p class="text-xs text-gray-400 font-mono">{{ a.public_id?.slice(0, 12) }}</p>
                        </td>
                        <td class="px-4 py-3.5 text-gray-600">{{ a.call?.title }}</td>
                        <td class="px-4 py-3.5">
                            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[a.status]">{{ statusLabels[a.status] }}</span>
                        </td>
                        <td class="px-4 py-3.5 text-xs text-gray-400">{{ formatDate(a.submitted_at) }}</td>
                        <td class="px-6 py-3.5">
                            <div class="flex items-center justify-end gap-3">
                                <Link :href="`/applications/${a.id}`" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">
                                    {{ isEditable(a.status) ? 'Pokračovať' : 'Zobraziť' }}
                                </Link>
                                <button v-if="a.status !== 'withdrawn' && a.status !== 'approved' && a.status !== 'rejected'" @click="withdraw(a)" class="text-xs font-medium text-red-500 hover:text-red-700">Stiahnuť</button>
                            </div>
                        </td>
                    </tr>
                    <tr v-if="!applications.length">
                        <td colspan="5" class="px-6 py-12 text-center text-sm text-gray-400">Zatiaľ nemáte žiadne prihlášky. Vyberte si výzvu nižšie.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Open calls -->
        <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-4">Otvorené výzvy</h2>
        <div v-if="openCalls.length" class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div v-for="call in openCalls" :key="call.id" class="bg-white rounded-xl border border-indigo-200 p-6">
                <span
                    class="inline-block text-xs font-semibold px-2 py-0.5 rounded-full mb-2"
                    :class="call.program?.type === 'program_a' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'"
                >{{ call.program?.type === 'program_a' ? 'Program A' : 'Program B' }}</span>
                <h3 class="font-semibold text-gray-900">{{ call.title }}</h3>
                <p class="text-xs text-gray-400 mt-0.5">{{ call.program?.title }}</p>
                <div class="mt-3 flex items-center justify-between">
                    <span class="text-xs text-gray-400">Uzávierka {{ formatDate(call.closes_at) }} · tím {{ call.min_team_size }}–{{ call.max_team_size }}</span>
                    <button
                        @click="apply(call.id)"
                        :disabled="applyForm.processing"
                        class="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >Podať žiadosť</button>
                </div>
            </div>
        </div>
        <div v-else class="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center text-sm text-amber-700">
            Momentálne nie sú otvorené žiadne výzvy.
        </div>
    </DashboardLayout>
</template>
