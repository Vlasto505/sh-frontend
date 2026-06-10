<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import { useForm, usePage } from '@inertiajs/vue3'
import { computed } from 'vue'

interface Opt { value: string; label: string }
interface CallOpt { id: number; title: string }
interface Row { id: number; subject: string; body: string; audience: string; recipients_count: number; sender: string | null; created_at: string }

const props = defineProps<{
    broadcasts: { data: Row[]; total: number }
    audiences: Opt[]
    calls: CallOpt[]
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const form = useForm({ audience: 'all', call_id: 0, subject: '', body: '' })
function send() {
    form.transform(d => ({ ...d, call_id: d.audience === 'call' ? d.call_id : null }))
        .post('/admin/broadcasts', { preserveScroll: true, onSuccess: () => { form.reset(); form.audience = 'all' } })
}
function fmt(d: string) {
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Hromadné oznámenia</h1>
            <p class="mt-1 text-sm text-gray-500">Pošli správu skupine používateľov. Doručí sa do ich notifikačného centra.</p>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Compose -->
            <div class="bg-white rounded-xl border border-gray-200 p-6">
                <h2 class="font-semibold text-gray-900 mb-4">Nová správa</h2>
                <form @submit.prevent="send" class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Príjemcovia</label>
                        <select v-model="form.audience" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="a in audiences" :key="a.value" :value="a.value">{{ a.label }}</option>
                        </select>
                    </div>
                    <div v-if="form.audience === 'call'">
                        <label class="block text-xs font-medium text-gray-600 mb-1">Výzva</label>
                        <select v-model.number="form.call_id" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option :value="0" disabled>— vyberte výzvu —</option>
                            <option v-for="c in calls" :key="c.id" :value="c.id">{{ c.title }}</option>
                        </select>
                        <p v-if="form.errors.call_id" class="mt-1 text-xs text-red-600">{{ form.errors.call_id }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Predmet</label>
                        <input v-model="form.subject" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.subject" class="mt-1 text-xs text-red-600">{{ form.errors.subject }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Správa</label>
                        <textarea v-model="form.body" rows="5" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                        <p v-if="form.errors.body" class="mt-1 text-xs text-red-600">{{ form.errors.body }}</p>
                    </div>
                    <button type="submit" :disabled="form.processing" class="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">Odoslať</button>
                </form>
            </div>

            <!-- History -->
            <div class="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
                <h2 class="font-semibold text-gray-900 mb-4">História ({{ broadcasts.total }})</h2>
                <div v-if="broadcasts.data.length" class="space-y-3">
                    <div v-for="b in broadcasts.data" :key="b.id" class="border border-gray-100 rounded-lg p-4">
                        <div class="flex items-start justify-between gap-3 mb-1">
                            <p class="font-medium text-gray-800 text-sm">{{ b.subject }}</p>
                            <span class="shrink-0 text-[11px] font-medium px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">{{ b.recipients_count }} príjemcov</span>
                        </div>
                        <p class="text-sm text-gray-600 whitespace-pre-line mb-2">{{ b.body }}</p>
                        <p class="text-xs text-gray-400">{{ b.audience }} · {{ b.sender }} · {{ fmt(b.created_at) }}</p>
                    </div>
                </div>
                <p v-else class="text-sm text-gray-400 py-8 text-center">Zatiaľ neboli odoslané žiadne oznámenia.</p>
            </div>
        </div>
    </DashboardLayout>
</template>
