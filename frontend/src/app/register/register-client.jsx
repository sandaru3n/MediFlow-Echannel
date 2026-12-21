"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CalendarCheck, FlaskConical, Languages, RefreshCw, ShieldCheck, UserPlus } from "lucide-react";
import { Alert, Button, Card, Field, Input, btnClass } from "@/components/kit";
import { SiteHeader } from "@/components/layout";
import { useT } from "@/i18n";
import { homeFor, useAuth } from "@/lib/auth";
import { patientLogin, patientRegister } from "@/lib/backend";
import { patientRegisterSchema } from "@/lib/validation";

const safeNext = (n) => (n && n.startsWith("/") && !n.startsWith("//") ? n : null);

export default function RegisterClient() {
  const { t } = useT();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { user, roles, loading } = useAuth();

  const benefits = [
    [CalendarCheck, t("register.b1")],
    [RefreshCw, t("register.b2")],
    [FlaskConical, t("register.b3")],
    [Languages, t("register.b4")],
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" tabIndex={-1} className="mx-auto grid w-full max-w-5xl flex-1 items-start gap-8 px-4 py-8 outline-none sm:py-12 lg:grid-cols-[1fr_minmax(0,28rem)]">
        <section aria-labelledby="benefits-h" className="hidden rounded-2xl bg-hero p-8 text-primary-foreground lg:block">
          <UserPlus className="size-10 opacity-90" aria-hidden />
          <h2 id="benefits-h" className="mt-4 text-3xl font-bold">{t("register.benefitsTitle")}</h2>
          <p className="mt-2 text-primary-foreground/85">{t("register.benefitsSub")}</p>
          <ul className="mt-8 space-y-4">
            {benefits.map(([Icon, text]) => (
              <li key={text} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/15"><Icon className="size-5" aria-hidden /></span>
                <span className="pt-1.5 font-medium">{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-10 flex items-center gap-2 text-sm text-primary-foreground/85">
            <ShieldCheck className="size-4" aria-hidden />
            {t("register.secure")}
          </p>
        </section>

        <div className="mx-auto w-full max-w-md lg:col-start-2 lg:max-w-none">
          <Card className="p-6 sm:p-8">
            {loading ? null : user ? (
              <div className="space-y-4 text-center">
                <h1 className="text-2xl font-bold">{t("login.signedIn")}</h1>
                <Link href={homeFor(roles)} className={btnClass("primary", "w-full")}>{t("login.goDashboard")}</Link>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <h1 className="text-2xl font-bold">{t("register.title")}</h1>
                  <p className="mt-1 text-muted-foreground">{t("register.patientSub")}</p>
                </div>
                <RegisterFlow next={next} />
              </div>
            )}
          </Card>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("register.haveAccount")}{" "}
            <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-primary hover:underline">
              {t("register.signIn")}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

function RegisterFlow({ next }) {
  const { t, lang } = useT();
  const router = useRouter();
  const { signInPatient } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(patientRegisterSchema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", password: "", agree: false },
  });

  const onSubmit = async (v) => {
    try {
      const res = await patientRegister({
        firstName: v.firstName,
        lastName: v.lastName,
        email: v.email,
        phone: v.phone,
        password: v.password,
      });
      const login = await patientLogin({ phone: v.phone, password: v.password });
      const patient = login.data ?? {};
      signInPatient({
        id: patient.id,
        phone: patient.phone || res.phone || v.phone,
        email: patient.email || res.email || v.email,
        fullName: [patient.firstName || res.firstName || v.firstName, patient.lastName || res.lastName || v.lastName].join(" "),
        language: patient.language || lang,
        accessToken: login.accessToken,
      });
      toast.success(t("register.welcome", { name: v.firstName }));
      router.replace(next ?? "/dashboard");
      router.refresh();
    } catch (err) {
      setError("root", { message: err.message || t("common.errorGeneric") });
    }
  };

  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="reg-first" label={t("register.firstName")} error={errors.firstName && t(errors.firstName.message)}>
          <Input id="reg-first" autoComplete="given-name" invalid={!!errors.firstName} {...register("firstName")} />
        </Field>
        <Field id="reg-last" label={t("register.lastName")} error={errors.lastName && t(errors.lastName.message)}>
          <Input id="reg-last" autoComplete="family-name" invalid={!!errors.lastName} {...register("lastName")} />
        </Field>
      </div>
      <Field id="reg-email" label={t("login.email")} error={errors.email && t(errors.email.message)}>
        <Input id="reg-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="reg-phone" label={t("login.mobile")} error={errors.phone && t(errors.phone.message)}>
        <Input id="reg-phone" type="tel" autoComplete="tel" placeholder="077 123 4567" invalid={!!errors.phone} {...register("phone")} />
      </Field>
      <Field id="reg-password" label={t("login.password")} error={errors.password && t(errors.password.message)}>
        <Input id="reg-password" type="password" autoComplete="new-password" invalid={!!errors.password} {...register("password")} />
      </Field>
      <div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" aria-invalid={!!errors.agree || undefined} {...register("agree")} />
          <span>
            {t("register.agreeA")}{" "}
            <Link href="/terms" target="_blank" className="font-semibold text-primary hover:underline">{t("footer.terms")}</Link>{" "}
            {t("register.agreeAnd")}{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-primary hover:underline">{t("footer.privacy")}</Link>.
          </span>
        </label>
        {errors.agree && <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">{t(errors.agree.message)}</p>}
      </div>
      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        <UserPlus className="size-4" aria-hidden />
        {t("register.createBtn")}
      </Button>
    </form>
  );
}
