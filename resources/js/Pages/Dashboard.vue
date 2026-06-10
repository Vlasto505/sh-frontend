<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { usePage } from '@inertiajs/vue3'
import { computed } from 'vue'
import type { User } from '@/types'

const page = usePage()
const user = computed(() => page.props.auth.user as User)

const props = defineProps<{
    dashboardType: 'admin' | 'student' | 'mentor'
    stats?: Record<string, number>
    recentApplications?: any[]
    recentUsers?: any[]
    myApplications?: any[]
    openCalls?: any[]
    team?: any
    mentorships?: any[]
}>()

const statusColors: Record<string, string> = {
    draft:                'bg-gray-100 text-gray-600',
    submitted:            'bg-blue-100 text-blue-700',
    under_review:         'bg-yellow-100 text-yellow-700',
    supplement_requested: 'bg-orange-100 text-orange-700',
    approved:             'bg-green-100 text-green-700',
    rejected:             'bg-red-100 text-red-700',
    withdrawn:            'bg-gray-100 text-gray-500',
}

const statusLabel: Record<string, string> = {
    draft:                'Koncept',
    submitted:            'Odoslaná',
    under_review:         'V hodnotení',
    supplement_requested: 'Doplnenie',
    approved:             'Schválená',
    rejected:             'Zamietnutá',
    withdrawn:            'Stiahnutá',
}

function formatDate(d: string | null): string {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' })
}

function timeAgo(d: string): string {
    const diff = Date.now() - new Date(d).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `pred ${mins} min`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `pred ${hrs} h`
    return `pred ${Math.floor(hrs / 24)} d`
}
</script>

