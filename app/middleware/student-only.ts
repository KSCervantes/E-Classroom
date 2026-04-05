export default defineNuxtRouteMiddleware(async () => {
  const { currentUser, authInitialized, waitForAuth } = useAuth()

  if (!authInitialized.value) {
    await waitForAuth()
  }

  if (!currentUser.value) {
    return navigateTo('/login')
  }

  if (currentUser.value.role !== 'student') {
    return navigateTo('/teacher')
  }
})
