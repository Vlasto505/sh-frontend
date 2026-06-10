<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'

const values = [
    { title: 'Inovácia',     desc: 'Podporujeme odvahu skúšať nové riešenia a nebáť sa zlyhania.',            icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { title: 'Spolupráca',   desc: 'Prepájame študentov, firmy, akademikov a investorov do jednej siete.',     icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { title: 'Reálny dopad', desc: 'Meriame úspech podľa reálnych produktov a pracovných miest, nie papierov.', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
]

const team = [
    { name: 'Ing. Marek Novák', role: 'Riaditeľ NTI',      initials: 'MN', color: 'bg-indigo-100 text-indigo-700' },
    { name: 'Mgr. Jana Kováčová', role: 'Programová manažérka', initials: 'JK', color: 'bg-emerald-100 text-emerald-700' },
    { name: 'Bc. Peter Horváth',  role: 'Community & PR',   initials: 'PH', color: 'bg-violet-100 text-violet-700' },
]
</script>

<template>
    <PublicLayout>
        <!-- Hero -->
        <section class="bg-white py-20 px-4 border-b border-gray-100">
            <div class="max-w-4xl mx-auto">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div>
                        <span class="text-xs font-semibold text-indigo-600 uppercase tracking-widest">O nás</span>
                        <h1 class="mt-3 text-4xl font-extrabold text-gray-900 leading-tight">
                            Budujeme technologickú budúcnosť Nitry
                        </h1>
                        <p class="mt-5 text-gray-500 leading-relaxed">
                            Nitriansky technologický inkubátor (NTI) je nezisková organizácia
                            prepájajúca akademický svet s priemyslom. Vznikla v roku 2021 s cieľom
                            udržať talent v regióne a pomáhať najlepším nápadom stať sa reálnymi produktmi.
                        </p>
                        <div class="mt-8 flex gap-8">
                            <div>
                                <p class="text-3xl font-extrabold text-indigo-600">48+</p>
                                <p class="text-xs text-gray-500 mt-0.5">Inkubovaných projektov</p>
                            </div>
                            <div>
                                <p class="text-3xl font-extrabold text-indigo-600">12</p>
                                <p class="text-xs text-gray-500 mt-0.5">Firemných partnerov</p>
                            </div>
                            <div>
                                <p class="text-3xl font-extrabold text-indigo-600">3</p>
                                <p class="text-xs text-gray-500 mt-0.5">Roky skúseností</p>
                            </div>
                        </div>
                    </div>
                    <div class="bg-indigo-50 rounded-3xl p-10 flex items-center justify-center">
                        <div class="text-center">
                            <div class="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center mx-auto mb-4">
                                <svg class="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                            </div>
                            <p class="text-2xl font-bold text-indigo-700">NTI</p>
                            <p class="text-sm text-indigo-400 mt-1">Nitriansky technologický inkubátor</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Values -->
        <section class="py-16 px-4 bg-gray-50">
            <div class="max-w-5xl mx-auto">
                <h2 class="text-2xl font-bold text-gray-900 text-center mb-12">Naše hodnoty</h2>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div v-for="v in values" :key="v.title" class="bg-white rounded-2xl border border-gray-200 p-6">
                        <div class="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center mb-4">
                            <svg class="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="v.icon"/>
                            </svg>
                        </div>
                        <h3 class="font-semibold text-gray-900 mb-2">{{ v.title }}</h3>
                        <p class="text-sm text-gray-500">{{ v.desc }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Team -->
        <section class="py-16 px-4">
            <div class="max-w-4xl mx-auto">
                <h2 class="text-2xl font-bold text-gray-900 text-center mb-12">Tím NTI</h2>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-8">
                    <div v-for="member in team" :key="member.name" class="text-center">
                        <div
                            class="w-20 h-20 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4"
                            :class="member.color"
                        >{{ member.initials }}</div>
                        <p class="font-semibold text-gray-900">{{ member.name }}</p>
                        <p class="text-sm text-gray-500 mt-0.5">{{ member.role }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Mission CTA -->
        <section class="bg-indigo-600 py-16 px-4">
            <div class="max-w-2xl mx-auto text-center text-white">
                <h2 class="text-2xl font-bold">Pridaj sa k nám</h2>
                <p class="mt-3 text-indigo-200">Či si študent s nápadom, firma hľadajúca talent, alebo odborník ochotný mentorizovať — v NTI je pre teba miesto.</p>
                <a href="/register" class="mt-6 inline-block bg-white text-indigo-700 font-semibold px-8 py-3 rounded-lg hover:bg-indigo-50 transition-colors">Začať teraz</a>
            </div>
        </section>
    </PublicLayout>
</template>
