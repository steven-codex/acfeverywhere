import { useState } from "react";

type CreatedField = {
  key: string;
  type: "text" | "image" | "link";
};

export default function ImportWizard() {
  const [userId, setUserId] = useState("dev-001");
  const [userEmail, setUserEmail] = useState("owner@example.com");
  const [subscription, setSubscription] = useState<"free" | "pro">("free");
  const [projectName, setProjectName] = useState("Imported Landing Page");
  const [htmlInput, setHtmlInput] = useState(`<section>
  <h1>Grow Your Business Faster</h1>
  <p>Simple marketing page for your product.</p>
  <img src="https://placehold.co/800x320?text=Hero" alt="hero image" />
  <a href="https://example.com/signup">Start Free Trial</a>
</section>`);
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState("Paste HTML lalu klik Generate.");
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [token, setToken] = useState("");
  const [createdFields, setCreatedFields] = useState<CreatedField[]>([]);

  async function generateIntegration() {
    setIsGenerating(true);
    setStatus("Generating import...");
    try {
      const response = await fetch("/api/v1/import-html", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId.trim(),
          "x-user-email": userEmail.trim(),
          "x-user-role": "developer",
          "x-subscription-status": subscription,
        },
        body: JSON.stringify({
          html: htmlInput,
          projectName,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Generate failed.");
      }

      setGeneratedHtml(result.data.modifiedHtml as string);
      setToken(result.data.token as string);
      setCreatedFields(result.data.createdFields as CreatedField[]);
      setStatus(
        result.data.reachedFieldLimit
          ? "Import selesai, tapi kena field limit plan saat ini."
          : "Import selesai. HTML siap dicopy.",
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unknown error.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function copyHtml() {
    if (!generatedHtml) return;
    await navigator.clipboard.writeText(generatedHtml);
    setStatus("Modified HTML copied.");
  }

  async function copyToken() {
    if (!token) return;
    await navigator.clipboard.writeText(token);
    setStatus("Publish token copied.");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-8 text-zinc-900 sm:px-6">
      <header className="rounded-xl border border-zinc-200 bg-white p-5">
        <h1 className="text-2xl font-semibold">Auto Integration Wizard (MVP)</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Paste HTML sederhana, lalu generate versi yang sudah terpasang ACF attributes + SDK token.
        </p>
      </header>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-medium">Session</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="User ID"
            className="rounded-lg border border-zinc-300 px-3 py-2"
          />
          <input
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            placeholder="User Email"
            className="rounded-lg border border-zinc-300 px-3 py-2"
          />
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Project Name"
            className="rounded-lg border border-zinc-300 px-3 py-2 sm:col-span-2"
          />
          <select
            value={subscription}
            onChange={(e) => setSubscription(e.target.value as "free" | "pro")}
            className="rounded-lg border border-zinc-300 px-3 py-2 sm:col-span-2"
          >
            <option value="free">free</option>
            <option value="pro">pro</option>
          </select>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-medium">Input HTML</h2>
        <textarea
          value={htmlInput}
          onChange={(e) => setHtmlInput(e.target.value)}
          rows={14}
          className="mt-3 w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-xs"
        />
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={() => void generateIntegration()}
            disabled={isGenerating}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {isGenerating ? "Generating..." : "Generate Integration"}
          </button>
          <p className="text-sm text-zinc-600">{status}</p>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-medium">Generated Output</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => void copyHtml()}
            disabled={!generatedHtml}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm disabled:opacity-60"
          >
            Copy Modified HTML
          </button>
          <button
            onClick={() => void copyToken()}
            disabled={!token}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm disabled:opacity-60"
          >
            Copy Publish Token
          </button>
        </div>
        {token && <p className="mt-3 break-all rounded bg-zinc-50 p-2 text-xs">Token: {token}</p>}
        <pre className="mt-3 max-h-96 overflow-auto rounded bg-zinc-900 p-3 text-xs text-zinc-100">
          {generatedHtml || "No output yet."}
        </pre>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-medium">Generated Fields</h2>
        <ul className="mt-3 space-y-2">
          {createdFields.length === 0 && (
            <li className="text-sm text-zinc-500">Belum ada field yang dibuat.</li>
          )}
          {createdFields.map((field) => (
            <li key={field.key} className="rounded border border-zinc-200 p-2 text-sm">
              <span className="font-medium">{field.key}</span>{" "}
              <span className="text-zinc-500">({field.type})</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

