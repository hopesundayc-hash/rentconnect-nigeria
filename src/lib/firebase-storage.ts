import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "./firebase";

export async function uploadFile(
  file: File,
  path: string
): Promise<string> {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
}

export async function uploadPropertyImages(
  files: File[],
  propertyId: string
): Promise<string[]> {
  const urls: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const path = `properties/${propertyId}/${Date.now()}_${files[i].name}`;
    const url = await uploadFile(files[i], path);
    urls.push(url);
  }
  return urls;
}

export async function uploadVerificationDoc(
  file: File,
  userId: string
): Promise<string> {
  const path = `verification/${userId}/${Date.now()}_${file.name}`;
  return uploadFile(file, path);
}

export async function uploadVerificationVideo(
  file: File,
  userId: string
): Promise<string> {
  const path = `verification/${userId}/video_${Date.now()}.webm`;
  return uploadFile(file, path);
}

export async function uploadOwnershipDoc(
  file: File,
  userId: string
): Promise<string> {
  const path = `verification/${userId}/ownership_${Date.now()}_${file.name}`;
  return uploadFile(file, path);
}

export async function uploadReportEvidence(
  file: File,
  reporterId: string
): Promise<string> {
  const path = `reports/${reporterId}/${Date.now()}_${file.name}`;
  return uploadFile(file, path);
}

export async function deleteFile(url: string): Promise<void> {
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch {
    // File may not exist, ignore
  }
}
