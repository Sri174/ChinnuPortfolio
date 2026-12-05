import { useState } from "react";
import type { FormEvent } from "react";
import { Github, Linkedin, Loader2, Mail, MapPin, Phone, Send, Twitter } from "lucide-react";
import { toast } from "sonner";
import { profile } from "@/data/portfolio";
import { motion } from "framer-motion";
import { Magnetic, Reveal, SplitText } from "@/components/fx";
import { sendContact } from "@/lib/contact";

const quickMessages = [
  "Hi! I'm ready to work",
  "Let's collaborate on a project",
  "I have an exciting opportunity",
  "Let's create something amazing",
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Please enter your name");
    if (!form.email.trim()) return toast.error("Please enter your email");
    if (!form.message.trim()) return toast.error("Please write or pick a message");

    setSending(true);
    const result = await sendContact(form);
    setSending(false);

    if (result.success) {
      toast.success("Message sent! I'll get back to you soon.");
      setForm({ name: "", email: "", message: "" });
    } else {
      toast.error(result.error);
    }
  };

  const details = [
    { Icon: Mail, label: profile.email, href: `mailto:${profile.email}` },
    { Icon: Phone, label: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { Icon: MapPin, label: profile.location, href: undefined },
  ];
  const socials = [
    { Icon: Github, href: profile.githubUrl, label: "GitHub" },
    { Icon: Linkedin, href: profile.linkedinUrl, label: "LinkedIn" },
    { Icon: Twitter, href: profile.twitterUrl, label: "Twitter" },
  ];

  return (
    <section id="contact" className="gt-section !pt-12 md:!pt-16 !pb-24">
      <div className="gt-container">
        <div className="mb-14 md:mb-20">
          <Reveal>
            <span className="gt-eyebrow">06 — Contact</span>
          </Reveal>
          <h2 className="gt-title mt-4 !text-[clamp(2.4rem,7vw,5.2rem)]">
            <SplitText text="Let's build something" />
            <br />
            <SplitText text="extraordinary." className="text-[#ffc300]" delay={0.5} />
          </h2>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal className="lg:order-2">
            <p className="gt-muted max-w-md text-lg leading-relaxed">
              Hiring for an AI/ML or full-stack role, or have a project in mind? Send a message and I&apos;ll
              reply as soon as I can.
            </p>

            <ul className="mt-8 space-y-4">
              {details.map(({ Icon, label, href }) => (
                <li key={label}>
                  {href ? (
                    <a href={href} className="group flex items-center gap-4 text-[#dbe8ff] hover:text-[#ffd60a]">
                      <span className="gt-glass flex h-12 w-12 items-center justify-center !rounded-xl text-[#ffc300]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="break-all">{label}</span>
                    </a>
                  ) : (
                    <div className="flex items-center gap-4 text-[#dbe8ff]">
                      <span className="gt-glass flex h-12 w-12 items-center justify-center !rounded-xl text-[#ffc300]">
                        <Icon className="h-5 w-5" />
                      </span>
                      {label}
                    </div>
                  )}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex gap-3">
              {socials.map(({ Icon, href, label }) => (
                <Magnetic key={label} strength={0.4}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="gt-glass flex h-12 w-12 items-center justify-center !rounded-full text-[#cfe0fa] hover:text-[#ffd60a]"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                </Magnetic>
              ))}
            </div>
          </Reveal>

          <motion.div
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0 round 20px)" }}
            whileInView={{ opacity: 1, clipPath: "inset(0 0 0% 0 round 20px)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <form onSubmit={onSubmit} className="gt-glass space-y-4 p-6 sm:p-8" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gt-name" className="mb-2 block text-sm text-[#9db4d3]">
                    Your name
                  </label>
                  <input
                    id="gt-name"
                    className="gt-input"
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={set("name")}
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label htmlFor="gt-email" className="mb-2 block text-sm text-[#9db4d3]">
                    Your email
                  </label>
                  <input
                    id="gt-email"
                    type="email"
                    className="gt-input"
                    placeholder="jane@company.com"
                    value={form.email}
                    onChange={set("email")}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="gt-message" className="mb-2 block text-sm text-[#9db4d3]">
                  Message
                </label>
                <textarea
                  id="gt-message"
                  rows={5}
                  className="gt-input resize-none"
                  placeholder="Tell me about the role or project..."
                  value={form.message}
                  onChange={set("message")}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {quickMessages.map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setForm((f) => ({ ...f, message: m }))}
                    className="gt-chip !text-xs hover:!border-[#ffc300]/70"
                  >
                    {m}
                  </button>
                ))}
              </div>

              <button type="submit" disabled={sending} className="gt-btn gt-btn-primary w-full disabled:opacity-70">
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                  </>
                ) : (
                  <>
                    Send Message <Send className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
