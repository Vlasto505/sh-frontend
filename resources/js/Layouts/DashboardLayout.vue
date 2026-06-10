<script setup lang="ts">
import DashboardNav from '@/Components/Nav/DashboardNav.vue'
</script>

<template>
    <div class="min-h-screen bg-gray-50">
        <DashboardNav />
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <slot />
        </main>
    </div>
</template>
