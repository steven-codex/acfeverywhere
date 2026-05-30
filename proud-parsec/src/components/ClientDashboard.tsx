import { useMemo, useState } from "react";
import type { FormEvent } from "react";

type Project = {
  id: string;
  name: string;
};

type Field = {
  id: string;
  key: string;
  value: string;
};

type RequestHeaders = {
  "x-user-id": string;
  "x-user-email": string;
  "x-user-role": string;
  "x-subscription-status": string;
};

function buildHeaders(
  userId: string,
  userEmail: string,
  role: "developer" | "client",
  subscription: "free" | "pro",
): RequestHeaders {
  return {
    "x-user-id": userId.trim(),
    "x-user-email": userEmail.trim(),
    "x-user-role": role,
    "x-subscription-status": subscription,
  };
}

export default function ClientDashboard() {
  const [userId, setUserId] = useState("dev-001");
  const [userEmail, setUserEmail] = useState("owner@example.com");
  const [subscription, setSubscription] = useState<"free" | "pro">("free");
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [isLoadingFields, setIsLoadingFields] = useState(false);
  const [isSavingField, setIsSavingField] = useState(false);
  const [message, setMessage] = useState("Isi user info lalu klik Load Projects.");
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [fields, setFields] = useState<Field[]>([]);
  const [fieldKey, setFieldKey] = useState("");
  const [fieldValue, setFieldValue] = useState("");
  const [isGeneratingToken, setIsGeneratingToken] = useState(false);
  const [publishToken, setPublishToken] = useState("");
  const [embedSnippet, setEmbedSnippet] = useState("");

  const authHeaders = useMemo(
    () => buildHeaders(userId, userEmail, "developer", subscription),
    [userId, userEmail, subscription],
  );

  async function loadProjects() {
    setIsLoadingProjects(true);
    setMessage("Loading projects...");
    try {
      const response = await fetch("/api/v1/projects", {
        method: "GET",
        headers: authHeaders,
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Failed to load projects.");
      }

      const loadedProjects = result.data.projects as Project[];
      setProjects(loadedProjects);
      if (loadedProjects.length > 0) {
        const first = loadedProjects[0];
        setSelectedProjectId(first.id);
        setMessage(`Loaded ${loadedProjects.length} project(s).`);
        await loadFields(first.id, authHeaders);
      } else {
        setFields([]);
        setSelectedProjectId("");
        setMessage("Belum ada project. Buat project via endpoint developer.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unknown error.");
    } finally {
      setIsLoadingProjects(false);
    }
  }

  async function loadFields(projectId: string, headers = authHeaders) {
    if (!projectId) return;
    setIsLoadingFields(true);
    setMessage("Loading fields...");
    try {
      const response = await fetch(`/api/v1/fields?projectId=${projectId}`, {
        method: "GET",
        headers,
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Failed to load fields.");
      }
      const loadedFields = result.data.fields as Field[];
      setFields(loadedFields);
      setMessage(`Loaded ${loadedFields.length} field(s).`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unknown error.");
    } finally {
      setIsLoadingFields(false);
    }
  }

  async function handleSaveField(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedProjectId) {
      setMessage("Pilih project dulu sebelum simpan field.");
      return;
    }

    setIsSavingField(true);
    setMessage("Saving field...");
    try {
      const response = await fetch("/api/v1/fields", {
        method: "POST",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: selectedProjectId,
          key: fieldKey,
          value: fieldValue,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Failed to save field.");
      }
      setFieldKey("");
      setFieldValue("");
      setMessage("Field berhasil disimpan.");
      await loadFields(selectedProjectId);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unknown error.");
    } finally {
      setIsSavingField(false);
    }
  }

  async function generatePublishToken() {
    if (!selectedProjectId) {
      setMessage("Pilih project dulu sebelum generate token.");
      return;
    }
    setIsGeneratingToken(true);
    setMessage("Generating publish token...");
    try {
      const response = await fetch("/api/v1/publish-token", {
        method: "POST",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: selectedProjectId,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Failed to generate publish token.");
      }

      const token = result.data.token as string;
      setPublishToken(token);
      const snippet = `<script src="${window.location.origin}/sdk.js" data-project-token="${token}"></script>`;
      setEmbedSnippet(snippet);
      setMessage("Publish token generated. Copy script snippet.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unknown error.");
    } finally {
      setIsGeneratingToken(false);
    }
  }

  async function copySnippet() {
    if (!embedSnippet) return;
    await navigator.clipboard.writeText(embedSnippet);
    setMessage("Snippet copied.");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-8 text-zinc-900 sm:px-6">
      <header className="rounded-xl border border-zinc-200 bg-white p-5">
        <h1 className="text-2xl font-semibold">Client Dashboard (MVP)</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Tampilan ini dibuat supaya klien bisa update konten tanpa ngoding.
        </p>
      </header>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-medium">User Session (temporary header auth)</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block text-zinc-700">User ID</span>
            <input
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-zinc-700">User Email</span>
            <input
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            />
          </label>
          <label className="text-sm sm:col-span-2">
            <span className="mb-1 block text-zinc-700">Subscription</span>
            <select
              value={subscription}
              onChange={(e) => setSubscription(e.target.value as "free" | "pro")}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <option value="free">free</option>
              <option value="pro">pro</option>
            </select>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-medium">Embed Script Generator</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Generate publish token agar website client tidak expose project id mentah.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={() => void generatePublishToken()}
            disabled={!selectedProjectId || isGeneratingToken}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGeneratingToken ? "Generating..." : "Generate Token"}
          </button>
          <button
            onClick={() => void copySnippet()}
            disabled={!embedSnippet}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Copy Snippet
          </button>
        </div>
        {publishToken && (
          <p className="mt-3 break-all rounded-lg bg-zinc-50 p-3 text-xs text-zinc-700">
            Token: {publishToken}
          </p>
        )}
        {embedSnippet && (
          <pre className="mt-3 overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100">
            {embedSnippet}
          </pre>
        )}
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={loadProjects}
            disabled={isLoadingProjects}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoadingProjects ? "Loading..." : "Load Projects"}
          </button>
          <p className="text-sm text-zinc-600">{message}</p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block text-zinc-700">Select Project</span>
            <select
              value={selectedProjectId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedProjectId(id);
                void loadFields(id);
              }}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <option value="">-- pilih project --</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              onClick={() => void loadFields(selectedProjectId)}
              disabled={!selectedProjectId || isLoadingFields}
              className="w-full rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoadingFields ? "Refreshing..." : "Refresh Fields"}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-medium">Edit Content Field</h2>
        <form onSubmit={handleSaveField} className="mt-4 grid gap-3">
          <label className="text-sm">
            <span className="mb-1 block text-zinc-700">Field Key</span>
            <input
              value={fieldKey}
              onChange={(e) => setFieldKey(e.target.value)}
              placeholder="hero_title"
              required
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-zinc-700">Field Value</span>
            <textarea
              value={fieldValue}
              onChange={(e) => setFieldValue(e.target.value)}
              placeholder="Konten yang akan ditampilkan di website statis."
              required
              rows={4}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            />
          </label>
          <button
            type="submit"
            disabled={isSavingField || !selectedProjectId}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSavingField ? "Saving..." : "Save Field"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-medium">Current Fields</h2>
        <ul className="mt-3 space-y-2">
          {fields.length === 0 && <li className="text-sm text-zinc-500">Belum ada field.</li>}
          {fields.map((field) => (
            <li key={field.id} className="rounded-lg border border-zinc-200 p-3">
              <p className="text-sm font-medium">{field.key}</p>
              <p className="mt-1 text-sm text-zinc-700">{field.value}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
