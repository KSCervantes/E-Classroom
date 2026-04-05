<script setup lang="ts">
const { signup, loading, error } = useAuth()

const displayName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const role = ref<'teacher' | 'student'>('student')
const localError = ref('')

const handleSignup = async () => {
  localError.value = ''
  if (password.value !== confirmPassword.value) {
    localError.value = 'Passwords do not match'
    return
  }
  if (password.value.length < 6) {
    localError.value = 'Password must be at least 6 characters'
    return
  }
  try {
    const user = await signup(email.value, password.value, displayName.value, role.value)
    if (user) {
      await navigateTo(user.role === 'teacher' ? '/teacher' : '/student')
    }
  } catch {
    // error is set in useAuth
  }
}
</script>

<template>
  <form @submit.prevent="handleSignup" class="space-y-5">
    <h2 class="text-xl font-semibold text-gray-900 text-center">Create your account</h2>

    <div v-if="error || localError" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
      {{ localError || error }}
    </div>

    <AuthRoleSelector v-model="role" />

    <UiAppInput
      v-model="displayName"
      label="Full Name"
      placeholder="John Doe"
      required
    />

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
      placeholder="At least 6 characters"
      required
    />

    <UiAppInput
      v-model="confirmPassword"
      label="Confirm Password"
      type="password"
      placeholder="Re-enter your password"
      required
    />

    <UiAppButton type="submit" :loading="loading" class="w-full">
      Sign up as {{ role }}
    </UiAppButton>

    <p class="text-center text-sm text-gray-500">
      Already have an account?
      <NuxtLink to="/login" class="text-blue-600 hover:text-blue-700 font-medium">Sign in</NuxtLink>
    </p>
  </form>
</template>
