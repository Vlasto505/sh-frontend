<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'
</script>

<template>
    <PublicLayout>
        <!-- Hero -->
        <section class="bg-gradient-to-br from-emerald-700 to-emerald-500 text-white py-20 px-4">
            <div class="max-w-4xl mx-auto text-center">
                <span class="inline-block bg-white/20 text-white text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full mb-4">Program B</span>
                <h1 class="text-4xl sm:text-5xl font-extrabold leading-tight">Firemné zadanie.<br>Študentský tím.</h1>
                <p class="mt-6 text-lg text-emerald-100 max-w-2xl mx-auto">
                    Spárovanie reálnych firemných zadaní s najlepšími študentskými tímami.
                    Prax, odmena a zmluva — nie len diplom.
                </p>
                <div class="mt-8 flex justify-center gap-4">
                    <a href="/register" class="bg-white text-emerald-700 font-semibold px-8 py-3 rounded-lg hover:bg-emerald-50 transition-colors">
                        Chcem riešiť zadanie
                    </a>
                    <a href="/contact" class="border border-white/60 text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition-colors">
                        Som firma
                    </a>
                </div>
            </div>
        </section>

        <!-- For whom -->
        <section class="py-16 px-4">
            <div class="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
                <div class="bg-white rounded-2xl border border-gray-200 p-8">
                    <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center mb-5">
                        <svg class="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5zm0 7l-7-3.89V8.11L12 12l7-3.89V17.1L12 21z"/></svg>
                    </div>
                    <h2 class="text-xl font-bold text-gray-900 mb-3">Pre študentov</h2>
                    <ul class="space-y-3 text-sm text-gray-600">
                        <li class="flex gap-2"><span class="text-emerald-500 font-bold mt-0.5">✓</span> Reálne firemné zadanie do portfólia</li>
                        <li class="flex gap-2"><span class="text-emerald-500 font-bold mt-0.5">✓</span> Finančná odmena za dokončený projekt</li>
                        <li class="flex gap-2"><span class="text-emerald-500 font-bold mt-0.5">✓</span> Product Owner z firmy ako stakeholder</li>
                        <li class="flex gap-2"><span class="text-emerald-500 font-bold mt-0.5">✓</span> Mentoring od odborníka z odvetvia</li>
                        <li class="flex gap-2"><span class="text-emerald-500 font-bold mt-0.5">✓</span> Možnosť pracovnej ponuky po skončení</li>
                    </ul>
                </div>
                <div class="bg-white rounded-2xl border border-gray-200 p-8">
                    <div class="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center mb-5">
                        <svg class="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                    </div>
                    <h2 class="text-xl font-bold text-gray-900 mb-3">Pre firmy</h2>
                    <ul class="space-y-3 text-sm text-gray-600">
                        <li class="flex gap-2"><span class="text-indigo-500 font-bold mt-0.5">✓</span> Riešenie reálneho tech problému</li>
                        <li class="flex gap-2"><span class="text-indigo-500 font-bold mt-0.5">✓</span> Prístup k talentom pred trhom práce</li>
                        <li class="flex gap-2"><span class="text-indigo-500 font-bold mt-0.5">✓</span> NTI zabezpečuje výber a manažment tímu</li>
                        <li class="flex gap-2"><span class="text-indigo-500 font-bold mt-0.5">✓</span> Nízke náklady v porovnaní s agentúrou</li>
                        <li class="flex gap-2"><span class="text-indigo-500 font-bold mt-0.5">✓</span> Employer branding na technickej škole</li>
                    </ul>
                </div>
            </div>
        </section>

        <!-- Process -->
        <section class="bg-gray-50 py-16 px-4">
            <div class="max-w-4xl mx-auto">
                <h2 class="text-2xl font-bold text-gray-900 text-center mb-12">Ako to funguje</h2>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div v-for="(s, i) in process" :key="i" class="text-center">
                        <div class="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-lg font-bold mx-auto mb-3">{{ i + 1 }}</div>
                        <h3 class="text-sm font-semibold text-gray-900">{{ s.title }}</h3>
                        <p class="mt-1 text-xs text-gray-500">{{ s.desc }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- CTA -->
        <section class="py-16 px-4">
            <div class="max-w-2xl mx-auto text-center">
                <h2 class="text-2xl font-bold text-gray-900">Pridaj sa k Programme B</h2>
                <p class="mt-3 text-gray-500">Ďalšie kolo štartuje na jeseň 2026. Zaregistruj sa a my ti dáme vedieť.</p>
                <a href="/register" class="mt-6 inline-block bg-emerald-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-emerald-700 transition-colors">Zaregistrovať sa</a>
            </div>
        </section>
    </PublicLayout>
</template>

<script lang="ts">
const process = [
    { title: 'Firma zadá brief', desc: 'Popis problému, tech stack, termín a odmena.' },
    { title: 'NTI vyberie tím', desc: 'Matching podľa zručností a záujmu.' },
    { title: 'Sprint & vývoj', desc: '12–16 týždňov s týždennými check-inmi.' },
    { title: 'Odovzdanie', desc: 'Demo Day, kód, dokumentácia, odmena.' },
]
</script>
