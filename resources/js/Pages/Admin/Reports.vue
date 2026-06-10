<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { computed, ref } from 'vue'

interface Opt { value: string; label: string }
const props = defineProps<{
    stats: {
        applications_total: number; approved: number; pending: number; open_calls: number
        active_programs: number; users_total: number; mentors: number
        program_a: number; program_b: number
        by_status: { label: string; count: number }[]
    }
    filters: { statuses: Opt[]; programTypes: Opt[] }
}>()

const statCards = computed(() => [
    { label: 'Prihlášky spolu', value: props.stats.applications_total, color: 'text-indigo-600' },
    { label: 'Schválené', value: props.stats.approved, color: 'text-green-600' },
    { label: 'Čaká na hodnotenie', value: props.stats.pending, color: 'text-amber-600' },
    { label: 'Otvorené výzvy', value: props.stats.open_calls, color: 'text-blue-600' },
    { label: 'Aktívne programy', value: props.stats.active_programs, color: 'text-gray-700' },
    { label: 'Používatelia', value: props.stats.users_total, color: 'text-gray-700' },
])

const maxStatus = computed(() => Math.max(1, ...props.stats.by_status.map(s => s.count)))

// ---- Export filters ----
const status = ref('')
const programType = ref('')

function appsUrl(format: string) {
    const p = new URLSearchParams({ format })
    if (status.value) p.set('status', status.value)
    if (programType.value) p.set('program_type', programType.value)
    return `/admin/reports/export/applications?${p.toString()}`
}
function usersUrl(format: string) {
    return `/admin/reports/export/users?format=${format}`
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Správy a exporty</h1>
            <p class="mt-1 text-sm text-gray-500">Prehľad štatistík platformy a export dát do CSV / XLSX.</p>
        </div>

        <!-- Stat cards -->
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div v-for="c in statCards" :key="c.label" class="bg-white rounded-xl border border-gray-200 p-5">
                <p class="text-2xl font-bold" :class="c.color">{{ c.value }}</p>
                <p class="text-xs text-gray-500 mt-1">{{ c.label }}</p>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Status breakdown -->
            <div class="bg-white rounded-xl border border-gray-200 p-6">
                <h2 class="font-semibold text-gray-900 mb-4">Prihlášky podľa stavu</h2>
                <div class="space-y-2.5">
                    <div v-for="s in stats.by_status" :key="s.label">
                        <div class="flex items-center justify-between text-xs mb-1">
                            <span class="text-gray-600">{{ s.label }}</span>
                            <span class="font-semibold text-gray-700">{{ s.count }}</span>
                        </div>
                        <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div class="h-full bg-indigo-500 rounded-full" :style="{ width: `${(s.count / maxStatus) * 100}%` }"></div>
                        </div>
                    </div>
                </div>
                <div class="mt-5 pt-4 border-t border-gray-100 flex justify-between text-sm">
                    <span class="text-gray-500">Program A: <span class="font-semibold text-gray-800">{{ stats.program_a }}</span></span>
                    <span class="text-gray-500">Program B: <span class="font-semibold text-gray-800">{{ stats.program_b }}</span></span>
                </div>
            </div>

            <!-- Exports -->
            <div class="lg:col-span-2 space-y-5">
                <!-- Applications export -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-1">Export prihlášok</h2>
                    <p class="text-xs text-gray-400 mb-4">Voliteľne filtruj podľa stavu a programu.</p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Stav</label>
                            <select v-model="status" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                <option value="">Všetky stavy</option>
                                <option v-for="s in filters.statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Program</label>
                            <select v-model="programType" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                <option value="">Všetky programy</option>
                                <option v-for="p in filters.programTypes" :key="p.value" :value="p.value">{{ p.label }}</option>
                            </select>
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <a :href="appsUrl('csv')" class="inline-flex items-center gap-1.5 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors">
                            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                            CSV
                        </a>
                        <a :href="appsUrl('xlsx')" class="inline-flex items-center gap-1.5 text-sm font-medium bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors">
                            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                            Excel (XLSX)
                        </a>
                    </div>
                </div>

                <!-- Users export -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-1">Export používateľov</h2>
                    <p class="text-xs text-gray-400 mb-4">Všetci používatelia s rolami a typom účtu.</p>
                    <div class="flex gap-2">
                        <a :href="usersUrl('csv')" class="inline-flex items-center gap-1.5 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors">CSV</a>
                        <a :href="usersUrl('xlsx')" class="inline-flex items-center gap-1.5 text-sm font-medium bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors">Excel (XLSX)</a>
                    </div>
                </div>
            </div>
        </div>
    </DashboardLayout>
</template>
