import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import config from "../../../keystatic.config";
import { Studio } from "@/components/cms/Studio";
import { StudioLogin } from "@/components/cms/StudioLogin";
import { CMS_REPO } from "@/lib/cms";

export const dynamic = "force-dynamic";

const missing = () =>
  config.storage.kind === "github"
    ? ["KEYSTATIC_GITHUB_CLIENT_ID", "KEYSTATIC_GITHUB_CLIENT_SECRET", "KEYSTATIC_SECRET", "NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG"].filter(
        (k) => !process.env[k]
      )
    : [];

export default function Page({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  const gaps = missing();
  if (gaps.length) {
    return (
      <main className="cms-setup">
        <h1>PRCUISA Studio is almost ready</h1>
        <p>
          The dashboard needs a GitHub App to sign in and save changes. Follow{" "}
          <a href={`https://github.com/${CMS_REPO}/blob/main/docs/CMS.md`}>docs/CMS.md</a>, then add these environment variables in Vercel and
          redeploy:
        </p>
        <ul>
          {gaps.map((k) => (
            <li key={k}>
              <code>{k}</code>
            </li>
          ))}
        </ul>
      </main>
    );
  }

  if (config.storage.kind === "github") {
    const jar = cookies();
    // The refresh token alone is enough: Keystatic renews the access token itself.
    const signedIn = jar.has("keystatic-gh-access-token") || jar.has("keystatic-gh-refresh-token");
    if (!signedIn) {
      const error = typeof searchParams?.error === "string" ? searchParams.error : undefined;
      return <StudioLogin error={error} />;
    }
    // Sent here from a carousel or preview page while signed out: go back once the token is in place.
    const back = jar.get("cms-return")?.value;
    if (back && jar.has("keystatic-gh-access-token") && /^\/(carousel(\/[\w-]+)?|preview\/[\w-]+(\/id)?)$/.test(back)) redirect(back);
  }

  return <Studio mode={config.storage.kind === "github" ? "github" : "local"} />;
}
