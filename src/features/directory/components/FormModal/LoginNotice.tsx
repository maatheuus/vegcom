import { getAccessToken } from "@/shared/api/axios/axiosInstance";

/** Says up front that sending needs an account, instead of at the end. */
export function LoginNotice({ subject }: { subject: string }) {
  // Forms only render once opened, in the browser.
  if (getAccessToken()) return null;

  return (
    <p className="rounded-2xl bg-green-100/70 px-4 py-3 text-xs leading-relaxed text-green-500">
      Para enviar {subject}, você vai entrar com sua conta. O que você preencher
      fica guardado.
    </p>
  );
}
