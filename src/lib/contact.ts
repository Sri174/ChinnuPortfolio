import emailjs from "@emailjs/browser";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";

export type ContactResult = { success: true } | { success: false; error: string };

export async function sendContact(data: {
  name: string;
  email: string;
  message: string;
}): Promise<ContactResult> {
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

  const emailJsConfigured =
    publicKey &&
    serviceId &&
    templateId &&
    publicKey !== "your_public_key_here" &&
    serviceId !== "your_service_id_here" &&
    templateId !== "your_template_id_here";

  if (emailJsConfigured) {
    try {
      emailjs.init(publicKey);
      await emailjs.send(serviceId, templateId, {
        from_name: data.name,
        from_email: data.email,
        message: data.message,
        to_name: "Veerachinnu",
      });
      return { success: true };
    } catch (err) {
      console.error("EmailJS failed, falling back to backend API:", err);
    }
  }

  try {
    const response = await fetch(`${backendUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`Backend API failed: ${response.statusText}`);
    return { success: true };
  } catch (err) {
    console.error("Contact submission failed:", err);
    return {
      success: false,
      error: "Could not send the message right now. Please email me directly.",
    };
  }
}
