<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { Link, usePage } from '@inertiajs/vue3'
import { computed } from 'vue'

interface Project {
    id: number; title: string; applicant: string | null; call: string | null
    program_type: string | null; mentor: string | null
    milestones_count: number; completed_count: number
}

const props = defineProps<{ projects: Project[]; role: string }>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)

const heading = computed(() => props.role === 'student' ? 'Moje projekty'
    : props.role === 'mentor' ? 'Moje mentorované projekty' : 'Projekty')
</script>

<template>
    <DashboardLayout>
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">{{ heading }}</h1>
            <p class="mt-1 text-sm text-gray-500">Schválené projekty, ich mentori a míľniky.</p>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>

        <div v-if="projects.length" class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
                v-for="p in projects" :key="p.id" :href="`/projects/${p.id}`"
                class="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition-shadow block"
            >
                <div class="flex items-start justify-between gap-3 mb-3">
                    <div>
                        <p class="font-semibold text-gray-900">{{ p.title }}</p>
                        <p class="text-xs text-gray-400 mt-0.5">{{ p.applicant }} · {{ p.call }}</p>
                    </div>
                    <span class="shrink-0 text-[11px] font-semibold px-1.5 py-0.5 rounded" :class="p.program_type === 'program_a' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'">
                        {{ p.program_type === 'program_a' ? 'Program A' : 'Program B' }}
                    </span>
                </div>

                <div class="flex items-center gap-2 text-sm mb-3">
                    <span class="text-gray-400">Mentor:</span>
                    <span v-if="p.mentor" class="font-medium text-gray-700">{{ p.mentor }}</span>
                    <span v-else class="text-amber-600 text-xs font-medium">nepriradený</span>
                </div>

                <div>
                    <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
                        <span>Míľniky</span>
                        <span>{{ p.completed_count }}/{{ p.milestones_count }}</span>
                    </div>
                    <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div class="h-full bg-indigo-500 rounded-full" :style="{ width: p.milestones_count ? `${(p.completed_count / p.milestones_count) * 100}%` : '0%' }"></div>
                    </div>
                </div>
            </Link>
        </div>
        <div v-else class="bg-white rounded-xl border border-gray-200 py-16 text-center text-sm text-gray-400">
            Zatiaľ žiadne schválené projekty.
        </div>
    </DashboardLayout>
</template>
