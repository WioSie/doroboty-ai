import { useCallback, useRef } from "react";
import { usePostHog } from "@posthog/react";

function safePageName(document: Document) {
  try {
    const filename = new URL(document.location.href).pathname.split("/").pop() ?? "";
    return /^[a-z0-9-]+\.html$/i.test(filename) ? filename : "unknown.html";
  } catch {
    return "unknown.html";
  }
}

export default function HomePage() {
  const posthog = usePostHog();
  const iframe = useRef<HTMLIFrameElement>(null);
  const trackedDocuments = useRef(new WeakSet<Document>());

  const trackEmbeddedPage = useCallback(
    (document: Document) => {
      posthog.capture("embedded_demo_page_view", {
        page: safePageName(document),
      });
    },
    [posthog],
  );

  const handleFrameLoad = useCallback(() => {
    const document = iframe.current?.contentDocument;
    if (!document || trackedDocuments.current.has(document)) return;

    trackedDocuments.current.add(document);
    trackEmbeddedPage(document);

    document.addEventListener("click", (event) => {
      const target = event.target;
      const ElementConstructor = document.defaultView?.Element;
      if (!ElementConstructor || !(target instanceof ElementConstructor)) return;

      const control = target.closest(
        'a, button, input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"], [role="button"]',
      );
      if (!control) return;

      const tag = control.tagName.toLowerCase();
      const inputType = tag === "input" ? control.getAttribute("type")?.toLowerCase() : undefined;
      const controlKind =
        tag === "a"
          ? "link"
          : tag === "button" || control.getAttribute("role") === "button"
            ? "button"
            : inputType === "checkbox" || inputType === "radio"
              ? inputType
              : "input_button";

      posthog.capture("embedded_demo_control_clicked", {
        page: safePageName(document),
        control_kind: controlKind,
      });
    });

    document.addEventListener("submit", () => {
      posthog.capture("embedded_demo_form_submitted", {
        page: safePageName(document),
      });
    });

    document.addEventListener("doroboty:telemetry", (event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (!detail || typeof detail !== "object") return;

      const payload = detail as Record<string, unknown>;
      if (
        payload.name === "demo_sign_in_completed" &&
        (payload.personaType === "candidate" || payload.personaType === "recruiter")
      ) {
        posthog.capture("demo_sign_in_completed", {
          persona_type: payload.personaType,
        });
      }

      if (
        payload.name === "demo_application_submitted" &&
        typeof payload.aiInterviewIncluded === "boolean"
      ) {
        posthog.capture("demo_application_submitted", {
          ai_interview_included: payload.aiInterviewIncluded,
        });
      }
    });

    document.defaultView?.addEventListener("hashchange", () => trackEmbeddedPage(document));
  }, [posthog, trackEmbeddedPage]);

  return (
    <div className="reference-home">
      <iframe
        ref={iframe}
        onLoad={handleFrameLoad}
        title="Mój profil — DoRobory.AI"
        src={`${import.meta.env.BASE_URL}landing-doroboty/konto.html#aplikacje`}
      />
    </div>
  );
}
