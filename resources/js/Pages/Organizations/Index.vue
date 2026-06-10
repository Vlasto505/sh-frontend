<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface Org {
    id: number; name: string; ico: string | null; sector: string | null
    is_verified: boolean; users_count: number; assignments_count: number
}
defineProps<{ organizations: Org[]; isAdmin: boolean; canCreate: boolean }>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)

const showModal = ref(false)
const form = useForm({ name: '', ico: '', sector: '', website: '', description: '', address: '', city: '' })
function openCreate() { form.reset(); form.clearErrors(); showModal.value = true }
function submit() { form.post('/organizations', { onSuccess: () => { showModal.value = false } }) }
</script>

<template>
    <DashboardLayout>
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">{{ isAdmin ? 'Firmy a partneri' : 'Moja firma' }}</h1>
                <p class="mt-1 text-sm text-gray-500">Firemné profily pre Program B – živá prax.</p>
            </div>
            <button v-if="canCreate" @click="openCreate" class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                Registrovať firmu
            </button>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>

        <div v-if="organizations.length" class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link v-for="o in organizations" :key="o.id" :href="`/organizations/${o.id}`" class="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition-shadow block">
                <div class="flex items-start justify-between gap-3 mb-2">
                    <p class="font-semibold text-gray-900">{{ o.name }}</p>
                    <span v-if="o.is_verified" class="shrink-0 text-[11px] font-semibold px-1.5 py-0.5 rounded bg-green-50 text-green-700">Overená</span>
                </div>
                <p class="text-xs text-gray-400 mb-3">
                    <span v-if="o.ico">IČO {{ o.ico }}</span><span v-if="o.ico && o.sector"> · </span><span v-if="o.sector">{{ o.sector }}</span>
                </p>
                <div class="flex items-center gap-4 text-xs text-gray-400">
                    <span>{{ o.users_count }} kontaktov</span>
                    <span>{{ o.assignments_count }} zadaní</span>
                </div>
            </Link>
        </div>
        <div v-else class="bg-white rounded-xl border border-gray-200 py-16 text-center text-sm text-gray-400">
            {{ isAdmin ? 'Zatiaľ nie sú zaregistrované žiadne firmy.' : 'Zatiaľ nemáte zaregistrovanú firmu.' }}
        </div>

        <Modal :show="showModal" @close="showModal = false" max-width="lg">
            <form @submit.prevent="submit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">Registrácia firmy</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Názov firmy</label>
                        <input v-model="form.name" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.name" class="mt-1 text-xs text-red-600">{{ form.errors.name }}</p>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">IČO</label>
                            <input v-model="form.ico" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <p v-if="form.errors.ico" class="mt-1 text-xs text-red-600">{{ form.errors.ico }}</p>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Sektor</label>
                            <input v-model="form.sector" type="text" placeholder="napr. IT, výroba" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Web</label>
                        <input v-model="form.website" type="url" placeholder="https://..." class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.website" class="mt-1 text-xs text-red-600">{{ form.errors.website }}</p>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Adresa</label>
                            <input v-model="form.address" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Mesto</label>
                            <input v-model="form.city" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Stručný opis</label>
                        <textarea v-model="form.description" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                </div>
                <div class="mt-6 flex justify-end gap-3">
                    <button type="button" @click="showModal = false" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Zrušiť</button>
                    <button type="submit" :disabled="form.processing" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Registrovať</button>
                </div>
            </form>
        </Modal>
    </DashboardLayout>
</template>
