<script setup lang="ts">
import { Link, router, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'
import type { User } from '@/types'

const page  = usePage()
const user  = computed(() => page.props.auth?.user as User | null)
const roles = computed(() => (page.props.auth?.roles ?? []) as string[])
const open  = ref(false)

const logout = () => router.post('/logout')

// ---- Notifications ----
interface Notif { id: string; message: string; url: string | null; read: boolean; created_at: string }
const notifOpen = ref(false)
const notifications = computed(() => (page.props.notifications as { unread: number; recent: Notif[] } | null) ?? { unread: 0, recent: [] })

function openNotif(n: Notif) {
    notifOpen.value = false
    if (!n.read) router.post(`/notifications/${n.id}/read`, {}, { preserveScroll: true, preserveState: false })
    if (n.url) router.visit(n.url)
}
function markAllRead() {
    router.post('/notifications/read-all', {}, { preserveScroll: true })
}
function notifTime(d: string) {
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

const navItems = computed(() => {
    const r = roles.value
    const isStaff = r.some(x => ['admin', 'super_admin'].includes(x))
    const isMentor = r.includes('mentor')
    const isCompany = r.some(x => ['company_contact', 'company_product_owner'].includes(x))
    const isEditor = r.includes('editor')

    const items: { label: string; href: string }[] = [
        { label: 'Dashboard', href: '/dashboard' },
    ]
    if (isStaff) {
        items.push({ label: 'Používatelia', href: '/admin/users' })
        items.push({ label: 'Programy',     href: '/admin/programs' })
        items.push({ label: 'Výzvy',        href: '/admin/calls' })
        items.push({ label: 'Hodnotenie',   href: '/evaluations' })
        items.push({ label: 'Projekty',     href: '/projects' })
        items.push({ label: 'Firmy',        href: '/organizations' })
        items.push({ label: 'Backlog',      href: '/assignments' })
        items.push({ label: 'Oznámenia',    href: '/admin/broadcasts' })
        items.push({ label: 'Obsah',        href: '/content' })
        items.push({ label: 'Správy',       href: '/admin/reports' })
    }
    if (isEditor && !isStaff) {
        items.push({ label: 'Obsah', href: '/content' })
    }
    if (r.includes('evaluator') && !isStaff) {
        items.push({ label: 'Hodnotenie', href: '/evaluations' })
    }
    if (isMentor && !isStaff) {
        items.push({ label: 'Projekty', href: '/projects' })
    }
    if (isCompany && !isStaff) {
        items.push({ label: 'Moja firma', href: '/organizations' })
        items.push({ label: 'Zadania', href: '/assignments' })
    }
    if (!isStaff && !isMentor && !isCompany && !isEditor) {
        items.push({ label: 'Výzvy', href: '/programs' })
        items.push({ label: 'Moje prihlášky', href: '/applications' })
        items.push({ label: 'Tímy', href: '/teams' })
        items.push({ label: 'Moje projekty', href: '/projects' })
        items.push({ label: 'Profil študenta', href: '/student-profile' })
    }
    return items
})

const initials = computed(() => {
    const name = user.value?.name ?? ''
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
})
</script>

<template>
    <nav class="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-16">

                <!-- Logo -->
                <Link href="/dashboard" class="flex items-center gap-2.5 shrink-0">
                    <div class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                        <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                        </svg>
                    </div>
                    <span class="font-bold text-gray-900 text-sm tracking-tight">NTI Platforma</span>
                </Link>

                <!-- Nav links -->
                <div class="hidden md:flex items-center gap-0.5">
                    <Link
                        v-for="item in navItems"
                        :key="item.href"
                        :href="item.href"
                        class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
                        :class="page.url.startsWith(item.href)
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'"
                    >
                        {{ item.label }}
                    </Link>
                </div>

                <!-- Right: notifications + user menu -->
                <div class="flex items-center gap-1">

                    <!-- Notification bell -->
                    <div class="relative">
                        <button @click="notifOpen = !notifOpen" class="relative p-2 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Notifikácie">
                            <svg class="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                            </svg>
                            <span v-if="notifications.unread" class="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{{ notifications.unread > 9 ? '9+' : notifications.unread }}</span>
                        </button>

                        <transition
                            enter-active-class="transition ease-out duration-100" enter-from-class="opacity-0 scale-95" enter-to-class="opacity-100 scale-100"
                            leave-active-class="transition ease-in duration-75" leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95"
                        >
                            <div v-if="notifOpen" class="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
                                <div class="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
                                    <p class="text-sm font-semibold text-gray-800">Notifikácie</p>
                                    <button v-if="notifications.unread" @click="markAllRead" class="text-xs text-indigo-600 hover:text-indigo-800">Označiť prečítané</button>
                                </div>
                                <div class="max-h-80 overflow-y-auto">
                                    <button
                                        v-for="n in notifications.recent" :key="n.id" @click="openNotif(n)"
                                        class="w-full text-left px-4 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 flex gap-2"
                                    >
                                        <span class="mt-1.5 w-2 h-2 rounded-full shrink-0" :class="n.read ? 'bg-transparent' : 'bg-indigo-500'"></span>
                                        <div>
                                            <p class="text-sm text-gray-700" :class="{ 'font-medium': !n.read }">{{ n.message }}</p>
                                            <p class="text-xs text-gray-400 mt-0.5">{{ notifTime(n.created_at) }}</p>
                                        </div>
                                    </button>
                                    <p v-if="!notifications.recent.length" class="px-4 py-8 text-center text-sm text-gray-400">Žiadne notifikácie.</p>
                                </div>
                                <Link href="/notifications" @click="notifOpen = false" class="block text-center text-xs text-indigo-600 hover:text-indigo-800 py-2.5 border-t border-gray-100">Zobraziť všetky</Link>
                            </div>
                        </transition>
                    </div>

                    <!-- User menu -->
                    <div class="relative">
                    <button
                        @click="open = !open"
                        class="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-gray-100 transition-colors"
                    >
                        <div class="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                            {{ initials }}
                        </div>
                        <div class="hidden sm:block text-left">
                            <p class="text-sm font-semibold text-gray-800 leading-none">{{ user?.name }}</p>
                            <p class="text-xs text-gray-400 mt-0.5 capitalize">{{ user?.account_type }}</p>
                        </div>
                        <svg class="w-4 h-4 text-gray-400 hidden sm:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                        </svg>
                    </button>

                    <transition
                        enter-active-class="transition ease-out duration-100"
                        enter-from-class="opacity-0 scale-95"
                        enter-to-class="opacity-100 scale-100"
                        leave-active-class="transition ease-in duration-75"
                        leave-from-class="opacity-100 scale-100"
                        leave-to-class="opacity-0 scale-95"
                    >
                        <div
                            v-if="open"
                            class="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50"
                        >
                            <div class="px-4 py-2.5 border-b border-gray-100">
                                <p class="text-xs font-semibold text-gray-800">{{ user?.name }}</p>
                                <p class="text-xs text-gray-400 truncate">{{ user?.email }}</p>
                            </div>
                            <Link
                                href="/profile"
                                class="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                @click="open = false"
                            >
                                <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                                </svg>
                                Môj profil
                            </Link>
                            <Link
                                href="/"
                                class="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                @click="open = false"
                            >
                                <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                                </svg>
                                Domovská stránka
                            </Link>
                            <button
                                @click="logout"
                                class="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                            >
                                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                                </svg>
                                Odhlásiť sa
                            </button>
                        </div>
                    </transition>
                    </div>
                </div>

            </div>
        </div>
    </nav>
</template>
