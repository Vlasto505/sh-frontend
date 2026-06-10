<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface Article {
    id: number; title: string; slug: string; is_published: boolean; published_at: string | null
    author: string | null; excerpt: string | null; body: string | null
    cover_image_url: string | null; meta_title: string | null; meta_description: string | null
}
const props = defineProps<{
    articles: {
        data: Article[]; current_page: number; last_page: number
        prev_page_url: string | null; next_page_url: string | null; total: number
    }
    can: { create: boolean; edit: boolean; delete: boolean }
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)

const showModal = ref(false)
const editingId = ref<number | null>(null)
const isEdit = computed(() => editingId.value !== null)

const form = useForm({
    title: '', excerpt: '', body: '', cover_image_url: '',
    meta_title: '', meta_description: '', is_published: false,
})

function openCreate() {
    editingId.value = null
    form.reset(); form.clearErrors()
    showModal.value = true
}
function openEdit(a: Article) {
    editingId.value = a.id
    form.reset(); form.clearErrors()
    form.title = a.title
    form.excerpt = a.excerpt ?? ''
    form.body = a.body ?? ''
    form.cover_image_url = a.cover_image_url ?? ''
    form.meta_title = a.meta_title ?? ''
    form.meta_description = a.meta_description ?? ''
    form.is_published = a.is_published
    showModal.value = true
}
function submit() {
    const opts = { preserveScroll: true, onSuccess: () => { showModal.value = false } }
    if (isEdit.value) form.put(`/content/${editingId.value}`, opts)
    else form.post('/content', opts)
}
function destroy(a: Article) {
    if (!confirm(`Zmazať článok „${a.title}“?`)) return
    router.delete(`/content/${a.id}`, { preserveScroll: true })
}
function fmt(d: string | null) {
    return d ? new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">Obsah – Novinky</h1>
                <p class="mt-1 text-sm text-gray-500">Spravujte články zobrazené na verejnom webe.</p>
            </div>
            <button v-if="can.create" @click="openCreate" class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                Nový článok
            </button>
        </div>

        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>

        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table class="w-full text-sm">
                <thead>
                    <tr class="border-b border-gray-100 bg-gray-50">
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Článok</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Stav</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Publikované</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Autor</th>
                        <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Akcie</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                    <tr v-for="a in articles.data" :key="a.id" class="hover:bg-gray-50 transition-colors">
                        <td class="px-6 py-3.5">
                            <p class="font-medium text-gray-900">{{ a.title }}</p>
                            <p class="text-xs text-gray-400 font-mono">/news/{{ a.slug }}</p>
                        </td>
                        <td class="px-4 py-3.5">
                            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="a.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'">
                                {{ a.is_published ? 'Publikované' : 'Koncept' }}
                            </span>
                        </td>
                        <td class="px-4 py-3.5 text-xs text-gray-400">{{ fmt(a.published_at) }}</td>
                        <td class="px-4 py-3.5 text-gray-600">{{ a.author }}</td>
                        <td class="px-6 py-3.5">
                            <div class="flex items-center justify-end gap-3">
                                <a v-if="a.is_published" :href="`/news/${a.slug}`" target="_blank" class="text-xs font-medium text-gray-500 hover:text-gray-700">Náhľad</a>
                                <button v-if="can.edit" @click="openEdit(a)" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">Upraviť</button>
                                <button v-if="can.delete" @click="destroy(a)" class="text-xs font-medium text-red-500 hover:text-red-700">Zmazať</button>
                            </div>
                        </td>
                    </tr>
                    <tr v-if="!articles.data.length"><td colspan="5" class="px-6 py-12 text-center text-sm text-gray-400">Žiadne články.</td></tr>
                </tbody>
            </table>

            <div v-if="articles.last_page > 1" class="px-6 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>Strana {{ articles.current_page }} z {{ articles.last_page }}</span>
                <div class="flex gap-2">
                    <Link v-if="articles.prev_page_url" :href="articles.prev_page_url" class="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50">‹ Predch.</Link>
                    <Link v-if="articles.next_page_url" :href="articles.next_page_url" class="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50">Ďalej ›</Link>
                </div>
            </div>
        </div>

        <!-- Editor modal -->
        <Modal :show="showModal" @close="showModal = false" max-width="2xl">
            <form @submit.prevent="submit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">{{ isEdit ? 'Upraviť článok' : 'Nový článok' }}</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Titulok</label>
                        <input v-model="form.title" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.title" class="mt-1 text-xs text-red-600">{{ form.errors.title }}</p>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Krátky popis (excerpt)</label>
                        <textarea v-model="form.excerpt" rows="2" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Obsah</label>
                        <textarea v-model="form.body" rows="8" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">URL obrázka (cover)</label>
                        <input v-model="form.cover_image_url" type="url" placeholder="https://..." class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.cover_image_url" class="mt-1 text-xs text-red-600">{{ form.errors.cover_image_url }}</p>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Meta titulok (SEO)</label>
                            <input v-model="form.meta_title" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Meta popis (SEO)</label>
                            <input v-model="form.meta_description" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <input id="pub" v-model="form.is_published" type="checkbox" class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label for="pub" class="text-sm text-gray-700">Publikovať (zobraziť na verejnom webe)</label>
                    </div>
                </div>
                <div class="mt-6 flex justify-end gap-3">
                    <button type="button" @click="showModal = false" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Zrušiť</button>
                    <button type="submit" :disabled="form.processing" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">{{ isEdit ? 'Uložiť' : 'Vytvoriť' }}</button>
                </div>
            </form>
        </Modal>
    </DashboardLayout>
</template>