<template>
    <DashboardLayout>

        <!-- ADMIN -->
        <template v-if="dashboardType === 'admin'">
            <div class="mb-8">
                <h1 class="text-2xl font-bold text-gray-900">Správcovský panel</h1>
                <p class="mt-1 text-sm text-gray-500">Prehľad platformy a najnovšia aktivita.</p>
            </div>

            <!-- Stat cards -->
            <div class="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                <div class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
                    <div class="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    </div>
                    <div>
                        <p class="text-xs font-medium text-gray-500 uppercase tracking-wide">Používatelia</p>
                        <p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats?.total_users ?? 0 }}</p>
                    </div>
                </div>
                <div class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
                    <div class="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    </div>
                    <div>
                        <p class="text-xs font-medium text-gray-500 uppercase tracking-wide">Aktívne programy</p>
                        <p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats?.active_programs ?? 0 }}</p>
                    </div>
                </div>
                <div class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
                    <div class="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    </div>
                    <div>
                        <p class="text-xs font-medium text-gray-500 uppercase tracking-wide">Otvorené výzvy</p>
                        <p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats?.open_calls ?? 0 }}</p>
                    </div>
                </div>
                <div class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
                    <div class="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    </div>
                    <div>
                        <p class="text-xs font-medium text-gray-500 uppercase tracking-wide">Čakajú na hodnotenie</p>
                        <p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats?.pending_apps ?? 0 }}</p>
                    </div>
                </div>
                <div class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
                    <div class="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
                    </div>
                    <div>
                        <p class="text-xs font-medium text-gray-500 uppercase tracking-wide">Celkovo žiadostí</p>
                        <p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats?.total_apps ?? 0 }}</p>
                    </div>
                </div>
                <div class="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
                    <div class="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                    </div>
                    <div>
                        <p class="text-xs font-medium text-gray-500 uppercase tracking-wide">Schválených</p>
                        <p class="text-2xl font-bold text-gray-900 mt-0.5">{{ stats?.approved_apps ?? 0 }}</p>
                    </div>
                </div>
            </div>

            <!-- Two-column layout -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Recent applications -->
                <div class="lg:col-span-2 bg-white rounded-xl border border-gray-200">
                    <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 class="font-semibold text-gray-800">Najnovšie žiadosti</h2>
                        <span class="text-xs text-gray-400">Posledných 8</span>
                    </div>
                    <div v-if="recentApplications?.length" class="divide-y divide-gray-50">
                        <div
                            v-for="app in recentApplications"
                            :key="app.id"
                            class="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
                        >
                            <div class="min-w-0">
                                <p class="text-sm font-medium text-gray-900 truncate">{{ app.title }}</p>
                                <p class="text-xs text-gray-400 mt-0.5">{{ app.user?.name }} · {{ app.call?.title }}</p>
                            </div>
                            <div class="flex items-center gap-3 shrink-0">
                                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusColors[app.status]">
                                    {{ statusLabel[app.status] ?? app.status }}
                                </span>
                                <span class="text-xs text-gray-300">{{ timeAgo(app.created_at) }}</span>
                            </div>
                        </div>
                    </div>
                    <div v-else class="px-6 py-12 text-center text-sm text-gray-400">Žiadne žiadosti.</div>
                </div>

                <!-- Recent users + quick actions -->
                <div class="bg-white rounded-xl border border-gray-200">
                    <div class="px-6 py-4 border-b border-gray-100">
                        <h2 class="font-semibold text-gray-800">Noví používatelia</h2>
                    </div>
                    <div v-if="recentUsers?.length" class="divide-y divide-gray-50">
                        <div v-for="u in recentUsers" :key="u.id" class="px-6 py-3.5 flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">
                                {{ u.name.charAt(0).toUpperCase() }}
                            </div>
                            <div class="min-w-0">
                                <p class="text-sm font-medium text-gray-900 truncate">{{ u.name }}</p>
                                <p class="text-xs text-gray-400 truncate">{{ u.email }}</p>
                            </div>
                            <span class="ml-auto shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium" :class="u.is_active ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'">
                                {{ u.is_active ? 'aktívny' : 'neakt.' }}
                            </span>
                        </div>
                    </div>
                    <div v-else class="px-6 py-8 text-center text-sm text-gray-400">Žiadni používatelia.</div>
                    <div class="px-6 py-4 border-t border-gray-100 space-y-2">
                        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Rýchle akcie</p>
                        <a href="/admin/users" class="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                            Spravovať používateľov
                        </a>
                        <a href="/admin/programs" class="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                            Nový program
                        </a>
                        <a href="/admin/reports" class="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                            Správy &amp; exporty
                        </a>
                    </div>
                </div>
            </div>
        </template>

        <!-- STUDENT -->
        <template v-else-if="dashboardType === 'student'">
            <div class="mb-8 flex items-start justify-between gap-4">
                <div>
                    <h1 class="text-2xl font-bold text-gray-900">Vitaj, {{ user.name }}</h1>
                    <p class="mt-1 text-sm text-gray-500">Tu nájdeš prehľad svojich žiadostí a aktuálnych výziev.</p>
                </div>
                <a href="/programs" class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shrink-0">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                    Podať žiadosť
                </a>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- My applications -->
                <div class="lg:col-span-2 bg-white rounded-xl border border-gray-200">
                    <div class="px-6 py-4 border-b border-gray-100">
                        <h2 class="font-semibold text-gray-800">Moje žiadosti</h2>
                    </div>
                    <div v-if="myApplications?.length" class="divide-y divide-gray-50">
                        <div v-for="app in myApplications" :key="app.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
                            <div class="flex items-start justify-between gap-4">
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold text-gray-900">{{ app.title }}</p>
                                    <p class="text-xs text-gray-400 mt-0.5">
                                        {{ app.call?.title }}<span v-if="app.call?.program"> · {{ app.call.program.title }}</span>
                                    </p>
                                </div>
                                <span class="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold" :class="statusColors[app.status]">
                                    {{ statusLabel[app.status] ?? app.status }}
                                </span>
                            </div>
                            <div class="mt-2 flex items-center gap-4 text-xs text-gray-400">
                                <span>Vytvorená: {{ formatDate(app.created_at) }}</span>
                                <span v-if="app.submitted_at">Odoslaná: {{ formatDate(app.submitted_at) }}</span>
                            </div>
                        </div>
                    </div>
                    <div v-else class="px-6 py-16 text-center">
                        <svg class="w-12 h-12 text-gray-200 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
                        <p class="text-sm text-gray-400">Zatiaľ nemáš žiadne žiadosti.</p>
                        <a href="/programs" class="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800">Prezerať výzvy →</a>
                    </div>
                </div>

                <!-- Right column -->
                <div class="space-y-6">
                    <div class="bg-white rounded-xl border border-gray-200">
                        <div class="px-6 py-4 border-b border-gray-100">
                            <h2 class="font-semibold text-gray-800">Môj tím</h2>
                        </div>
                        <div v-if="team" class="px-6 py-4">
                            <p class="text-sm font-medium text-gray-900">{{ team.name }}</p>
                            <p class="text-xs text-gray-400 mt-0.5">Vedúci: {{ team.leader?.name }}</p>
                            <div class="mt-3 flex flex-wrap gap-2">
                                <span v-for="m in team.members" :key="m.id" class="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">{{ m.name }}</span>
                            </div>
                        </div>
                        <div v-else class="px-6 py-6 text-center">
                            <p class="text-sm text-gray-400">Nie si v žiadnom tíme.</p>
                            <a href="/teams/create" class="mt-2 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800">Vytvoriť tím →</a>
                        </div>
                    </div>

                    <div class="bg-white rounded-xl border border-gray-200">
                        <div class="px-6 py-4 border-b border-gray-100">
                            <h2 class="font-semibold text-gray-800">Otvorené výzvy</h2>
                        </div>
                        <div v-if="openCalls?.length" class="divide-y divide-gray-50">
                            <div v-for="call in openCalls" :key="call.id" class="px-6 py-3.5">
                                <p class="text-sm font-medium text-gray-900">{{ call.title }}</p>
                                <p class="text-xs text-gray-400 mt-0.5">{{ call.program?.title }} · uzávierka {{ formatDate(call.closes_at) }}</p>
                            </div>
                        </div>
                        <div v-else class="px-6 py-6 text-center text-sm text-gray-400">Momentálne nie sú otvorené výzvy.</div>
                    </div>
                </div>
            </div>
        </template>

        <!-- MENTOR -->
        <template v-else-if="dashboardType === 'mentor'">
            <div class="mb-8">
                <h1 class="text-2xl font-bold text-gray-900">Vitaj, {{ user.name }}</h1>
                <p class="mt-1 text-sm text-gray-500">Prehľad tvojich aktívnych mentoringov.</p>
            </div>
            <div class="bg-white rounded-xl border border-gray-200">
                <div class="px-6 py-4 border-b border-gray-100">
                    <h2 class="font-semibold text-gray-800">Aktívne mentoringy</h2>
                </div>
                <div v-if="mentorships?.length" class="divide-y divide-gray-50">
                    <div v-for="m in mentorships" :key="m.id" class="px-6 py-4">
                        <p class="text-sm font-semibold text-gray-900">{{ m.application?.title }}</p>
                        <p class="text-xs text-gray-400 mt-0.5">{{ m.application?.user?.name }} · {{ m.application?.user?.email }}</p>
                        <span class="mt-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Aktívny</span>
                    </div>
                </div>
                <div v-else class="px-6 py-16 text-center text-sm text-gray-400">Nemáš priradené žiadne mentoringy.</div>
            </div>
        </template>

    </DashboardLayout>
</template>
