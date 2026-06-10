<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'

const partners = [
    { name: 'Slovak Telekom',    sector: 'Telekomunikácie',   logo: 'ST',  color: 'bg-pink-100 text-pink-700' },
    { name: 'Dataplex',          sector: 'Cloud & dáta',      logo: 'DP',  color: 'bg-sky-100 text-sky-700' },
    { name: 'Visma',             sector: 'ERP / Softvér',     logo: 'V',   color: 'bg-indigo-100 text-indigo-700' },
    { name: 'Innovatrics',       sector: 'Biometria & AI',    logo: 'IN',  color: 'bg-violet-100 text-violet-700' },
    { name: 'UKF Nitra',         sector: 'Akademická inštit.', logo: 'UKF', color: 'bg-amber-100 text-amber-700' },
    { name: 'SIEA',              sector: 'Štátna agentúra',   logo: 'S',   color: 'bg-emerald-100 text-emerald-700' },
    { name: 'Eset',              sector: 'Kybernetická bezp.', logo: 'E',   color: 'bg-green-100 text-green-700' },
    { name: 'Pixel Federation',  sector: 'Gaming & tech',     logo: 'PF',  color: 'bg-orange-100 text-orange-700' },
]
</script>

<template>
    <PublicLayout>
        <!-- Header -->
        <section class="bg-white py-16 px-4 border-b border-gray-100">
            <div class="max-w-3xl mx-auto text-center">
                <h1 class="text-4xl font-extrabold text-gray-900">Naši partneri</h1>
                <p class="mt-4 text-lg text-gray-500">
                    NTI spolupracuje s poprednými firmami a inštitúciami, ktoré zdieľajú víziu
                    rozvoja technologického ekosystému v Nitrianskom regióne.
                </p>
            </div>
        </section>

        <!-- Partners grid -->
        <section class="py-16 px-4">
            <div class="max-w-5xl mx-auto">
                <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div
                        v-for="p in partners"
                        :key="p.name"
                        class="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow"
                    >
                        <div
                            class="w-16 h-16 rounded-2xl flex items-center justify-center text-lg font-bold mb-4"
                            :class="p.color"
                        >{{ p.logo }}</div>
                        <p class="font-semibold text-gray-900 text-sm">{{ p.name }}</p>
                        <p class="text-xs text-gray-400 mt-1">{{ p.sector }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Become a partner -->
        <section class="bg-indigo-600 py-16 px-4">
            <div class="max-w-2xl mx-auto text-center text-white">
                <h2 class="text-2xl font-bold">Staňte sa partnerom NTI</h2>
                <p class="mt-3 text-indigo-200">
                    Hľadáte technologický talent alebo chcete zadať vývojové zadanie?
                    Partnerstvo s NTI vám otvorí dvere k najlepším študentom v regióne.
                </p>
                <a
                    href="/contact"
                    class="mt-6 inline-block bg-white text-indigo-700 font-semibold px-8 py-3 rounded-lg hover:bg-indigo-50 transition-colors"
                >
                    Kontaktovať nás
                </a>
            </div>
        </section>
    </PublicLayout>
</template>
