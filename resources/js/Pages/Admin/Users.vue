<script setup lang="ts">
import DashboardLayout from '@/Layouts/DashboardLayout.vue'
import Modal from '@/Components/Modal.vue'
import { Link, useForm, usePage } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

interface Role { id: number; name: string }
interface UserRow {
    id: number; name: string; email: string; phone: string | null
    account_type: string; is_active: boolean; created_at: string; roles: Role[]
}

const props = defineProps<{
    users: {
        data: UserRow[]; total: number; current_page: number; last_page: number
        prev_page_url: string | null; next_page_url: string | null
    }
    roles: string[]
    accountTypes: { value: string; label: string }[]
    can: { create: boolean; edit: boolean; delete: boolean; manageRoles: boolean }
}>()

const page = usePage<any>()
const flashSuccess = computed(() => page.props.flash?.success as string | null)
const flashError = computed(() => page.props.flash?.error as string | null)

const accountTypeLabel = computed<Record<string, string>>(() =>
    Object.fromEntries(props.accountTypes.map(t => [t.value, t.label])),
)

function formatDate(d: string) {
    return new Date(d).toLocaleDateString('sk-SK', { day: '2-digit', month: 'short', year: 'numeric' })
}
function initials(name: string) {
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

// ---- Search (filters the rows on the current page) ----
const search = ref('')
const filteredUsers = computed(() => {
    const q = search.value.trim().toLowerCase()
    if (!q) return props.users.data
    return props.users.data.filter(u =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    )
})

// ---- Create / Edit modal ----
const showModal = ref(false)
const editingId = ref<number | null>(null)
const isEdit = computed(() => editingId.value !== null)

const form = useForm({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
    account_type: 'student',
    is_active: true,
    roles: [] as string[],
})

function openCreate() {
    editingId.value = null
    form.reset()
    form.clearErrors()
    form.account_type = 'student'
    form.is_active = true
    form.roles = []
    showModal.value = true
}

function openEdit(u: UserRow) {
    editingId.value = u.id
    form.reset()
    form.clearErrors()
    form.name = u.name
    form.email = u.email
    form.phone = u.phone ?? ''
    form.account_type = u.account_type
    form.is_active = u.is_active
    form.roles = u.roles.map(r => r.name)
    showModal.value = true
}

function closeModal() {
    showModal.value = false
}

function submit() {
    if (isEdit.value) {
        form.put(`/admin/users/${editingId.value}`, {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        })
    } else {
        form.post('/admin/users', {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        })
    }
}

// ---- Quick toggle active ----
function toggleActive(u: UserRow) {
    useForm({
        name: u.name, email: u.email, phone: u.phone ?? '',
        account_type: u.account_type, is_active: !u.is_active,
        roles: u.roles.map(r => r.name), password: '', password_confirmation: '',
    }).put(`/admin/users/${u.id}`, { preserveScroll: true })
}

// ---- Delete ----
function destroy(u: UserRow) {
    if (!confirm(`Naozaj zmazať používateľa „${u.name}“? E-mail sa uvoľní na opätovnú registráciu.`)) return
    useForm({}).delete(`/admin/users/${u.id}`, { preserveScroll: true })
}
</script>

<template>
    <DashboardLayout>
        <div class="mb-6 flex items-center justify-between">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">Správa používateľov</h1>
                <p class="mt-1 text-sm text-gray-500">Celkovo {{ users.total }} používateľov</p>
            </div>
            <button
                v-if="can.create"
                @click="openCreate"
                class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
            >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                Pridať používateľa
            </button>
        </div>

        <!-- Flash messages -->
        <div v-if="flashSuccess" class="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{{ flashSuccess }}</div>
        <div v-if="flashError" class="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{{ flashError }}</div>

        <!-- Search bar -->
        <div class="mb-4">
            <input
                v-model="search"
                type="search"
                placeholder="Hľadať podľa mena alebo emailu..."
                class="w-full max-w-sm rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
        </div>

        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table class="w-full text-sm">
                <thead>
                    <tr class="border-b border-gray-100 bg-gray-50">
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Používateľ</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Typ účtu</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Roly</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Stav</th>
                        <th class="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Registrácia</th>
                        <th class="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Akcie</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                    <tr v-for="u in filteredUsers" :key="u.id" class="hover:bg-gray-50 transition-colors">
                        <td class="px-6 py-3.5">
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">
                                    {{ initials(u.name) }}
                                </div>
                                <div>
                                    <p class="font-medium text-gray-900">{{ u.name }}</p>
                                    <p class="text-xs text-gray-400">{{ u.email }}</p>
                                </div>
                            </div>
                        </td>
                        <td class="px-4 py-3.5">
                            <span class="text-xs text-gray-600">{{ accountTypeLabel[u.account_type] ?? u.account_type }}</span>
                        </td>
                        <td class="px-4 py-3.5">
                            <div class="flex flex-wrap gap-1">
                                <span
                                    v-for="role in u.roles"
                                    :key="role.id"
                                    class="inline-flex items-center px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-xs font-medium"
                                >{{ role.name }}</span>
                            </div>
                        </td>
                        <td class="px-4 py-3.5">
                            <button
                                type="button"
                                :disabled="!can.edit"
                                @click="toggleActive(u)"
                                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium transition-colors disabled:cursor-default"
                                :class="u.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-600 hover:bg-red-200'"
                                :title="can.edit ? 'Kliknutím zmeníte stav' : ''"
                            >{{ u.is_active ? 'Aktívny' : 'Neaktívny' }}</button>
                        </td>
                        <td class="px-4 py-3.5 text-xs text-gray-400">{{ formatDate(u.created_at) }}</td>
                        <td class="px-6 py-3.5">
                            <div class="flex items-center justify-end gap-3">
                                <button v-if="can.edit" @click="openEdit(u)" class="text-xs font-medium text-indigo-600 hover:text-indigo-800">Upraviť</button>
                                <button v-if="can.delete" @click="destroy(u)" class="text-xs font-medium text-red-500 hover:text-red-700">Zmazať</button>
                                <span v-if="!can.edit && !can.delete" class="text-xs text-gray-300">—</span>
                            </div>
                        </td>
                    </tr>
                    <tr v-if="!filteredUsers.length">
                        <td colspan="6" class="px-6 py-12 text-center text-sm text-gray-400">Žiadni používatelia.</td>
                    </tr>
                </tbody>
            </table>

            <!-- Pagination -->
            <div v-if="users.last_page > 1" class="px-6 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>Strana {{ users.current_page }} z {{ users.last_page }}</span>
                <div class="flex gap-2">
                    <Link
                        v-if="users.prev_page_url"
                        :href="users.prev_page_url"
                        preserve-scroll
                        class="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50"
                    >‹ Predch.</Link>
                    <span v-else class="px-3 py-1 rounded border border-gray-200 opacity-40">‹ Predch.</span>
                    <Link
                        v-if="users.next_page_url"
                        :href="users.next_page_url"
                        preserve-scroll
                        class="px-3 py-1 rounded border border-gray-200 hover:bg-gray-50"
                    >Ďalej ›</Link>
                    <span v-else class="px-3 py-1 rounded border border-gray-200 opacity-40">Ďalej ›</span>
                </div>
            </div>
        </div>

        <!-- Create / Edit modal -->
        <Modal :show="showModal" @close="closeModal" max-width="lg">
            <form @submit.prevent="submit" class="p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-5">
                    {{ isEdit ? 'Upraviť používateľa' : 'Nový používateľ' }}
                </h2>

                <div class="space-y-4">
                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Meno</label>
                        <input v-model="form.name" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.name" class="mt-1 text-xs text-red-600">{{ form.errors.name }}</p>
                    </div>

                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">E-mail</label>
                        <input v-model="form.email" type="email" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.email" class="mt-1 text-xs text-red-600">{{ form.errors.email }}</p>
                    </div>

                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Telefón <span class="text-gray-400">(voliteľné)</span></label>
                        <input v-model="form.phone" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.phone" class="mt-1 text-xs text-red-600">{{ form.errors.phone }}</p>
                    </div>

                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Typ účtu</label>
                        <select v-model="form.account_type" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="t in accountTypes" :key="t.value" :value="t.value">{{ t.label }}</option>
                        </select>
                        <p v-if="form.errors.account_type" class="mt-1 text-xs text-red-600">{{ form.errors.account_type }}</p>
                    </div>

                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">
                            Heslo <span v-if="isEdit" class="text-gray-400">(nechajte prázdne pre zachovanie)</span>
                        </label>
                        <input v-model="form.password" type="password" autocomplete="new-password" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        <p v-if="form.errors.password" class="mt-1 text-xs text-red-600">{{ form.errors.password }}</p>
                    </div>

                    <div>
                        <label class="block text-xs font-medium text-gray-600 mb-1">Heslo znova</label>
                        <input v-model="form.password_confirmation" type="password" autocomplete="new-password" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>

                    <!-- Roles (super_admin only) -->
                    <div v-if="can.manageRoles">
                        <label class="block text-xs font-medium text-gray-600 mb-1.5">Roly</label>
                        <div class="flex flex-wrap gap-2">
                            <label v-for="r in roles" :key="r" class="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1 text-xs cursor-pointer hover:bg-gray-50">
                                <input type="checkbox" :value="r" v-model="form.roles" class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                {{ r }}
                            </label>
                        </div>
                        <p v-if="form.errors.roles" class="mt-1 text-xs text-red-600">{{ form.errors.roles }}</p>
                    </div>

                    <div class="flex items-center gap-2 pt-1">
                        <input id="is_active" v-model="form.is_active" type="checkbox" class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                        <label for="is_active" class="text-sm text-gray-700">Aktívny účet</label>
                    </div>
                </div>

                <div class="mt-6 flex justify-end gap-3">
                    <button type="button" @click="closeModal" class="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Zrušiť</button>
                    <button type="submit" :disabled="form.processing" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">
                        {{ isEdit ? 'Uložiť zmeny' : 'Vytvoriť' }}
                    </button>
                </div>
            </form>
        </Modal>
    </DashboardLayout>
</template>
