<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Building2, CheckCircle2, Clock3, Search, ShieldCheck, Users } from 'lucide-vue-next'
import Page from '~/components/page.vue'

type Role = 'super_admin' | 'admin_etablissement' | 'employé'
type AdminUser = {
  id: number
  fullName: string
  email: string
  poste: string
  etablissement: string
  role: Role
  validate: boolean
}

const users = ref<AdminUser[]>([
  {
    id: 1,
    fullName: 'Havi Du',
    email: 'havi@example.cd',
    poste: 'Administrateur système',
    etablissement: 'Mairie de Lubumbashi',
    role: 'super_admin',
    validate: true,
  },
  {
    id: 2,
    fullName: 'Aline Mbuyi',
    email: 'aline.mbuyi@example.cd',
    poste: 'Responsable d’état civil',
    etablissement: 'Commune de Lubumbashi',
    role: 'admin_etablissement',
    validate: true,
  },
  {
    id: 3,
    fullName: 'Patrick Ilunga',
    email: 'patrick.ilunga@example.cd',
    poste: 'Agent administratif',
    etablissement: 'Commune de Kampemba',
    role: 'employé',
    validate: false,
  },
  {
    id: 4,
    fullName: 'Sarah Kabeya',
    email: 'sarah.kabeya@example.cd',
    poste: 'Agent d’état civil',
    etablissement: 'Mairie de Lubumbashi',
    role: 'employé',
    validate: true,
  },
  {
    id: 5,
    fullName: 'Jean Kalala',
    email: 'jean.kalala@example.cd',
    poste: 'Secrétaire',
    etablissement: 'Commune de Kenya',
    role: 'employé',
    validate: false,
  },
])

const search = ref('')
const editingId = ref<number | null>(null)
const drafts = reactive<Record<number, AdminUser>>({})
const filteredUsers = computed(() => {
  const query = search.value.trim().toLocaleLowerCase()
  if (!query) return users.value

  return users.value.filter((user) =>
    [user.fullName, user.email, user.poste, user.etablissement, user.role].some((value) =>
      value.toLocaleLowerCase().includes(query)
    )
  )
})
const stats = computed(() => ({
  total: users.value.length,
  validated: users.value.filter((user) => user.validate).length,
  pending: users.value.filter((user) => !user.validate).length,
  establishments: new Set(users.value.map((user) => user.etablissement).filter(Boolean)).size,
}))

const roleLabels: Record<Role, string> = {
  super_admin: 'Super-admin',
  admin_etablissement: 'Admin établissement',
  employé: 'Employé',
}

function editUser(user: AdminUser) {
  drafts[user.id] = { ...user }
  editingId.value = user.id
}

function saveUser(userId: number) {
  const user = users.value.find((item) => item.id === userId)
  const draft = drafts[userId]
  if (!user || !draft) return

  Object.assign(user, draft)
  editingId.value = null
  delete drafts[userId]
}

function cancelEdit(userId: number) {
  editingId.value = null
  delete drafts[userId]
}
</script>

<template>
  <Page
    title="Administration"
    description="Gérez les comptes, les rôles et les établissements autorisés."
  >
    <template #actions>
      <span class="etiquette-locale"><ShieldCheck :size="15" /> Accès super-admin</span>
    </template>

    <div class="super-admin__notice" role="status">
      Maquette frontend : ces données sont fictives et les modifications restent temporaires dans
      cette page.
    </div>

    <div class="super-admin__stats">
      <article class="super-admin__stat">
        <span class="super-admin__stat-icon"><Users :size="18" /></span>
        <div>
          <span>Utilisateurs</span><strong>{{ stats.total }}</strong>
        </div>
      </article>
      <article class="super-admin__stat">
        <span class="super-admin__stat-icon super-admin__stat-icon--ok"
          ><CheckCircle2 :size="18"
        /></span>
        <div>
          <span>Comptes validés</span><strong>{{ stats.validated }}</strong>
        </div>
      </article>
      <article class="super-admin__stat">
        <span class="super-admin__stat-icon super-admin__stat-icon--warning"
          ><Clock3 :size="18"
        /></span>
        <div>
          <span>En attente</span><strong>{{ stats.pending }}</strong>
        </div>
      </article>
      <article class="super-admin__stat">
        <span class="super-admin__stat-icon"><Building2 :size="18" /></span>
        <div>
          <span>Établissements</span><strong>{{ stats.establishments }}</strong>
        </div>
      </article>
    </div>

    <section class="super-admin__panel">
      <div class="super-admin__toolbar">
        <div>
          <h2>Comptes utilisateurs</h2>
          <p>{{ filteredUsers.length }} compte(s) affiché(s)</p>
        </div>
        <label class="super-admin__search">
          <Search :size="16" />
          <input v-model="search" type="search" placeholder="Rechercher un utilisateur…" />
        </label>
      </div>

      <div class="super-admin__table-wrap">
        <table class="super-admin__table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Poste / établissement</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <template v-for="user in filteredUsers" :key="user.id">
              <tr>
                <td>
                  <strong>{{ user.fullName }}</strong>
                  <span>{{ user.email }}</span>
                </td>
                <td>
                  <strong>{{ user.poste || 'Poste non renseigné' }}</strong>
                  <span>{{ user.etablissement || 'Établissement non renseigné' }}</span>
                </td>
                <td>
                  <span :class="['super-admin__role', `super-admin__role--${user.role}`]">
                    {{ roleLabels[user.role] }}
                  </span>
                </td>
                <td>
                  <span
                    :class="['super-admin__status', user.validate && 'super-admin__status--ok']"
                  >
                    {{ user.validate ? 'Validé' : 'En attente' }}
                  </span>
                </td>
                <td class="super-admin__row-action">
                  <button
                    v-if="editingId !== user.id"
                    type="button"
                    class="btn btn--secondary btn--sm"
                    @click="editUser(user)"
                  >
                    Gérer
                  </button>
                  <span v-else class="super-admin__editing">Modification en cours</span>
                </td>
              </tr>
              <tr v-if="editingId === user.id" class="super-admin__edit-row">
                <td colspan="5">
                  <form class="super-admin__edit-form" @submit.prevent="saveUser(user.id)">
                    <label class="field">
                      <span class="field__label">Rôle</span>
                      <select v-model="drafts[user.id].role" class="field__input">
                        <option value="employé">Employé</option>
                        <option value="admin_etablissement">Admin établissement</option>
                        <option value="super_admin" :disabled="user.role !== 'super_admin'">
                          Super-admin
                        </option>
                      </select>
                    </label>
                    <label class="field">
                      <span class="field__label">Établissement</span>
                      <input v-model="drafts[user.id].etablissement" class="field__input" />
                    </label>
                    <label class="field">
                      <span class="field__label">Poste</span>
                      <input v-model="drafts[user.id].poste" class="field__input" />
                    </label>
                    <label class="super-admin__check">
                      <input v-model="drafts[user.id].validate" type="checkbox" />
                      Compte validé
                    </label>
                    <div class="super-admin__edit-actions">
                      <button
                        type="button"
                        class="btn btn--secondary btn--sm"
                        @click="cancelEdit(user.id)"
                      >
                        Annuler
                      </button>
                      <button type="submit" class="btn btn--primary btn--sm">
                        Enregistrer localement
                      </button>
                    </div>
                  </form>
                </td>
              </tr>
            </template>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="5" class="super-admin__empty">
                Aucun utilisateur ne correspond à cette recherche.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </Page>
</template>
