<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { Link, router } from '@inertiajs/vue3'

interface Notif { id: string; message: string; title: string; url: string | null; read: boolean; created_at: string }
defineProps<{
    notifications: {
        data: Notif[]; current_page: number; last_page: number
        prev_page_url: string | null; next_page_url: string | null; total: number
    }
}>()

function open(n: Notif) {
    if (!n.read) router.post(`/notifications/${n.id}/read`, {}, { preserveScroll: true, preserveState: false })
    if (n.url) router.visit(n.url)
}
function markAllRead() {
    router.post('/notifications/read-all', {}, { preserveScroll: true })
}
function fmt(d: string) {
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">Notifikácie</h1>
                <p class="mt-1 text-sm text-gray-500">Celkovo {{ notifications.total }} notifikácií</p>
            </div>
            <button @click="markAllRead" class="text-sm font-medium text-indigo-600 hover:text-indigo-800">Označiť všetky ako prečítané</button>
        </div>

        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <button
                v-for="n in notifications.data" :key="n.id" @click="open(n)"
                class="w-full text-left px-6 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 flex gap-3"
            >
                <span class="mt-1.5 w-2 h-2 rounded-full shrink-0" :class="n.read ? 'bg-gray-200' : 'bg-indigo-500'"></span>
                <div class="flex-1">
                    <p class="text-sm text-gray-800" :class="{ 'font-semibold': !n.read }">{{ n.message }}</p>
                    <p class="text-xs text-gray-400 mt-0.5">{{ fmt(n.created_at) }}</p>
                </div>
                <span v-if="n.url" class="text-xs text-indigo-600 self-center">Otvoriť →</span>
            </button>
            <p v-if="!notifications.data.length" class="px-6 py-16 text-center text-sm text-gray-400">Žiadne notifikácie.</p>

            <div v-if="notifications.last_page > 1" class="px-6 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>Strana {{ notifications.current_page }} z {{ notifications.last_page }}</span>
                <div class="flex gap-2">
                    <Link v-if="notifications.prev_page_url" :href="notifications.prev_page_url" class="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50">‹ Predch.</Link>
                    <Link v-if="notifications.next_page_url" :href="notifications.next_page_url" class="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50">Ďalej ›</Link>
                </div>
            </div>
        </div>
    </DashboardLayout>
</template>
