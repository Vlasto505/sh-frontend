<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'
</script>

<template>
    <PublicLayout>
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
            <h1 class="text-5xl font-extrabold text-gray-900 leading-tight">
                Nitriansky technologický inkubátor
            </h1>
            <p class="mt-6 text-xl text-gray-500 max-w-2xl mx-auto">
                We accelerate student innovation and connect companies with exceptional tech teams.
            </p>
            <div class="mt-10 flex justify-center gap-4">
                <a
                    href="/register"
                    class="bg-indigo-600 text-white px-6 py-3 rounded-md text-sm font-medium hover:bg-indigo-700 transition"
                >
                    Apply as Student
                </a>
                <a
                    href="/register"
                    class="border border-indigo-600 text-indigo-600 px-6 py-3 rounded-md text-sm font-medium hover:bg-indigo-50 transition"
                >
                    Join as Company
                </a>
            </div>
        </section>

        <section class="bg-white py-16">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    <div>
                        <div class="text-4xl font-bold text-indigo-600">A</div>
                        <h3 class="mt-2 text-lg font-semibold text-gray-900">Program A</h3>
                        <p class="mt-2 text-sm text-gray-500">
                            Grant incubation for your own innovative idea. Funding + mentoring,
                            goal: startup or product.
                        </p>
                    </div>
                    <div>
                        <div class="text-4xl font-bold text-indigo-600">B</div>
                        <h3 class="mt-2 text-lg font-semibold text-gray-900">Program B</h3>
                        <p class="mt-2 text-sm text-gray-500">
                            Live practice on real company assignments. Practice + reward + Product Owner,
                            goal: contract software.
                        </p>
                    </div>
                    <div>
                        <div class="text-4xl font-bold text-indigo-600">∞</div>
                        <h3 class="mt-2 text-lg font-semibold text-gray-900">Community</h3>
                        <p class="mt-2 text-sm text-gray-500">
                            Alumni network, success stories, and regional tech ecosystem connections.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    </PublicLayout>
</template>
