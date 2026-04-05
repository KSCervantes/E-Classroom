import {
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage'
import { useFirebaseApp } from '~/utils/firebase'

export const useStorage = () => {
  const { storage } = useFirebaseApp()
  const progress = ref(0)
  const uploading = ref(false)

  const uploadFile = async (file: File, path: string): Promise<string> => {
    uploading.value = true
    progress.value = 0

    const fileRef = storageRef(storage, path)
    const uploadTask = uploadBytesResumable(fileRef, file)

    return new Promise<string>((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          progress.value = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          )
        },
        (error) => {
          uploading.value = false
          reject(error)
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref)
          uploading.value = false
          resolve(url)
        }
      )
    })
  }

  const uploadMultipleFiles = async (files: File[], basePath: string): Promise<string[]> => {
    const urls: string[] = []
    for (const file of files) {
      const path = `${basePath}/${Date.now()}-${file.name}`
      const url = await uploadFile(file, path)
      urls.push(url)
    }
    return urls
  }

  const deleteFile = async (url: string) => {
    const fileRef = storageRef(storage, url)
    await deleteObject(fileRef)
  }

  const deleteFileByPath = async (path: string) => {
    const fileRef = storageRef(storage, path)
    await deleteObject(fileRef)
  }

  return { uploadFile, uploadMultipleFiles, deleteFile, deleteFileByPath, progress, uploading }
}
