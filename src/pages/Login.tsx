import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useVerification } from "@/hooks/useVerification";
import { Loader2, User, Copy, RefreshCw, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { RobloxLogo } from "@/components/RobloxLogo";
import { Wordmark } from "@/components/Wordmark";
import { LanguageSelector } from "@/components/LanguageSelector";
import { redirectToMainLogin } from "@/lib/sso";
import { setPostLoginRedirect, takePostLoginRedirect, peekPostLoginRedirect } from "@/lib/postLoginRedirect";



export default function Login() {
  const navigate = useNavigate();
  const { user, loading: authLoading, setSessionFromToken } = useAuth();
  const { state, setUsername, proceedToEmoji, regenerateEmojis, verify, reset } = useVerification();
  const [copied, setCopied] = useState(false);
  const [settingSession, setSettingSession] = useState(false);
  const [loginMethod, setLoginMethod] = useState<"choose" | "emoji">("choose");
  const [redirecting, setRedirecting] = useState<"roblox" | "discord" | null>(null);


  // Persist any ?grant=TOKEN / ?redirect=/path through the OAuth round-trip
  useEffect(() => {
    try {
      const hash = window.location.hash || "";
      const qIdx = hash.indexOf("?");
      const qs = qIdx >= 0 ? hash.slice(qIdx + 1) : window.location.search.slice(1);
      const params = new URLSearchParams(qs);
      const grant = params.get("grant");
      if (grant) localStorage.setItem("fluxcore_pending_grant", grant);
      setPostLoginRedirect(params.get("redirect"));
      // Leaving the demo: real logins should get the normal owner flow again
      localStorage.removeItem("demo_mode");
    } catch {}
  }, []);

  useEffect(() => {
    if (!authLoading && user) navigate(takePostLoginRedirect() || "/workspaces", { replace: true });
  }, [user, authLoading]);

  // Subdomains have no login page of their own — go straight to fluxcore.works.
  useEffect(() => {
    if (authLoading || user) return;
    redirectToMainLogin(peekPostLoginRedirect() || "/dashboard");
  }, [authLoading, user]);



  useEffect(() => {
    if (state.step === "success" && state.tokenHash && state.email && !settingSession) {
      setSettingSession(true);
      setSessionFromToken(state.tokenHash, state.email).then(({ error }) => {
        if (error) console.error("Session error:", error);
        else navigate(takePostLoginRedirect() || "/workspaces", { replace: true });
        setSettingSession(false);
      });
    }
  }, [state.step, state.tokenHash, state.email]);

  const copyEmojis = () => {
    navigator.clipboard.writeText(state.emojiCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRobloxOAuth = () => {
    if (redirecting) return;
    setRedirecting("roblox");
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const origin = encodeURIComponent(window.location.origin);
    window.location.href = `${supabaseUrl}/functions/v1/roblox-oauth-callback?start=1&origin=${origin}`;
  };

  const handleDiscordOAuth = () => {
    if (redirecting) return;
    setRedirecting("discord");
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const origin = encodeURIComponent(window.location.origin);
    window.location.href = `${supabaseUrl}/functions/v1/discord-oauth-callback?start=1&origin=${origin}`;
  };


  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="public-accent relative flex min-h-screen flex-col bg-background text-foreground">
      <div aria-hidden="true" className="login-backdrop pointer-events-none absolute inset-0">
        <span className="login-aurora login-aurora-a" />
        <span className="login-aurora login-aurora-b" />
        <span className="login-aurora login-aurora-c" />
        <div className="login-veil absolute inset-0" />
      </div>

      <header className="relative flex items-center justify-between border-b border-border/60 px-6 py-5 sm:px-10">
        <Wordmark />
        <button onClick={() => navigate("/")} className="text-sm text-muted-foreground transition-colors hover:text-foreground">Back to home <ArrowRight className="ml-1 inline h-3.5 w-3.5" /></button>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-6 py-16 sm:py-24">
        <div className="w-full max-w-[400px]">
          {/* Choose Method */}
          {loginMethod === "choose" && state.step === "input" && (
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-3 border-l-2 border-primary pl-5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Your Fluxcore workspace</p>
                <h1 className="landing-head text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back.</h1>
                <p className="text-sm leading-relaxed text-muted-foreground">Sign in to manage your group and catch up with your team.</p>
              </div>

              <div className="space-y-2.5">
                <Button
                  onClick={handleRobloxOAuth}
                  disabled={!!redirecting}
                  className="w-full h-12 text-[15px] font-medium rounded-lg border-0 text-primary-foreground bg-primary hover:bg-primary/90 transition-colors"
                >
                  {redirecting === "roblox" ? (
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <RobloxLogo className="w-5 h-5 mr-2" />
                  )}
                  {redirecting === "roblox" ? "Redirecting to Roblox…" : "Continue with Roblox"}
                </Button>


                <Button
                  onClick={handleDiscordOAuth}
                  disabled={!!redirecting}
                  className="w-full h-12 text-[15px] font-medium rounded-lg border border-border bg-card hover:bg-muted text-foreground"
                >
                  {redirecting === "discord" ? (
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <svg className="w-5 h-5 mr-2 text-foreground" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M20.317 4.369A19.79 19.79 0 0 0 16.558 3a.074.074 0 0 0-.079.037 13.83 13.83 0 0 0-.61 1.25 18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 5.683 4.369a.07.07 0 0 0-.032.027C2.533 9.046 1.68 13.58 2.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.029.078.078 0 0 0 .084-.028 14.23 14.23 0 0 0 1.226-1.994.076.076 0 0 0-.042-.106 13.11 13.11 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.075.075 0 0 1 .078-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .079.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.077.077 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.673-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.331c-1.182 0-2.157-1.086-2.157-2.42 0-1.333.956-2.418 2.157-2.418 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419zm7.974 0c-1.182 0-2.157-1.086-2.157-2.42 0-1.333.955-2.418 2.157-2.418 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419z"/>
                    </svg>
                  )}
                  {redirecting === "discord" ? "Redirecting to Discord…" : "Continue with Discord"}
                </Button>


                <Button
                  onClick={() => setLoginMethod("emoji")}
                  variant="ghost"
                  className="w-full h-12 rounded-lg text-[15px] font-medium border border-border bg-card hover:bg-muted text-foreground"
                >
                  <User className="w-4 h-4 mr-2" />
                  Verify with bio code
                </Button>
              </div>



              <p className="text-xs text-center text-muted-foreground">
                By signing in, you agree to our{" "}
                <button onClick={() => navigate("/terms")} className="text-foreground hover:underline">Terms</button>{" "}
                and{" "}
                <button onClick={() => navigate("/privacy")} className="text-foreground hover:underline">Privacy Policy</button>
              </p>
            </div>
          )}

          {/* Bio Code Login - Username */}
          {loginMethod === "emoji" && state.step === "input" && (
            <div className="space-y-6 animate-scale-in">
              <div className="space-y-2">
                <h1 className="landing-head text-2xl font-bold tracking-tight">Bio code verification</h1>
                <p className="text-sm text-muted-foreground">Verify your Roblox account with a one-time bio code</p>
              </div>
              <div className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Roblox username"
                    value={state.robloxUsername}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-10 h-12 bg-muted border-border focus:border-primary"
                    onKeyDown={(e) => e.key === "Enter" && proceedToEmoji()}
                  />
                </div>
                {state.error && <p className="text-destructive text-sm">{state.error}</p>}
                <Button onClick={proceedToEmoji} className="w-full h-12 rounded-lg border-0 bg-primary text-primary-foreground shadow-none hover:bg-primary/90">
                  Continue <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
                <button onClick={() => setLoginMethod("choose")} className="text-xs text-muted-foreground hover:text-foreground transition-colors w-full text-center">
                  ← Back to sign in options
                </button>
              </div>
            </div>
          )}

          {/* Code Step */}
          {state.step === "emoji" && (
            <div className="space-y-6 animate-scale-in">
              <div className="space-y-2">
                <h1 className="landing-head text-2xl font-bold tracking-tight">Verify identity</h1>
                <p className="text-sm text-muted-foreground">
                  Paste this code at the <strong className="text-foreground">start</strong> of your Roblox bio
                </p>
              </div>
              <div className="bg-muted rounded-xl p-4 space-y-3">
                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Verification Code</p>
                <div className="font-mono text-base sm:text-lg leading-relaxed break-all select-all tracking-tight text-foreground bg-background/40 rounded-lg px-3 py-2.5 border border-border/40">
                  {state.emojiCode}
                </div>
                <div className="flex gap-2">
                  <Button onClick={copyEmojis} variant="secondary" size="sm" className="flex-1 press-shrink">
                    <Copy className="w-3 h-3 mr-1" /> {copied ? "Copied!" : "Copy"}
                  </Button>
                  <Button onClick={regenerateEmojis} variant="ghost" size="sm" className="press-shrink">
                    <RefreshCw className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Copy the code above</li>
                <li>Open your Roblox profile settings</li>
                <li>Paste it at the start of your bio</li>
                <li>Click "Verify" below</li>
              </ol>
              <Button onClick={verify} className="w-full h-12 rounded-lg border-0 bg-primary text-primary-foreground shadow-none hover:bg-primary/90">Verify & Sign In</Button>
            </div>
          )}

          {/* Checking */}
          {state.step === "checking" && (
            <div className="space-y-6 text-center animate-fade-in">
              <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-foreground">Verifying...</h2>
                <p className="text-muted-foreground text-sm">Checking your Roblox bio</p>
              </div>
            </div>
          )}

          {/* Success */}
          {state.step === "success" && (
            <div className="space-y-6 text-center animate-fade-in">
              {settingSession ? (
                <>
                  <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
                  <p className="text-foreground font-semibold">Signing you in...</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-success" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground">Verified!</h2>
                </>
              )}
            </div>
          )}

          {/* Failed */}
          {state.step === "failed" && (
            <div className="space-y-6 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-foreground">Verification Failed</h2>
                <p className="text-destructive text-sm">{state.error}</p>
              </div>
              <Button onClick={() => { reset(); setLoginMethod("choose"); }} className="w-full" variant="outline">Try Again</Button>
            </div>
          )}

        </div>
      </main>

      <footer className="relative flex items-center justify-between gap-4 border-t border-border/60 px-6 py-5 text-xs text-muted-foreground sm:px-10">
        <LanguageSelector />
        <span>Fluxcore · Group management</span>
      </footer>
    </div>
  );
}
