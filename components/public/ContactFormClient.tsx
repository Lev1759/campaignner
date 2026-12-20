"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { contactMessageSchema } from "@/lib/validation/schemas";
import type { z } from "zod";

type ContactInput = z.infer<typeof contactMessageSchema>;

interface ContactFormClientProps {
  initialSubject?: string;
  initialMessage?: string;
}

export function ContactFormClient({
  initialSubject = "",
  initialMessage = "",
}: ContactFormClientProps) {
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<ContactInput>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: initialSubject,
      message: initialMessage,
    },
  });

  async function onSubmit(values: ContactInput) {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || "Unable to send message");
        return;
      }
      setSubmitted(true);
      toast.success("Inquiry sent to Campaignner administration");
      form.reset();
    } catch {
      toast.error("Network error sending inquiry");
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-white/40 bg-[#0266FC] p-6 space-y-3 text-white">
        <h3 className="text-base font-bold text-white">Message Sent</h3>
        <p className="text-sm text-white/95">
          Thank you for contacting Campaignner. Our admin team will review your
          request and respond to your email address shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-2 rounded-3xl bg-white px-5 py-2 text-sm font-semibold text-[#0266FC] hover:bg-white/90 cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  }

  const inputClassName =
    "w-full rounded-2xl border border-white/40 bg-[#0266FC] px-4 py-2.5 text-sm text-white placeholder:text-white/70 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/40";

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-white mb-1">
            Full Name
          </label>
          <input
            type="text"
            {...form.register("name")}
            placeholder="Your full name"
            className={inputClassName}
          />
          {form.formState.errors.name && (
            <p className="mt-1 text-xs text-white font-medium">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-1">
            Email Address
          </label>
          <input
            type="email"
            {...form.register("email")}
            placeholder="you@example.com"
            className={inputClassName}
          />
          {form.formState.errors.email && (
            <p className="mt-1 text-xs text-white font-medium">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white mb-1">
          Subject
        </label>
        <input
          type="text"
          {...form.register("subject")}
          placeholder="e.g. Edit Request: Candidate Name"
          className={inputClassName}
        />
        {form.formState.errors.subject && (
          <p className="mt-1 text-xs text-white font-medium">
            {form.formState.errors.subject.message}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-white mb-1">
          Message
        </label>
        <textarea
          rows={5}
          {...form.register("message")}
          placeholder="Describe the requested edit or inquiry..."
          className={inputClassName}
        />
        {form.formState.errors.message && (
          <p className="mt-1 text-xs text-white font-medium">
            {form.formState.errors.message.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={form.formState.isSubmitting}
        className="rounded-3xl bg-white px-6 py-2.5 text-sm font-semibold text-[#0266FC] hover:bg-white/90 disabled:opacity-60 transition-colors cursor-pointer"
      >
        {form.formState.isSubmitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
