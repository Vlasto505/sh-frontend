<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'
import { Head, Link } from '@inertiajs/vue3'

const props = defineProps<{
    article: {
        title: string; excerpt: string | null; body: string | null; cover_image_url: string | null
        published_at: string | null; meta_title: string; meta_description: string | null
    }
}>()

function fmt(d: string | null) {
    return d ? new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'long', year: 'numeric' }) : ''
}
</script>

<template>
    <Head>
        <title>{{ article.meta_title }}</title>
        <meta v-if="article.meta_description" name="description" :content="article.meta_description" />
        <meta property="og:title" :content="article.meta_title" />
        <meta v-if="article.cover_image_url" property="og:image" :content="article.cover_image_url" />
    </Head>
    <PublicLayout>
        <article class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Link href="/news" class="text-sm text-gray-400 hover:text-gray-600">← Späť na novinky</Link>

            <p class="mt-4 text-xs text-indigo-600 font-medium">{{ fmt(article.published_at) }}</p>
            <h1 class="text-3xl font-bold text-gray-900 mt-1 mb-4">{{ article.title }}</h1>
            <p v-if="article.excerpt" class="text-lg text-gray-500 mb-6">{{ article.excerpt }}</p>

            <img v-if="article.cover_image_url" :src="article.cover_image_url" :alt="article.title" class="w-full rounded-xl mb-8" />

            <div class="prose prose-indigo max-w-none text-gray-700 whitespace-pre-line">{{ article.body }}</div>
        </article>
    </PublicLayout>
</template>
