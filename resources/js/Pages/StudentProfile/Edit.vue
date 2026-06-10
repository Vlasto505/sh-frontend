<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { router, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

const props = defineProps<{
    profile: {
        study_program: string | null; study_year: number | null; university: string | null
        bio: string | null; skills: string[]; academic_eligible: boolean
        has_cv: boolean; cv_name: string | null
    }
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)

const form = useForm({
    study_program: props.profile.study_program ?? '',
    study_year: props.profile.study_year ?? null as number | null,
    university: props.profile.university ?? 'UKF Nitra',
    bio: props.profile.bio ?? '',
    skills: [...(props.profile.skills ?? [])] as string[],
    academic_eligible: props.profile.academic_eligible,
})

const newSkill = ref('')
function addSkill() {
    const s = newSkill.value.trim()
    if (s && !form.skills.includes(s)) form.skills.push(s)
    newSkill.value = ''
}
function removeSkill(i: number) {
    form.skills.splice(i, 1)
}
function save() {
    form.put('/student-profile', { preserveScroll: true })
}

// CV upload
const cvForm = useForm<{ cv: File | null }>({ cv: null })
function pickCv(e: Event) {
    const input = e.target as HTMLInputElement
    const f = input.files?.[0]
    if (!f) return
    cvForm.cv = f
    cvForm.post('/student-profile/cv', {
        forceFormData: true, preserveScroll: true,
        onSuccess: () => cvForm.reset(),
        onFinish: () => { input.value = '' },
    })
}
function deleteCv() {
    if (!confirm('Odstrániť životopis?')) return
    router.delete('/student-profile/cv', { preserveScroll: true })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Môj profil študenta</h1>
            <p class="mt-1 text-sm text-gray-500">Doplňte si profil, kompetencie a životopis — uľahčí to podávanie prihlášok.</p>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 space-y-6">
                <!-- Basic -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-4">Štúdium</h2>
                    <div class="space-y-4">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label class="block text-xs font-medium text-gray-600 mb-1">Študijný program</label>
                                <input v-model="form.study_program" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <p v-if="form.errors.study_program" class="mt-1 text-xs text-red-600">{{ form.errors.study_program }}</p>
                            </div>
                            <div>
                                <label class="block text-xs font-medium text-gray-600 mb-1">Ročník</label>
                                <input v-model.number="form.study_year" type="number" min="1" max="10" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <p v-if="form.errors.study_year" class="mt-1 text-xs text-red-600">{{ form.errors.study_year }}</p>
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Univerzita / fakulta</label>
                            <input v-model="form.university" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">O mne</label>
                            <textarea v-model="form.bio" rows="3" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                        </div>
                    </div>
                </div>

                <!-- Skills -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 class="font-semibold text-gray-900 mb-1">Zručnosti / kompetencie</h2>
                    <p class="text-xs text-gray-400 mb-3">Napíšte zručnosť a stlačte Enter alebo „Pridať".</p>
                    <div class="flex flex-wrap gap-2 mb-3">
                        <span v-for="(s, i) in form.skills" :key="i" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium">
                            {{ s }}
                            <button type="button" @click="removeSkill(i)" class="text-indigo-400 hover:text-indigo-700">✕</button>
                        </span>
                        <span v-if="!form.skills.length" class="text-xs text-gray-400">Zatiaľ žiadne zručnosti.</span>
                    </div>
                    <div class="flex gap-2">
                        <input v-model="newSkill" @keydown.enter.prevent="addSkill" type="text" placeholder="napr. PHP, Vue, projektový manažment" class="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <button type="button" @click="addSkill" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Pridať</button>
                    </div>
                </div>
            </div>

            <!-- Sidebar -->
            <div class="space-y-6">
                <!-- CV -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-3">Životopis (CV)</h3>
                    <div v-if="profile.has_cv" class="flex items-center justify-between gap-2 mb-3 text-sm">
                        <a href="/student-profile/cv" class="text-indigo-600 hover:text-indigo-800 truncate">{{ profile.cv_name }}</a>
                        <button @click="deleteCv" class="text-xs text-red-500 hover:text-red-700 shrink-0">Odstrániť</button>
                    </div>
                    <label class="inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer">
                        {{ profile.has_cv ? 'Nahradiť CV' : 'Nahrať CV' }}
                        <input type="file" class="hidden" accept=".pdf,.doc,.docx" @change="pickCv" />
                    </label>
                    <p class="text-xs text-gray-400 mt-1">PDF, DOC, DOCX (max 10 MB)</p>
                    <p v-if="cvForm.errors.cv" class="mt-1 text-xs text-red-600">{{ cvForm.errors.cv }}</p>
                </div>

                <!-- Academic eligibility (honest declaration) -->
                <div class="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 class="font-semibold text-gray-900 mb-2">Akademická spôsobilosť</h3>
                    <label class="flex items-start gap-2">
                        <input v-model="form.academic_eligible" type="checkbox" class="mt-0.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <span class="text-sm text-gray-600">Čestne vyhlasujem, že spĺňam akademické kritériá (bez prenášaných predmetov a požadovaný priemer).</span>
                    </label>
                </div>

                <button @click="save" :disabled="form.processing" class="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Uložiť profil</button>
            </div>
        </div>
    </DashboardLayout>
</template>
