export default defineNuxtRouteMiddleware(async () => {
  const { currentUser, authInitialized, waitForAuth } = useAuth()

  if (!authInitialized.value) {
    await waitForAuth()
  }

  if (currentUser.value) {
    return navigateTo(currentUser.value.role === 'teacher' ? '/teacher' : '/student')
  }
})
