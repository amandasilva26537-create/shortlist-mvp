import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Entrar · Moove List" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const mode = "signin" as "signin" | "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);

  const sendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Informe seu e-mail.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
      toast.success("Enviamos um link para criar uma nova senha.");
    } catch (err: any) {
      toast.error(err.message ?? "Não foi possível enviar o e-mail.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/" });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Conta criada. Você já pode entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/" });
      }
    } catch (err: any) {
      toast.error(err.message ?? "Erro ao autenticar");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) {
      toast.error(result.error.message ?? "Erro Google");
      setLoading(false);
      return;
    }
    if (!result.redirected) navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="text-left leading-tight">
              <div className="text-base font-semibold">Moove</div>
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">List</div>
            </div>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "signin" ? "Entrar" : "Criar conta"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Acesso restrito à equipe de recrutamento.
          </p>
        </div>

        <div className="card-elevated p-6">
          {forgot ? (
            <>
              {sent ? (
                <p className="text-sm text-muted-foreground">
                  Se este e-mail estiver cadastrado, você receberá em instantes um link para criar
                  uma nova senha. Verifique também a caixa de spam.
                </p>
              ) : (
                <form onSubmit={sendReset} className="space-y-3">
                  <div>
                    <Label htmlFor="reset-email">E-mail</Label>
                    <Input
                      id="reset-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    Enviar link para criar nova senha
                  </Button>
                </form>
              )}
              <button
                type="button"
                onClick={() => {
                  setForgot(false);
                  setSent(false);
                }}
                className="mt-4 w-full text-center text-xs text-muted-foreground underline"
              >
                Voltar para o login
              </button>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" className="w-full mb-4" onClick={google} disabled={loading}>
                Continuar com Google
              </Button>
              <div className="relative my-4 text-center text-xs text-muted-foreground">
                <span className="bg-card px-2 relative z-10">ou com e-mail</span>
                <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
              </div>
              <form onSubmit={submit} className="space-y-3">
                {mode === "signup" && (
                  <div>
                    <Label htmlFor="name">Nome completo</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                )}
                <div>
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="password">Senha</Label>
                  <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {mode === "signin" ? "Entrar" : "Criar conta"}
                </Button>
              </form>
              <button
                type="button"
                onClick={() => setForgot(true)}
                className="mt-3 w-full text-center text-xs text-primary underline"
              >
                Esqueci minha senha
              </button>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                Acesso restrito à equipe. Novos recrutadores são incluídos por um administrador.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
