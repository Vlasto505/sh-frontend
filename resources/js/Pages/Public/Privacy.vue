<script setup lang="ts">
import PublicLayout from '@/Layouts/PublicLayout.vue'
import { Head } from '@inertiajs/vue3'
</script>

<template>
    <Head title="Ochrana osobných údajov" />
    <PublicLayout>
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 class="text-3xl font-bold text-gray-900 mb-2">Zásady ochrany osobných údajov</h1>
            <p class="text-sm text-gray-500 mb-8">Nitriansky technologický inkubátor (NTI)</p>

            <div class="prose prose-sm max-w-none space-y-8 text-gray-700">
                <section>
                    <h2 class="text-lg font-semibold text-gray-900 mb-2">1. Účely spracovania</h2>
                    <ul class="list-disc pl-5 space-y-1">
                        <li>správa registrácie a používateľského účtu,</li>
                        <li>spracovanie a hodnotenie prihlášok do programov A a B,</li>
                        <li>správa tímov, firemných profilov a zadaní,</li>
                        <li>komunikácia a notifikácie súvisiace s procesmi inkubátora,</li>
                        <li>reporting a štatistické výstupy (v agregovanej podobe).</li>
                    </ul>
                </section>

                <section>
                    <h2 class="text-lg font-semibold text-gray-900 mb-2">2. Rozsah spracúvaných údajov</h2>
                    <p>Meno, e-mail, telefón, typ účtu, obsah prihlášok a príloh, údaje o tíme a firme, záznamy z hodnotenia a mentoringu, prevádzkové a auditné záznamy (IP adresa, čas akcie).</p>
                </section>

                <section>
                    <h2 class="text-lg font-semibold text-gray-900 mb-2">3. Právny základ</h2>
                    <p>Spracovanie prebieha na základe <strong>informovaného súhlasu</strong> udeleného pri registrácii a na účely plnenia procesov inkubátora.</p>
                </section>

                <section>
                    <h2 class="text-lg font-semibold text-gray-900 mb-2">4. Vaše práva</h2>
                    <ul class="list-disc pl-5 space-y-1">
                        <li><strong>Právo na prístup a prenosnosť</strong> – kópiu svojich údajov si môžete kedykoľvek stiahnuť v profile (Stiahnuť moje údaje).</li>
                        <li><strong>Právo na opravu</strong> – údaje upravíte vo svojom profile.</li>
                        <li><strong>Právo na vymazanie</strong> – účet môžete zrušiť v profile; osobné identifikátory sa anonymizujú.</li>
                        <li><strong>Právo namietať</strong> – kontaktujte nás na nižšie uvedenej adrese.</li>
                    </ul>
                </section>

                <section>
                    <h2 class="text-lg font-semibold text-gray-900 mb-2">5. Doba uchovávania (retention)</h2>
                    <p>Údaje uchovávame po dobu trvania účtu a nevyhnutný čas po jeho zrušení v zmysle legislatívy. Zrušené účty a súvisiace osobné údaje sú po uplynutí retenčnej lehoty automaticky odstránené.</p>
                </section>

                <section>
                    <h2 class="text-lg font-semibold text-gray-900 mb-2">6. Kontakt</h2>
                    <p>V otázkach ochrany osobných údajov nás kontaktujte na <a href="mailto:gdpr@nti.sk" class="text-indigo-600 underline">gdpr@nti.sk</a>.</p>
                </section>
            </div>
        </div>
    </PublicLayout>
</template>
