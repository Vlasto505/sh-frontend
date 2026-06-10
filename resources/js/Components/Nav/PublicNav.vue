<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3'
import { computed } from 'vue'

const page = usePage<any>()
const user = computed(() => page.props.auth?.user ?? null)

const navLinks = [
    { label: 'Domov',     href: '/' },
    { label: 'Program A', href: '/program-a' },
    { label: 'Program B', href: '/program-b' },
    { label: 'Partneri',  href: '/partners' },
    { label: 'Novinky',   href: '/news' },
    { label: 'O nás',     href: '/about' },
    { label: 'Kontakt',   href: '/contact' },
]
</script>

<template>
    <nav class="bg-white border-b border-gray-100 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
            <Link href="/" class="text-xl font-bold text-indigo-700 tracking-tight">NTI</Link>

            <div class="hidden md:flex items-center gap-6">
                <Link
                    v-for="link in navLinks"
                    :key="link.href"
                    :href="link.href"
                    class="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                >
                    {{ link.label }}
                </Link>
            </div>

            <!-- Logged in: show dashboard link -->
            <div v-if="user" class="flex items-center gap-3">
                <span class="hidden sm:inline text-sm text-gray-500">{{ user.name }}</span>
                <Link
                    href="/dashboard"
                    class="text-sm bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
                >
                    Do aplikácie
                </Link>
            </div>

            <!-- Guest: show login / register -->
            <div v-else class="flex items-center gap-3">
                <Link href="/login" class="text-sm text-gray-600 hover:text-indigo-600">
                    Prihlásiť sa
                </Link>
                <Link
                    href="/register"
                    class="text-sm bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
                >
                    Registrácia
                </Link>
            </div>
        </div>
    </nav>
</template>
