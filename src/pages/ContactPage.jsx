import { useState } from "react";
import { portfolioData } from "../data/portfolioData";
import { useTransitionContext } from "../context/hooks";
import useTime from "../hooks/useTime";
import { soundEngine } from "../utils/sound";
import Button from "../components/common/Button";
import Icon from "../components/ui/Icon";

const { personalInfo, about } = portfolioData;
const FORM_ENDPOINT = import.meta.env.VITE_CONTACT_FORM_ENDPOINT || "";

/**
 * Clean, distraction-free dark brutalist contact sheet.
 * The interactive Space Arena lives separately at /lab.
 */
const ContactPage = () => {
  const { navigateWithTransition } = useTransitionContext();
  const time = useTime({ hour12: true, showZone: true });

  const [copied, setCopied] = useState(false);
  const [briefCopied, setBriefCopied] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [launchPhase, setLaunchPhase] = useState("idle");

  const [formState, setFormState] = useState({
    name: "",
    email: "",
    scope: "Full Stack Role",
    message: "",
  });

  const buildMailtoHref = () => {
    const subject = `[${formState.scope}] Inquiry from ${formState.name}`;
    const body = `Name: ${formState.name}\nReply Email: ${formState.email}\nScope: ${formState.scope}\n\n${formState.message || "(No message body provided)"}`;
    return `mailto:${personalInfo.contact.emailLabel}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const buildPlainBrief = () =>
    `To: ${personalInfo.contact.emailLabel}\nSubject: [${formState.scope}] Inquiry from ${formState.name}\nFrom: ${formState.name} <${formState.email}>\nScope: ${formState.scope}\n\n${formState.message || "(No message body provided)"}`;

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainBrief());
      setBriefCopied(true);
      soundEngine.playPing(840);
      setTimeout(() => setBriefCopied(false), 2200);
    } catch {
      // ignore clipboard errors when blocked
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.contact.emailLabel);
      setCopied(true);
      soundEngine.playPing(840);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.assign(personalInfo.contact.email);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) return;
    setSubmitError("");
    soundEngine.playThock();

    if (FORM_ENDPOINT) {
      setLaunchPhase("sending");
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(formState),
        });
        if (!res.ok) throw new Error("Endpoint returned an error.");
        setLaunchPhase("sent");
        return;
      } catch {
        setSubmitError(
          "Direct delivery failed — brief copied below so you can send it manually."
        );
        setLaunchPhase("idle");
        await handleCopyBrief();
        return;
      }
    }

    await handleCopyBrief();
    setLaunchPhase("sent");
  };

  const scopeOptions = [
    "Full Stack Role",
    "GenAI / RAG",
    "Freelance Build",
    "Collaboration",
  ];

  const channels = [
    { label: "LinkedIn", href: personalInfo.contact.linkedin, value: "/in/imavinashsingh" },
    { label: "GitHub", href: personalInfo.contact.github, value: "@iamavinashsingh" },
    { label: "Twitter / X", href: personalInfo.contact.twitter, value: "@AvinasTweets" },
  ];

  return (
    <section
      data-blueprint="Contact"
      className="min-h-screen bg-black text-[#f5f5f5] px-6 md:px-10 pt-28 md:pt-36 pb-16 border-b border-white/15"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/15">
          <Button
            label="Back Home"
            variant="outline"
            onClick={() => navigateWithTransition("/")}
            icon={<Icon name="ri-arrow-left-line" className="text-sm" />}
            className="!px-5 !py-2.5"
          />
          <span className="font-mono text-[11px] uppercase tracking-widest text-white/60">
            IST {time}
          </span>
        </div>

        <div className="py-12 md:py-16 border-b border-white/15">
          <h1 className="font-display font-bold uppercase text-[13vw] sm:text-[10vw] md:text-[7.5rem] leading-[0.86] tracking-tighter text-white">
            Get In Touch
          </h1>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="text-left font-sans text-2xl sm:text-3xl md:text-5xl font-light tracking-tight text-white/90 hover:text-white transition-colors break-all"
              data-cursor-label={copied ? "COPIED ✓" : "COPY"}
            >
              {personalInfo.contact.emailLabel}
            </button>
            <Button
              label={copied ? "Email Copied ✓" : "Copy Email"}
              variant="outline"
              onClick={handleCopyEmail}
            />
          </div>
        </div>

        <div className="pt-12 md:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Direct Channels & Orbit Lab Link */}
          <div className="lg:col-span-4 space-y-10">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/60 block mb-4">
                Direct Channels
              </span>
              <div className="border-t border-white/15">
                {channels.map((ch) => (
                  <a
                    key={ch.label}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-4 border-b border-white/15 flex items-center justify-between gap-4 text-white hover:pl-2 transition-all"
                    data-cursor-pointer
                  >
                    <div>
                      <div className="font-display text-xl font-bold uppercase tracking-tight">
                        {ch.label}
                      </div>
                      <div className="font-mono text-[11px] text-white/60">
                        {ch.value}
                      </div>
                    </div>
                    <Icon name="ri-arrow-right-up-line" className="text-lg" />
                  </a>
                ))}
              </div>
            </div>

            <div className="space-y-2 font-mono text-[11px] uppercase tracking-widest text-white/60">
              <div className="text-white">Location</div>
              <div>{personalInfo.location} · {personalInfo.coordinates}</div>
              <div>Remote &amp; Relocation Open</div>
            </div>

            <div className="pt-6 border-t border-white/15 flex flex-col items-start gap-4">
              <a
                href={about.resumeLink}
                download="Resume_Avinash_Singh_FullStack.pdf"
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-white hover:opacity-75 transition-opacity"
                data-cursor-pointer
              >
                <span>Download Resume PDF</span>
                <Icon name="ri-arrow-down-line" className="text-xs" />
              </a>
              <button
                type="button"
                onClick={() => navigateWithTransition("/lab")}
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-white/70 hover:text-white transition-colors"
                data-cursor-pointer
              >
                <span>Play Space Arena in Orbit Lab</span>
                <Icon name="ri-arrow-right-up-line" className="text-xs" />
              </button>
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="lg:col-span-8">
            {launchPhase === "sent" ? (
              <div className="p-8 sm:p-12 border border-white/20 bg-neutral-950 space-y-6">
                <span className="font-mono text-[11px] uppercase tracking-widest text-white/65 block">
                  {FORM_ENDPOINT
                    ? "Transmission Delivered"
                    : briefCopied
                    ? "Brief Copied to Clipboard ✓"
                    : "Brief Prepared"}
                </span>
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight leading-none text-white">
                  {FORM_ENDPOINT ? "Message Received" : "Ready to Send"}
                </h2>
                <p className="font-sans text-base text-white/80 max-w-xl leading-relaxed">
                  {FORM_ENDPOINT
                    ? `Thanks, ${formState.name}. Your ${formState.scope} brief has been sent to ${personalInfo.contact.emailLabel}.`
                    : `Thanks, ${formState.name}. Open your email client below addressed to ${personalInfo.contact.emailLabel}${briefCopied ? " (also copied to clipboard)." : "."}`}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  {!FORM_ENDPOINT && (
                    <Button
                      label="Open Mail App"
                      href={buildMailtoHref()}
                      variant="filled"
                      icon={<Icon name="ri-arrow-right-up-line" className="text-sm" />}
                    />
                  )}
                  <Button
                    label={briefCopied ? "Copied ✓" : "Copy Brief"}
                    onClick={handleCopyBrief}
                    variant={FORM_ENDPOINT ? "filled" : "outline"}
                  />
                  <Button
                    label="Send Another"
                    onClick={() => {
                      setLaunchPhase("idle");
                      setBriefCopied(false);
                      setSubmitError("");
                      setFormState({
                        name: "",
                        email: "",
                        scope: "Full Stack Role",
                        message: "",
                      });
                    }}
                    variant="outline"
                  />
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                {submitError && (
                  <p className="p-4 border border-white/30 bg-white/10 font-sans text-sm text-white">
                    {submitError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <label className="flex flex-col gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-white/65">
                      01 // Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Your name or team"
                      className="w-full bg-transparent border-b border-white/25 focus:border-white py-3 font-sans text-base text-white placeholder:text-white/40 focus:outline-none transition-colors"
                    />
                  </label>

                  <label className="flex flex-col gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-white/65">
                      02 // Email *
                    </span>
                    <input
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="you@company.com"
                      className="w-full bg-transparent border-b border-white/25 focus:border-white py-3 font-sans text-base text-white placeholder:text-white/40 focus:outline-none transition-colors"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-white/65">
                    03 // Scope
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {scopeOptions.map((opt) => {
                      const selected = formState.scope === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            soundEngine.playTick();
                            setFormState((prev) => ({ ...prev, scope: opt }));
                          }}
                          className={`px-4 py-2 rounded-full border font-mono text-[11px] uppercase tracking-wider transition-colors ${
                            selected
                              ? "bg-white text-black border-white font-semibold"
                              : "border-white/25 text-white/75 hover:border-white hover:text-white"
                          }`}
                          data-cursor-pointer
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-white/65">
                    04 // Brief
                  </span>
                  <textarea
                    rows={4}
                    value={formState.message}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Role details, project goals, timeline, or just say hello."
                    className="w-full bg-transparent border-b border-white/25 focus:border-white py-3 font-sans text-base text-white placeholder:text-white/40 focus:outline-none transition-colors resize-none"
                  />
                </label>

                <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-white/60">
                    {FORM_ENDPOINT ? "Direct Transmission" : "Copies brief + prepares mail draft"}
                  </span>
                  <button
                    type="submit"
                    disabled={launchPhase === "sending"}
                    className="inline-flex items-center gap-2.5 bg-white text-black px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 disabled:opacity-60 transition-colors"
                    data-cursor-pointer
                  >
                    <span>
                      {launchPhase === "sending"
                        ? "Sending..."
                        : FORM_ENDPOINT
                        ? "Send Brief"
                        : "Prepare Brief"}
                    </span>
                    <Icon name="ri-send-plane-fill" className="text-sm" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
