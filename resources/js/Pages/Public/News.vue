<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'
import { Head, Link } from '@inertiajs/vue3'

interface Article { title: string; slug: string; excerpt: string | null; cover_image_url: string | null; published_at: string | null }
defineProps<{
    articles: { data: Article[]; current_page: number; last_page: number; prev_page_url: string | null; next_page_url: string | null }
}>()

function fmt(d: string | null) {
    return d ? new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'long', year: 'numeric' }) : ''
}
</script>

<template>
    <Head title="Novinky" />
    <PublicLayout>
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 class="text-3xl font-bold text-gray-900 mb-2">Novinky</h1>
            <p class="text-sm text-gray-500 mb-8">Aktuality z Nitrianskeho technologického inkubátora.</p>

            <div v-if="articles.data.length" class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link v-for="a in articles.data" :key="a.slug" :href="`/news/${a.slug}`" class="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow block">
                    <div v-if="a.cover_image_url" class="h-40 bg-gray-100">
                        <img :src="a.cover_image_url" :alt="a.title" class="w-full h-full object-cover" />
                    </div>
                    <div class="p-5">
                        <p class="text-xs text-indigo-600 font-medium mb-1">{{ fmt(a.published_at) }}</p>
                        <h2 class="font-semibold text-gray-900 mb-1">{{ a.title }}</h2>
                        <p v-if="a.excerpt" class="text-sm text-gray-500 line-clamp-3">{{ a.excerpt }}</p>
                    </div>
                </Link>
            </div>
            <div v-else class="bg-white rounded-xl border border-gray-200 py-16 text-center text-sm text-gray-400">
                Zatiaľ neboli publikované žiadne novinky.
            </div>

            <div v-if="articles.last_page > 1" class="mt-8 flex justify-center gap-2 text-sm">
                <Link v-if="articles.prev_page_url" :href="articles.prev_page_url" class="px-4 py-2 rounded border border-gray-200 bg-white hover:bg-gray-50">‹ Predchádzajúce</Link>
                <Link v-if="articles.next_page_url" :href="articles.next_page_url" class="px-4 py-2 rounded border border-gray-200 bg-white hover:bg-gray-50">Ďalšie ›</Link>
            </div>
        </div>
    </PublicLayout>
</template>
