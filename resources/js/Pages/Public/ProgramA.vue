<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'
</script>

<template>
    <PublicLayout>
        <!-- Hero -->
        <section class="bg-gradient-to-br from-indigo-700 to-indigo-500 text-white py-20 px-4">
            <div class="max-w-4xl mx-auto text-center">
                <span class="inline-block bg-white/20 text-white text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full mb-4">Program A</span>
                <h1 class="text-4xl sm:text-5xl font-extrabold leading-tight">Vlastný nápad.<br>Naša podpora.</h1>
                <p class="mt-6 text-lg text-indigo-100 max-w-2xl mx-auto">
                    Grantová inkubácia pre inovatívne nápady smerujúce k startupu alebo produktu.
                    Získaj financovanie, mentoring a zázemie NTI.
                </p>
                <a href="/register" class="mt-8 inline-block bg-white text-indigo-700 font-semibold px-8 py-3 rounded-lg hover:bg-indigo-50 transition-colors">
                    Podať prihlášku
                </a>
            </div>
        </section>

        <!-- What you get -->
        <section class="py-16 px-4">
            <div class="max-w-5xl mx-auto">
                <h2 class="text-2xl font-bold text-gray-900 text-center mb-12">Čo získaš v Programme A</h2>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div class="text-center">
                        <div class="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                            <svg class="w-7 h-7 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        </div>
                        <h3 class="font-semibold text-gray-900 mb-2">Grant až 5 000 €</h3>
                        <p class="text-sm text-gray-500">Finančná podpora na rozbeh projektu — vybavenie, licencie, prototyp.</p>
                    </div>
                    <div class="text-center">
                        <div class="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                            <svg class="w-7 h-7 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        </div>
                        <h3 class="font-semibold text-gray-900 mb-2">Dedikovaný mentor</h3>
                        <p class="text-sm text-gray-500">Skúsený odborník z praxe ťa sprevádza celým inkubačným procesom.</p>
                    </div>
                    <div class="text-center">
                        <div class="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                            <svg class="w-7 h-7 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                        </div>
                        <h3 class="font-semibold text-gray-900 mb-2">Priestor & infraštruktúra</h3>
                        <p class="text-sm text-gray-500">Prístup do coworkingu NTI, meeting roomov a laboratórií v Nitre.</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Timeline -->
        <section class="bg-white py-16 px-4">
            <div class="max-w-3xl mx-auto">
                <h2 class="text-2xl font-bold text-gray-900 text-center mb-12">Ako prebieha inkubácia</h2>
                <div class="space-y-8">
                    <div v-for="(step, i) in steps" :key="i" class="flex gap-5">
                        <div class="flex flex-col items-center">
                            <div class="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold shrink-0">{{ i + 1 }}</div>
                            <div v-if="i < steps.length - 1" class="w-px flex-1 bg-indigo-100 mt-2"></div>
                        </div>
                        <div class="pb-8">
                            <h3 class="font-semibold text-gray-900">{{ step.title }}</h3>
                            <p class="mt-1 text-sm text-gray-500">{{ step.desc }}</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- CTA -->
        <section class="py-16 px-4 bg-indigo-50">
            <div class="max-w-2xl mx-auto text-center">
                <h2 class="text-2xl font-bold text-gray-900">Máš nápad? Začni ešte dnes.</h2>
                <p class="mt-3 text-gray-500">Registrácia zaberie menej ako 2 minúty. Výzvy sa otvárajú každý semester.</p>
                <div class="mt-6 flex justify-center gap-3">
                    <a href="/register" class="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors">Zaregistrovať sa</a>
                    <a href="/contact" class="border border-indigo-300 text-indigo-600 px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-50 transition-colors">Mám otázku</a>
                </div>
            </div>
        </section>
    </PublicLayout>
</template>

<script lang="ts">
const steps = [
    { title: 'Registrácia & podanie žiadosti', desc: 'Vyplníš online formulár, popíšeš problém, riešenie a trh. Prílohy (pitch deck, MVP) vítané.' },
    { title: 'Hodnotenie komisiou', desc: 'Panel odborníkov vyhodnotí potenciál, inovatívnosť a tímovú pripravenosť. Výsledky do 3 týždňov.' },
    { title: 'Podpis zmluvy & kickoff', desc: 'Po schválení podpíšeme inkubačnú zmluvu, pridelíme mentora a nastavíme míľniky.' },
    { title: 'Aktívna inkubácia (6 mesiacov)', desc: 'Pravidelné stretnutia s mentorom, workshopy, prístup do priestorov a čerpanie grantu.' },
    { title: 'Demo Day & ukončenie', desc: 'Prezentácia výsledkov pred investormi a partnermi. Možnosť pokračovania v akcelerátore.' },
]
</script>
