import { getDemoUser, getActiveClassroom } from "./auth";

export const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function apiFetch(path: string, options: RequestInit = {}) {
  const user = getDemoUser();
  const activeClass = getActiveClassroom();

  const isFormData = options.body instanceof FormData;

  const defaultHeaders: Record<string, string> = {};
  if (!isFormData) {
    defaultHeaders["Content-Type"] = "application/json";
  }

  if (user) {
    defaultHeaders["X-User-Id"] = user.id;
    defaultHeaders["X-User-Role"] = user.role;
    defaultHeaders["X-User-Email"] = user.email;
  }

  if (activeClass) {
    defaultHeaders["X-Classroom-Id"] = activeClass.id;
  }

  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = text;
    try {
      const errJson = JSON.parse(text);
      msg = errJson.detail || errJson.message || text;
    } catch {
      // Keep raw text
    }
    throw new Error(msg || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export function uploadWithProgress(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<any> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API}${path}`);

    const user = getDemoUser();
    const activeClass = getActiveClassroom();
    if (user) {
      xhr.setRequestHeader("X-User-Id", user.id);
      xhr.setRequestHeader("X-User-Role", user.role);
      xhr.setRequestHeader("X-User-Email", user.email);
    }
    if (activeClass) {
      xhr.setRequestHeader("X-Classroom-Id", activeClass.id);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      const text = xhr.responseText || "";
      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        // Non-JSON response
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data ?? {});
      } else {
        const msg = data?.detail || data?.message || text || `Request failed with status ${xhr.status}`;
        reject(new Error(msg));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading PDF. Please ensure the backend server is running."));
    };

    xhr.send(formData);
  });
}
