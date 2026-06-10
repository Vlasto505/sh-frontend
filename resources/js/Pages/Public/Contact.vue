<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'
import { ref, reactive } from 'vue'

const form = reactive({ name: '', email: '', subject: '', message: '' })
const sent = ref(false)
const sending = ref(false)

async function submit() {
    sending.value = true
    await new Promise(r => setTimeout(r, 800))
    sent.value = true
    sending.value = false
}
</script>

<template>
    <PublicLayout>
        <!-- Header -->
        <section class="bg-white py-16 px-4 border-b border-gray-100">
            <div class="max-w-3xl mx-auto text-center">
                <h1 class="text-4xl font-extrabold text-gray-900">Kontaktujte nás</h1>
                <p class="mt-4 text-lg text-gray-500">Máte otázku k programom, partnerstvu alebo inkubácii? Ozvite sa nám.</p>
            </div>
        </section>

        <section class="py-16 px-4">
            <div class="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">

                <!-- Info -->
                <div class="space-y-8">
                    <div>
                        <div class="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center mb-3">
                            <svg class="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        </div>
                        <h3 class="font-semibold text-gray-900 text-sm">Adresa</h3>
                        <p class="text-sm text-gray-500 mt-1">Akademická 4, 949 01 Nitra<br>Budova Technologického centra</p>
                    </div>
                    <div>
                        <div class="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center mb-3">
                            <svg class="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                        </div>
                        <h3 class="font-semibold text-gray-900 text-sm">Email</h3>
                        <p class="text-sm text-gray-500 mt-1">info@nti.sk<br>partneri@nti.sk</p>
                    </div>
                    <div>
                        <div class="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center mb-3">
                            <svg class="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        </div>
                        <h3 class="font-semibold text-gray-900 text-sm">Otváracie hodiny</h3>
                        <p class="text-sm text-gray-500 mt-1">Pondelok – Piatok<br>8:00 – 17:00</p>
                    </div>
                </div>

                <!-- Form -->
                <div class="md:col-span-2">
                    <div v-if="sent" class="bg-green-50 border border-green-200 rounded-2xl p-10 text-center">
                        <svg class="w-12 h-12 text-green-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        <h3 class="text-lg font-semibold text-gray-900">Správa odoslaná!</h3>
                        <p class="text-sm text-gray-500 mt-2">Ozveme sa vám do 2 pracovných dní.</p>
                    </div>

                    <form v-else @submit.prevent="submit" class="bg-white rounded-2xl border border-gray-200 p-8 space-y-5">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label class="block text-xs font-semibold text-gray-700 mb-1.5">Meno a priezvisko</label>
                                <input v-model="form.name" required type="text" placeholder="Ján Novák"
                                    class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"/>
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-gray-700 mb-1.5">Email</label>
                                <input v-model="form.email" required type="email" placeholder="jan@firma.sk"
                                    class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"/>
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-gray-700 mb-1.5">Predmet</label>
                            <select v-model="form.subject" required
                                class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                                <option value="">Vyberte predmet</option>
                                <option>Program A – inkubácia</option>
                                <option>Program B – firemné zadanie</option>
                                <option>Partnerstvo</option>
                                <option>Mentoring</option>
                                <option>Iné</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-gray-700 mb-1.5">Správa</label>
                            <textarea v-model="form.message" required rows="5" placeholder="Opíšte vašu požiadavku..."
                                class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"/>
                        </div>
                        <button
                            type="submit"
                            :disabled="sending"
                            class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors"
                        >
                            {{ sending ? 'Odosielam...' : 'Odoslať správu' }}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    </PublicLayout>
</template>
