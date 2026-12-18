import React, { useState } from "react";

interface ModalProps {
  onClose: () => void;
  // Text to start the message with, such as a question the ask box couldn't answer.
  message?: string;
}

const fieldClass =
  "border border-foreground/15 bg-background px-3 py-2 text-foreground outline-none transition-colors focus:border-foreground/50";
const quietButton =
  "px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-foreground/60 transition-colors hover:text-foreground";
const solidButton =
  "bg-foreground px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-background transition-opacity hover:opacity-85";

const Modal: React.FC<ModalProps> = ({ onClose, message }) => {
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus('submitting');

    try {
        const nameElement = document.getElementById('name') as HTMLInputElement | null;
        const emailElement = document.getElementById('email') as HTMLInputElement | null;
        const messageElement = document.getElementById('message') as HTMLTextAreaElement | null;

        if (nameElement && emailElement && messageElement) {
          const name = nameElement.value;
          const email = emailElement.value;
          const message = messageElement.value;

          const response = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              access_key: "c62f05c1-d405-42b4-a808-88d8fc2ceb92",
              name: name,
              email: email,
              message: message,
            }),
          });
          const result: { success: boolean } = await response.json() as { success: boolean };

          if (result.success) {
            setFormStatus('success');
          } else {
            setFormStatus('error');
          }
        } else {
          // Handle the case where one of the elements is not found
          setFormStatus('error');
        }
      } catch (error) {
        setFormStatus('error');
      }
    };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="field-note w-full p-7 md:w-[36rem]">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Radio · direct line</p>
        <h2 className="mb-5 mt-1 font-serif text-3xl">Write to Abeer</h2>

        {formStatus === 'success' ? (
          <div>
          <p className="text-primary">Sent. I&apos;ll write back soon.</p>
          <button type="button" onClick={onClose} className={`${quietButton} mt-4 -ml-4`}>
            Close
          </button>
          </div>
        ) : formStatus === 'error' ? (
            <div>
          <p className="text-destructive-foreground">Something went wrong. Please try again later.</p>
          <button type="button" onClick={onClose} className={`${quietButton} mt-4 -ml-4`}>
            Close
          </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} action="send-contact.php" method="post" id="submit-contact-form">
            <div className="mb-4 flex flex-col">
              <label htmlFor="name" className="mb-1 text-sm text-muted-foreground">Name</label>
              <input type="text" id="name" name="name" required className={fieldClass} />
            </div>

            <div className="mb-4 flex flex-col">
              <label htmlFor="email" className="mb-1 text-sm text-muted-foreground">Your Email</label>
              <input type="email" id="email" name="email" required className={fieldClass} />
            </div>

            <div className="mb-5 flex flex-col">
              <label htmlFor="message" className="mb-1 text-sm text-muted-foreground">Message</label>
              <textarea id="message" name="message" required rows={4} defaultValue={message} className={fieldClass}></textarea>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={onClose} className={quietButton}>
                Close
              </button>
              <button type="submit" disabled={formStatus === 'submitting'} className={solidButton}>
                {formStatus === 'submitting' ? 'Sending' : 'Send'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Modal;
