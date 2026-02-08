import LoginForm from "@/components/LoginForm";
import LanguageToggle from "@/components/LanguageToggle";
import { getPreferredLanguage } from "@/lib/i18n/preferences";
import { getDictionary } from "@/lib/i18n";

export default async function LoginPage() {
  const lang = await getPreferredLanguage();
  const dict = getDictionary(lang);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <div className="mb-6 flex justify-end">
        <LanguageToggle current={lang} />
      </div>
      <LoginForm
        labels={{
          email: dict.email,
          password: dict.password,
          continue: dict.continue,
          loginTitle: dict.loginTitle,
          loginSubtitle: dict.loginSubtitle,
        }}
      />
    </main>
  );
}
