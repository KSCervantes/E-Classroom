<script setup lang="ts">
const { login, loading, error } = useAuth()

const email = ref('')
const password = ref('')
const role = ref<'teacher' | 'student'>('student')

const handleLogin = async () => {
  try {
    const user = await login(email.value, password.value)
    if (user) {
      await navigateTo(user.role === 'teacher' ? '/teacher' : '/student')
    }
  } catch {
    // error is set in useAuth
  }
}
</script>

<template>
  <form @submit.prevent="handleLogin" class="space-y-5">
    <h2 class="text-xl font-semibold text-gray-900 text-center">Sign in to your account</h2>

    <div v-if="error" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
      {{ error }}
    </div>

    <AuthRoleSelector v-model="role" />

    <UiAppInput
      v-model="email"
      label="Email"
      type="email"
      placeholder="you@example.com"
      required
    />

    <UiAppInput
      v-model="password"
      label="Password"
      type="password"
      placeholder="Enter your password"
      required
    />

    <UiAppButton type="submit" :loading="loading" class="w-full">
      Sign in as {{ role }}
    </UiAppButton>

    <p class="text-center text-sm text-gray-500">
      Don't have an account?
      <NuxtLink to="/signup" class="text-blue-600 hover:text-blue-700 font-medium">Sign up</NuxtLink>
    </p>
  </form>
</template>
