<script setup lang="ts">
definePageMeta({ layout: 'default', middleware: ['guest'] })
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Navbar -->
    <header class="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342" />
            </svg>
          </div>
          <h1 class="text-xl font-bold text-gray-900">EduRoom</h1>
        </div>
        <div class="flex items-center gap-3">
          <NuxtLink to="/login" target="_blank">
            <UiAppButton variant="ghost">Sign in</UiAppButton>
          </NuxtLink>
          <NuxtLink to="/signup?role=teacher" target="_blank">
            <UiAppButton>Get started free</UiAppButton>
          </NuxtLink>
        </div>
      </div>
    </header>

    <main>
      <!-- Hero Section -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50" />
        <div class="absolute top-20 left-10 w-72 h-72 bg-blue-200/30 rounded-full blur-3xl" />
        <div class="absolute bottom-10 right-10 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl" />

        <div class="relative max-w-6xl mx-auto px-6 pt-20 pb-28 text-center">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-8">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" />
            </svg>
            Free for teachers and students
          </div>

          <h2 class="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight tracking-tight">
            The modern classroom<br />
            <span class="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">lives here</span>
          </h2>

          <p class="mt-6 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Manage classes, distribute assignments, grade submissions, chat in real time,
            and run live video meetings — all from one simple platform.
          </p>

          <div class="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <NuxtLink to="/signup?role=teacher" target="_blank">
              <UiAppButton size="lg" class="shadow-lg shadow-blue-600/25">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
                Start teaching for free
              </UiAppButton>
            </NuxtLink>
            <NuxtLink to="/signup?role=student" target="_blank">
              <UiAppButton variant="secondary" size="lg">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84" />
                </svg>
                Join as a student
              </UiAppButton>
            </NuxtLink>
          </div>

          <!-- Trusted by -->
          <div class="mt-20 flex flex-col items-center gap-6">
            <p class="text-sm text-gray-400 font-medium uppercase tracking-wider">Designed for modern education</p>
            <div class="flex items-center gap-8 md:gap-14 text-gray-300">
              <div class="flex flex-col items-center gap-1">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
                <span class="text-xs text-gray-400">Secure</span>
              </div>
              <div class="w-px h-10 bg-gray-200" />
              <div class="flex flex-col items-center gap-1">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
                <span class="text-xs text-gray-400">Real-time</span>
              </div>
              <div class="w-px h-10 bg-gray-200" />
              <div class="flex flex-col items-center gap-1">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                </svg>
                <span class="text-xs text-gray-400">Any device</span>
              </div>
              <div class="w-px h-10 bg-gray-200" />
              <div class="flex flex-col items-center gap-1">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                </svg>
                <span class="text-xs text-gray-400">100% Free</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="py-24 bg-white">
        <div class="max-w-6xl mx-auto px-6">
          <div class="text-center mb-16">
            <p class="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-3">Everything you need</p>
            <h3 class="text-3xl md:text-4xl font-bold text-gray-900">Powerful features, simple experience</h3>
            <p class="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">Built for real classrooms. No complicated setup, no steep learning curve.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <!-- Feature 1 -->
            <div class="relative p-6 rounded-2xl border border-gray-200 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-50 transition-all group">
              <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-blue-600 transition-colors">
                <svg class="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h4 class="text-lg font-semibold text-gray-900 mb-2">Class Management</h4>
              <p class="text-gray-600 text-sm leading-relaxed">Create unlimited classes, invite students with a unique class code, and manage your roster effortlessly.</p>
            </div>

            <!-- Feature 2 -->
            <div class="relative p-6 rounded-2xl border border-gray-200 hover:border-green-200 hover:shadow-lg hover:shadow-green-50 transition-all group">
              <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-green-600 transition-colors">
                <svg class="w-6 h-6 text-green-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h4 class="text-lg font-semibold text-gray-900 mb-2">Assignments & Exams</h4>
              <p class="text-gray-600 text-sm leading-relaxed">Post assignments, activities, and exams with due dates and file attachments. Students submit their work online.</p>
            </div>

            <!-- Feature 3 -->
            <div class="relative p-6 rounded-2xl border border-gray-200 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-50 transition-all group">
              <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-purple-600 transition-colors">
                <svg class="w-6 h-6 text-purple-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <h4 class="text-lg font-semibold text-gray-900 mb-2">Grading & Feedback</h4>
              <p class="text-gray-600 text-sm leading-relaxed">Review submissions, assign grades with a point system, and leave personalized feedback for each student.</p>
            </div>

            <!-- Feature 4 -->
            <div class="relative p-6 rounded-2xl border border-gray-200 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-50 transition-all group">
              <div class="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-orange-500 transition-colors">
                <svg class="w-6 h-6 text-orange-500 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h4 class="text-lg font-semibold text-gray-900 mb-2">Real-Time Group Chat</h4>
              <p class="text-gray-600 text-sm leading-relaxed">Each class has its own chat room. Ask questions, share resources, and keep the conversation going in real time.</p>
            </div>

            <!-- Feature 5 -->
            <div class="relative p-6 rounded-2xl border border-gray-200 hover:border-red-200 hover:shadow-lg hover:shadow-red-50 transition-all group">
              <div class="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-red-500 transition-colors">
                <svg class="w-6 h-6 text-red-500 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h4 class="text-lg font-semibold text-gray-900 mb-2">Live Video Meetings</h4>
              <p class="text-gray-600 text-sm leading-relaxed">Start a video meeting with one click. Students join instantly — no downloads, no extra accounts needed.</p>
            </div>

            <!-- Feature 6 -->
            <div class="relative p-6 rounded-2xl border border-gray-200 hover:border-teal-200 hover:shadow-lg hover:shadow-teal-50 transition-all group">
              <div class="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-teal-600 transition-colors">
                <svg class="w-6 h-6 text-teal-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <h4 class="text-lg font-semibold text-gray-900 mb-2">File Submissions</h4>
              <p class="text-gray-600 text-sm leading-relaxed">Students upload documents, images, and files directly. Teachers download and review them all in one place.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- How it works -->
      <section class="py-24 bg-gray-50">
        <div class="max-w-6xl mx-auto px-6">
          <div class="text-center mb-16">
            <p class="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-3">Get started in minutes</p>
            <h3 class="text-3xl md:text-4xl font-bold text-gray-900">How it works</h3>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <!-- For Teachers -->
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-8">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
                For Teachers
              </div>
              <div class="space-y-8">
                <div class="flex gap-4">
                  <div class="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">1</div>
                  <div>
                    <h4 class="font-semibold text-gray-900 mb-1">Create your account</h4>
                    <p class="text-gray-600 text-sm">Sign up as a teacher with your email. It takes less than a minute.</p>
                  </div>
                </div>
                <div class="flex gap-4">
                  <div class="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">2</div>
                  <div>
                    <h4 class="font-semibold text-gray-900 mb-1">Set up your classes</h4>
                    <p class="text-gray-600 text-sm">Create a class and share the unique code with your students so they can join.</p>
                  </div>
                </div>
                <div class="flex gap-4">
                  <div class="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">3</div>
                  <div>
                    <h4 class="font-semibold text-gray-900 mb-1">Post assignments & teach</h4>
                    <p class="text-gray-600 text-sm">Create assignments, start video meetings, chat with your class, and grade submissions.</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- For Students -->
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-8">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347" />
                </svg>
                For Students
              </div>
              <div class="space-y-8">
                <div class="flex gap-4">
                  <div class="flex-shrink-0 w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">1</div>
                  <div>
                    <h4 class="font-semibold text-gray-900 mb-1">Sign up as a student</h4>
                    <p class="text-gray-600 text-sm">Create a free account and choose the student role.</p>
                  </div>
                </div>
                <div class="flex gap-4">
                  <div class="flex-shrink-0 w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">2</div>
                  <div>
                    <h4 class="font-semibold text-gray-900 mb-1">Join your class</h4>
                    <p class="text-gray-600 text-sm">Enter the class code your teacher shared and you're in. That's it.</p>
                  </div>
                </div>
                <div class="flex gap-4">
                  <div class="flex-shrink-0 w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">3</div>
                  <div>
                    <h4 class="font-semibold text-gray-900 mb-1">Learn & submit work</h4>
                    <p class="text-gray-600 text-sm">View assignments, turn in your work, join meetings, and chat with classmates.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats / Trust -->
      <section class="py-20 bg-white">
        <div class="max-w-6xl mx-auto px-6">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p class="text-4xl font-extrabold text-blue-600">100%</p>
              <p class="text-sm text-gray-500 mt-1">Free to use</p>
            </div>
            <div>
              <p class="text-4xl font-extrabold text-blue-600">Real-time</p>
              <p class="text-sm text-gray-500 mt-1">Chat & updates</p>
            </div>
            <div>
              <p class="text-4xl font-extrabold text-blue-600">HD</p>
              <p class="text-sm text-gray-500 mt-1">Video meetings</p>
            </div>
            <div>
              <p class="text-4xl font-extrabold text-blue-600">Secure</p>
              <p class="text-sm text-gray-500 mt-1">Firebase powered</p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA Section -->
      <section class="py-24">
        <div class="max-w-6xl mx-auto px-6">
          <div class="relative rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 px-8 py-16 md:px-16 text-center overflow-hidden">
            <div class="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div class="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

            <div class="relative">
              <h3 class="text-3xl md:text-4xl font-bold text-white mb-4">Ready to transform your classroom?</h3>
              <p class="text-lg text-blue-100 max-w-xl mx-auto mb-10">
                Join thousands of teachers and students who are already using EduRoom to make learning easier and more connected.
              </p>
              <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
                <NuxtLink to="/signup?role=teacher" target="_blank">
                  <button class="px-8 py-3 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transition-colors shadow-lg">
                    Start as a teacher
                  </button>
                </NuxtLink>
                <NuxtLink to="/signup?role=student" target="_blank">
                  <button class="px-8 py-3 bg-white/10 text-white font-semibold rounded-lg hover:bg-white/20 transition-colors border border-white/20">
                    Join as a student
                  </button>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="border-t border-gray-200 bg-gray-50">
      <div class="max-w-6xl mx-auto px-6 py-12">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342" />
              </svg>
            </div>
            <span class="font-bold text-gray-900">EduRoom</span>
          </div>
          <p class="text-sm text-gray-500">Built for educators, by educators. Free and open source.</p>
        </div>
      </div>
    </footer>
  </div>
</template>
