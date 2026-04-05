import { initFirebase } from '~/utils/firebase'

export default defineNuxtPlugin(() => {
  initFirebase()
  const { initAuth } = useAuth()
  initAuth()
})
