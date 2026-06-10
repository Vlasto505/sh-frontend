<script setup lang="ts">
import PublicNav from '@/Components/Nav/PublicNav.vue'
</script>

<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <PublicNav />
        <main class="flex-1">
            <slot />
        </main>
        <footer class="bg-white border-t border-gray-100 text-center text-xs text-gray-400 py-6">
            © {{ new Date().getFullYear() }} Nitriansky technologický inkubátor
        </footer>
    </div>
</template>
